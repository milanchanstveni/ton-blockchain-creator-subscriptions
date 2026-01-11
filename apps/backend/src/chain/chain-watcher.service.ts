import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SchedulerRegistry } from '@nestjs/schedule';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { ChainService } from './chain.service';
import { PaymentsService } from '../payments/payments.service';
import { Address } from '@ton/ton';

@Injectable()
export class ChainWatcherService implements OnModuleInit {
  private readonly logger = new Logger(ChainWatcherService.name);
  private watchedAddresses: Set<string> = new Set();

  constructor(
    private prisma: PrismaService,
    private chainService: ChainService,
    private paymentsService: PaymentsService,
    private config: ConfigService,
    private schedulerRegistry: SchedulerRegistry
  ) {}

  async onModuleInit() {
    await this.loadWatchedAddresses();
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async watchTransactions() {
    for (const address of this.watchedAddresses) {
      try {
        await this.checkAddress(address);
      } catch (error) {
        this.logger.error(`Error watching address ${address}:`, error);
      }
    }
  }

  async addWatchedAddress(address: string) {
    this.watchedAddresses.add(address);
    await this.saveWatchedAddresses();
  }

  async removeWatchedAddress(address: string) {
    this.watchedAddresses.delete(address);
    await this.saveWatchedAddresses();
  }

  private async loadWatchedAddresses() {
    const plans = await this.prisma.plan.findMany({
      where: {
        active: true,
        splitterWallet: {
          not: '',
        },
      },
      select: {
        splitterWallet: true,
      },
      distinct: ['splitterWallet'],
    });

    for (const plan of plans) {
      if (plan.splitterWallet) {
        this.watchedAddresses.add(plan.splitterWallet);
      }
    }
  }

  private async saveWatchedAddresses() {
    // Could persist to database if needed
  }

  private async checkAddress(address: string) {
    try {
      const transactions = await this.chainService.getTransactions(address, 10);

      for (const tx of transactions) {
        if (tx.inMessage?.info.type === 'internal') {
          await this.processTransaction(tx.hash().toString('hex'), address, tx);
        }
      }
    } catch (error) {
      this.logger.error(`Error checking address ${address}:`, error);
    }
  }

  private async processTransaction(txHash: string, splitterAddress: string, tx: any) {
    // Check if payment already recorded
    const existing = await this.prisma.payment.findUnique({
      where: { txHash },
    });

    if (existing) {
      return; // Already processed
    }

    // Find plan by splitter address
    const plan = await this.prisma.plan.findFirst({
      where: {
        splitterWallet: splitterAddress,
        active: true,
      },
    });

    if (!plan) {
      return;
    }

    // Extract payment info from transaction
    const amount = tx.inMessage?.info.value?.coins || BigInt(0);
    const fromAddress = tx.inMessage?.info.src?.toString();

    if (!fromAddress || amount < BigInt(plan.price)) {
      return; // Invalid payment
    }

    // Record payment
    await this.paymentsService.recordPayment(
      txHash,
      plan.creatorWallet,
      plan.planId,
      fromAddress,
      amount,
      'manual', // Will be determined by subscription state
      {
        tx,
        splitterAddress,
      }
    );

    this.logger.log(`Processed payment: ${txHash} for plan ${plan.planId}`);
  }
}

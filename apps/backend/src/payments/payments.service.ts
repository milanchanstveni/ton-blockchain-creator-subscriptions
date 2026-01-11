import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private subscriptionsService: SubscriptionsService
  ) {}

  async recordPayment(
    txHash: string,
    creatorWallet: string,
    planId: number,
    subscriberWallet: string,
    amount: bigint,
    kind: 'manual' | 'autopay',
    rawPayload: any
  ) {
    // Check if payment already exists
    const existing = await this.prisma.payment.findUnique({
      where: { txHash },
    });

    if (existing) {
      return existing; // Deduplication
    }

    // Get plan
    const plan = await this.prisma.plan.findUnique({
      where: {
        creatorWallet_planId: {
          creatorWallet,
          planId,
        },
      },
    });

    if (!plan) {
      throw new Error('Plan not found');
    }

    // Record payment
    const payment = await this.prisma.payment.create({
      data: {
        txHash,
        creatorWallet,
        planId,
        subscriberWallet,
        amount: amount.toString(),
        timestamp: new Date(),
        kind,
        rawPayload,
      },
    });

    // Update subscription
    if (kind === 'manual') {
      await this.subscriptionsService.createSubscription(
        creatorWallet,
        planId,
        subscriberWallet,
        plan.periodSeconds
      );
    } else {
      await this.subscriptionsService.extendSubscription(
        creatorWallet,
        planId,
        subscriberWallet,
        plan.periodSeconds
      );
    }

    return payment;
  }

  async getPayments(creatorWallet: string, planId?: number) {
    return this.prisma.payment.findMany({
      where: {
        creatorWallet,
        ...(planId && { planId }),
      },
      orderBy: {
        timestamp: 'desc',
      },
    });
  }
}

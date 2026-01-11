import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { ChainService } from '../chain/chain.service';
import { Address, beginCell } from '@ton/ton';

@Injectable()
export class AutopayService {
  private readonly logger = new Logger(AutopayService.name);

  constructor(
    private prisma: PrismaService,
    private subscriptionsService: SubscriptionsService,
    private chainService: ChainService,
    private config: ConfigService
  ) {}

  @Cron(CronExpression.EVERY_10_MINUTES)
  async processAutopayCharges() {
    this.logger.log('Processing autopay charges...');

    // Update subscription statuses first
    await this.subscriptionsService.updateSubscriptionStatus();

    // Get subscriptions due for charge
    const subscriptions = await this.subscriptionsService.getSubscriptionsForCharge();

    for (const subscription of subscriptions) {
      try {
        await this.chargeSubscription(subscription);
      } catch (error) {
        this.logger.error(
          `Error charging subscription ${subscription.creatorWallet}/${subscription.planId}/${subscription.subscriberWallet}:`,
          error
        );
      }
    }
  }

  private async chargeSubscription(subscription: any) {
    if (!subscription.pluginAddress) {
      return;
    }

    const pluginAddr = Address.parse(subscription.pluginAddress);
    const plan = subscription.plan;

    // Send external message to plugin to trigger charge
    const chargeMessage = beginCell()
      .storeUint(0x1234567c, 32) // charge opcode
      .storeUint(0, 64) // query_id
      .endCell();

    try {
      await this.chainService.sendExternalMessage(pluginAddr, chargeMessage);
      this.logger.log(
        `Sent charge message to plugin ${subscription.pluginAddress}`
      );
    } catch (error) {
      this.logger.error(`Failed to send charge message:`, error);
    }

    // The actual payment will be detected by chain watcher
    // and subscription will be extended automatically
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

@Injectable()
export class TelegramService {
  constructor(
    private prisma: PrismaService,
    private subscriptionsService: SubscriptionsService
  ) {}

  async grantAccess(
    creatorWallet: string,
    subscriberWallet: string,
    planId: number
  ) {
    // Verify subscription is active
    const subscription = await this.subscriptionsService.getSubscription(
      creatorWallet,
      planId,
      subscriberWallet
    );

    if (!subscription || subscription.status !== 'ACTIVE') {
      throw new Error('Subscription not active');
    }

    // Get channel info
    const gate = await this.prisma.telegramGate.findUnique({
      where: { creatorWallet },
    });

    if (!gate || !gate.botAdminVerified) {
      throw new Error('Channel not verified');
    }

    return {
      channelId: gate.channelId,
      subscriberWallet,
      action: 'grant',
    };
  }

  async revokeAccess(
    creatorWallet: string,
    subscriberWallet: string,
    planId: number
  ) {
    const subscription = await this.subscriptionsService.getSubscription(
      creatorWallet,
      planId,
      subscriberWallet
    );

    if (!subscription) {
      return { message: 'Subscription not found' };
    }

    const gate = await this.prisma.telegramGate.findUnique({
      where: { creatorWallet },
    });

    if (!gate) {
      return { message: 'Channel not found' };
    }

    return {
      channelId: gate.channelId,
      subscriberWallet,
      action: 'revoke',
    };
  }

  async verifyChannel(creatorWallet: string, channelId: string) {
    return this.prisma.telegramGate.upsert({
      where: { creatorWallet },
      create: {
        creatorWallet,
        channelId,
        botAdminVerified: true,
      },
      update: {
        channelId,
        botAdminVerified: true,
      },
    });
  }
}

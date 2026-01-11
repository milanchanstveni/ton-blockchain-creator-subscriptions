import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';

export type SubscriptionStatus = 'ACTIVE' | 'GRACE' | 'EXPIRED' | 'CANCELED';

@Injectable()
export class SubscriptionsService {
  private gracePeriodHours: number;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService
  ) {
    this.gracePeriodHours = parseInt(
      this.config.get<string>('SUBSCRIPTION_GRACE_PERIOD_HOURS', '48')
    );
  }

  async getSubscription(
    creatorWallet: string,
    planId: number,
    subscriberWallet: string
  ) {
    return this.prisma.subscription.findUnique({
      where: {
        creatorWallet_planId_subscriberWallet: {
          creatorWallet,
          planId,
          subscriberWallet,
        },
      },
      include: {
        plan: true,
      },
    });
  }

  async createSubscription(
    creatorWallet: string,
    planId: number,
    subscriberWallet: string,
    periodSeconds: number
  ) {
    const now = new Date();
    const endDate = new Date(now.getTime() + periodSeconds * 1000);

    return this.prisma.subscription.upsert({
      where: {
        creatorWallet_planId_subscriberWallet: {
          creatorWallet,
          planId,
          subscriberWallet,
        },
      },
      create: {
        creatorWallet,
        planId,
        subscriberWallet,
        status: 'ACTIVE',
        currentStart: now,
        currentEnd: endDate,
        nextChargeAt: endDate,
      },
      update: {
        status: 'ACTIVE',
        currentStart: now,
        currentEnd: endDate,
        nextChargeAt: endDate,
      },
    });
  }

  async extendSubscription(
    creatorWallet: string,
    planId: number,
    subscriberWallet: string,
    periodSeconds: number
  ) {
    const subscription = await this.getSubscription(
      creatorWallet,
      planId,
      subscriberWallet
    );

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    const now = new Date();
    const newEnd = new Date(
      Math.max(now.getTime(), subscription.currentEnd.getTime()) +
        periodSeconds * 1000
    );

    return this.prisma.subscription.update({
      where: {
        creatorWallet_planId_subscriberWallet: {
          creatorWallet,
          planId,
          subscriberWallet,
        },
      },
      data: {
        status: 'ACTIVE',
        currentEnd: newEnd,
        nextChargeAt: newEnd,
      },
    });
  }

  async registerPlugin(
    creatorWallet: string,
    planId: number,
    subscriberWallet: string,
    pluginAddress: string
  ) {
    const subscription = await this.getSubscription(
      creatorWallet,
      planId,
      subscriberWallet
    );

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    return this.prisma.subscription.update({
      where: {
        creatorWallet_planId_subscriberWallet: {
          creatorWallet,
          planId,
          subscriberWallet,
        },
      },
      data: {
        pluginAddress,
      },
    });
  }

  async cancelSubscription(
    creatorWallet: string,
    planId: number,
    subscriberWallet: string
  ) {
    return this.prisma.subscription.update({
      where: {
        creatorWallet_planId_subscriberWallet: {
          creatorWallet,
          planId,
          subscriberWallet,
        },
      },
      data: {
        status: 'CANCELED',
        pluginAddress: null,
      },
    });
  }

  async updateSubscriptionStatus() {
    const now = new Date();
    const graceThreshold = new Date(
      now.getTime() - this.gracePeriodHours * 60 * 60 * 1000
    );

    // Update expired subscriptions
    await this.prisma.subscription.updateMany({
      where: {
        status: 'GRACE',
        currentEnd: {
          lt: graceThreshold,
        },
      },
      data: {
        status: 'EXPIRED',
      },
    });

    // Update grace period subscriptions
    await this.prisma.subscription.updateMany({
      where: {
        status: 'ACTIVE',
        currentEnd: {
          lt: now,
          gte: graceThreshold,
        },
      },
      data: {
        status: 'GRACE',
      },
    });
  }

  async getSubscriptionsForCharge() {
    const now = new Date();
    const leadTimeMinutes = parseInt(
      this.config.get<string>('AUTOPAY_LEAD_TIME_MINUTES', '5')
    );
    const chargeTime = new Date(
      now.getTime() + leadTimeMinutes * 60 * 1000
    );

    return this.prisma.subscription.findMany({
      where: {
        status: 'ACTIVE',
        pluginAddress: {
          not: null,
        },
        nextChargeAt: {
          lte: chargeTime,
        },
      },
      include: {
        plan: true,
      },
    });
  }
}

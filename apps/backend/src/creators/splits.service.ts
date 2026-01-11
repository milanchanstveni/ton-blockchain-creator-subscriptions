import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { setSplitsSchema } from '@ton-creator-subscriptions/shared';

@Injectable()
export class SplitsService {
  constructor(private prisma: PrismaService) {}

  async setSplits(creatorWallet: string, planId: number, splitsData: any) {
    const validated = setSplitsSchema.parse(splitsData);

    // Verify plan exists
    const plan = await this.prisma.plan.findUnique({
      where: {
        creatorWallet_planId: {
          creatorWallet,
          planId,
        },
      },
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    // Verify bps sum
    const totalBps = validated.recipients.reduce((sum, r) => sum + r.bps, 0);
    const platformFeeBps = validated.platformFeeBps || 0;
    
    if (totalBps + platformFeeBps !== 10000) {
      throw new BadRequestException('Total BPS (recipients + platform fee) must equal 10000');
    }

    // Delete existing splits
    await this.prisma.split.deleteMany({
      where: {
        creatorWallet,
        planId,
      },
    });

    // Create new splits
    await this.prisma.split.createMany({
      data: validated.recipients.map((r) => ({
        creatorWallet,
        planId,
        recipientWallet: r.recipientWallet,
        bps: r.bps,
      })),
    });

    return {
      recipients: validated.recipients,
      platformFeeBps,
    };
  }

  async getSplits(creatorWallet: string, planId: number) {
    return this.prisma.split.findMany({
      where: {
        creatorWallet,
        planId,
      },
    });
  }
}

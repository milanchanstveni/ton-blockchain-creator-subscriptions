import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { createPlanSchema, updatePlanSchema } from '@ton-creator-subscriptions/shared';

@Injectable()
export class PlansService {
  constructor(private prisma: PrismaService) {}

  async createPlan(creatorWallet: string, planData: any) {
    const validated = createPlanSchema.parse(planData);
    
    // Ensure creator exists
    await this.prisma.creator.upsert({
      where: { wallet: creatorWallet },
      create: { wallet: creatorWallet },
      update: {},
    });

    return this.prisma.plan.create({
      data: {
        creatorWallet,
        planId: validated.planId,
        price: validated.priceNanoTon.toString(),
        periodSeconds: validated.periodSeconds,
        splitterWallet: '', // Will be set after contract deployment
        metadataHash: validated.metadataHash,
        active: true,
      },
    });
  }

  async updatePlan(creatorWallet: string, planId: number, planData: any) {
    const validated = updatePlanSchema.parse(planData);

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

    const updateData: any = {};
    if (validated.priceNanoTon !== undefined) {
      updateData.price = validated.priceNanoTon.toString();
    }
    if (validated.periodSeconds !== undefined) {
      updateData.periodSeconds = validated.periodSeconds;
    }
    if (validated.metadataHash !== undefined) {
      updateData.metadataHash = validated.metadataHash;
    }
    if (validated.active !== undefined) {
      updateData.active = validated.active;
    }

    return this.prisma.plan.update({
      where: {
        creatorWallet_planId: {
          creatorWallet,
          planId,
        },
      },
      data: updateData,
    });
  }

  async getPlan(creatorWallet: string, planId: number) {
    const plan = await this.prisma.plan.findUnique({
      where: {
        creatorWallet_planId: {
          creatorWallet,
          planId,
        },
      },
      include: {
        splits: true,
      },
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    return plan;
  }

  async getPlans(creatorWallet: string) {
    return this.prisma.plan.findMany({
      where: {
        creatorWallet,
        active: true,
      },
      include: {
        splits: true,
      },
      orderBy: {
        planId: 'asc',
      },
    });
  }

  async setPlanActive(creatorWallet: string, planId: number, active: boolean) {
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

    return this.prisma.plan.update({
      where: {
        creatorWallet_planId: {
          creatorWallet,
          planId,
        },
      },
      data: { active },
    });
  }
}

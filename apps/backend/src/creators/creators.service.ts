import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CreatorsService {
  constructor(private prisma: PrismaService) {}

  async getCreator(wallet: string) {
    return this.prisma.creator.findUnique({
      where: { wallet },
      include: {
        plans: true,
        telegramGate: true,
      },
    });
  }

  async createCreator(wallet: string) {
    return this.prisma.creator.upsert({
      where: { wallet },
      create: { wallet },
      update: {},
    });
  }
}

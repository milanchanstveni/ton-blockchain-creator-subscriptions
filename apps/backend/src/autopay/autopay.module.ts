import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { ChainModule } from '../chain/chain.module';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { AutopayService } from './autopay.service';

@Module({
  imports: [PrismaModule, ChainModule, SubscriptionsModule],
  providers: [AutopayService],
  exports: [AutopayService],
})
export class AutopayModule {}

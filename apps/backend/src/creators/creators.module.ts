import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { CreatorsController } from './creators.controller';
import { CreatorsService } from './creators.service';
import { PlansService } from './plans.service';
import { SplitsService } from './splits.service';

@Module({
  imports: [PrismaModule],
  controllers: [CreatorsController],
  providers: [CreatorsService, PlansService, SplitsService],
  exports: [PlansService, SplitsService],
})
export class CreatorsModule {}

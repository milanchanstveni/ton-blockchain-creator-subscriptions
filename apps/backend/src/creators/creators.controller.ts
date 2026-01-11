import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Wallet } from '../auth/decorators/wallet.decorator';
import { CreatorsService } from './creators.service';
import { PlansService } from './plans.service';
import { SplitsService } from './splits.service';
import { createPlanSchema, updatePlanSchema, setSplitsSchema } from '@ton-creator-subscriptions/shared';

@Controller('creators')
export class CreatorsController {
  constructor(
    private creatorsService: CreatorsService,
    private plansService: PlansService,
    private splitsService: SplitsService
  ) {}

  @Get(':creator/plans')
  async getPlans(@Param('creator') creator: string) {
    return this.plansService.getPlans(creator);
  }

  @Get('plans/:creator/:planId')
  async getPlan(
    @Param('creator') creator: string,
    @Param('planId') planId: string
  ) {
    return this.plansService.getPlan(creator, parseInt(planId));
  }

  @UseGuards(JwtAuthGuard)
  @Post('plans')
  async createPlan(@Wallet() wallet: string, @Body() body: any) {
    const validated = createPlanSchema.parse(body);
    return this.plansService.createPlan(wallet, validated);
  }

  @UseGuards(JwtAuthGuard)
  @Put('plans/:planId')
  async updatePlan(
    @Wallet() wallet: string,
    @Param('planId') planId: string,
    @Body() body: any
  ) {
    const validated = updatePlanSchema.parse(body);
    return this.plansService.updatePlan(wallet, parseInt(planId), validated);
  }

  @UseGuards(JwtAuthGuard)
  @Post('plans/:planId/splits')
  async setSplits(
    @Wallet() wallet: string,
    @Param('planId') planId: string,
    @Body() body: any
  ) {
    const validated = setSplitsSchema.parse(body);
    return this.splitsService.setSplits(wallet, parseInt(planId), validated);
  }

  @UseGuards(JwtAuthGuard)
  @Post('channel')
  async setChannel(@Wallet() wallet: string, @Body() body: { channelId: string }) {
    // This will be handled by bot verification
    return { message: 'Channel verification pending' };
  }
}

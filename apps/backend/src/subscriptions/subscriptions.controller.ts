import { Controller, Get, Post, Query, UseGuards, Body, Param } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Wallet } from '../auth/decorators/wallet.decorator';
import { SubscriptionsService } from './subscriptions.service';
import { subscribeSchema, registerPluginSchema } from '@ton-creator-subscriptions/shared';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private subscriptionsService: SubscriptionsService) {}

  @Get(':creator/:planId')
  async getSubscription(
    @Param('creator') creator: string,
    @Param('planId') planId: string,
    @Query('subscriber') subscriber: string
  ) {
    if (!subscriber) {
      throw new Error('Subscriber parameter is required');
    }
    return this.subscriptionsService.getSubscription(
      creator,
      parseInt(planId),
      subscriber
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('subscribe')
  async subscribe(@Wallet() wallet: string, @Body() body: any) {
    const validated = subscribeSchema.parse(body);
    // This returns payment params - actual subscription creation happens after payment
    return {
      message: 'Payment required',
      creatorWallet: validated.creatorWallet,
      planId: validated.planId,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('autopay/plugin/init')
  async initAutopay(@Wallet() wallet: string, @Body() body: any) {
    const validated = subscribeSchema.parse(body);
    // Return plugin configuration
    return {
      pluginAddress: 'EQ...', // Will be generated
      payeeAddress: 'EQ...', // RevenueSplitter address
      amountNanoTon: '10000000000',
      periodSeconds: 2592000,
      instructions: 'Install plugin in your wallet...',
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('autopay/plugin/register')
  async registerPlugin(@Wallet() wallet: string, @Body() body: any) {
    const validated = registerPluginSchema.parse(body);
    return this.subscriptionsService.registerPlugin(
      validated.creatorWallet,
      validated.planId,
      wallet,
      validated.pluginAddress
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('autopay/cancel')
  async cancelAutopay(@Wallet() wallet: string, @Body() body: any) {
    const validated = subscribeSchema.parse(body);
    return this.subscriptionsService.cancelSubscription(
      validated.creatorWallet,
      validated.planId,
      wallet
    );
  }
}

import { Controller, Post, Body } from '@nestjs/common';
import { TelegramService } from './telegram.service';

@Controller('bot')
export class TelegramController {
  constructor(private telegramService: TelegramService) {}

  @Post('grant-access')
  async grantAccess(@Body() body: {
    creatorWallet: string;
    subscriberWallet: string;
    planId: number;
  }) {
    return this.telegramService.grantAccess(
      body.creatorWallet,
      body.subscriberWallet,
      body.planId
    );
  }

  @Post('revoke-access')
  async revokeAccess(@Body() body: {
    creatorWallet: string;
    subscriberWallet: string;
    planId: number;
  }) {
    return this.telegramService.revokeAccess(
      body.creatorWallet,
      body.subscriberWallet,
      body.planId
    );
  }
}

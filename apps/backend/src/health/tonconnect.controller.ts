import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Controller('.well-known')
export class TonConnectController {
  constructor(private config: ConfigService) {}

  @Get('tonconnect.json')
  getManifest() {
    const backendUrl = this.config.get<string>('BACKEND_URL', 'http://localhost:3000');
    const miniAppUrl = this.config.get<string>('MINI_APP_URL', 'http://localhost:5173');

    return {
      url: miniAppUrl,
      name: 'TON Creator Subscriptions',
      iconUrl: `${miniAppUrl}/icon.png`,
    };
  }
}

import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { AuthService } from './auth.service';
import { authVerifySchema } from '@ton-creator-subscriptions/shared';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('nonce')
  async getNonce(@Query('address') address: string) {
    if (!address) {
      throw new Error('Address is required');
    }
    const nonce = this.authService.generateNonce(address);
    return {
      nonce,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
    };
  }

  @Post('verify')
  async verify(@Body() body: { address: string; signature: string; message: string }) {
    const validated = authVerifySchema.parse(body);
    const token = await this.authService.verifySignature(
      validated.address,
      validated.signature,
      validated.message
    );
    return {
      token,
      expiresIn: '7d',
    };
  }
}

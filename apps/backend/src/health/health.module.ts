import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { TonConnectController } from './tonconnect.controller';

@Module({
  controllers: [HealthController, TonConnectController],
})
export class HealthModule {}

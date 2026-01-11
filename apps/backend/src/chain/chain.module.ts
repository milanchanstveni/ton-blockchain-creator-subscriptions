import { Module } from '@nestjs/common';
import { ChainService } from './chain.service';
import { ChainWatcherService } from './chain-watcher.service';

@Module({
  providers: [ChainService, ChainWatcherService],
  exports: [ChainService, ChainWatcherService],
})
export class ChainModule {}

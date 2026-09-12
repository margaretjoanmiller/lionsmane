import { Module } from '@nestjs/common';

import { FetcherModule } from '../fetcher/fetcher.module.js';
import { FeedsController } from './feeds.controller.js';
import { FeedsService } from './feeds.service.js';

@Module({
  imports: [FetcherModule],
  providers: [FeedsService],
  controllers: [FeedsController],
})
export class FeedsModule {}

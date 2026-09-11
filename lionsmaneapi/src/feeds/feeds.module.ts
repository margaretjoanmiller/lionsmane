import { Module } from '@nestjs/common';
import { FeedsService } from './feeds.service.js';
import { FeedsController } from './feeds.controller.js';

@Module({
  providers: [FeedsService],
  controllers: [FeedsController]
})
export class FeedsModule {}

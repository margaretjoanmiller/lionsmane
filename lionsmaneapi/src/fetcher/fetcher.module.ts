import { Module } from '@nestjs/common';

import { FetcherService } from './fetcher.service.js';

@Module({
  providers: [FetcherService],
})
export class FetcherModule {}

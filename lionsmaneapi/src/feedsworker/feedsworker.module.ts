import { Module } from '@nestjs/common';

import { FeedsModule } from '../feeds/feeds.module.js';
import { FeedsConsumer } from './feeds.consumer.js';

@Module({
  imports: [FeedsModule],
  providers: [FeedsConsumer],
})
export class FeedsworkerModule {}

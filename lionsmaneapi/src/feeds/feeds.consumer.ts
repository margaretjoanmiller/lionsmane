import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

import { FeedsService } from './feeds.service.js';

export type FeedJob = { type: 'fetch'; feedId: string };

@Processor('feeds', {
  concurrency: 5,
})
export class FeedsConsumer extends WorkerHost {
  constructor(private readonly feedService: FeedsService) {
    super();
  }

  private readonly logger = new Logger(FeedsConsumer.name);

  async process(job: Job<FeedJob>) {
    switch (job.data.type) {
      case 'fetch': {
        const controller = new AbortController();
        await this.feedService.extractArticlesFromFeed(
          job.data.feedId,
          controller.signal,
        );
        break;
      }
      default: {
        break;
      }
    }
  }

  @OnWorkerEvent('error')
  onError(error: Error) {
    this.logger.error('Error processing feed job', error);
  }
}

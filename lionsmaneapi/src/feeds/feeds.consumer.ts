import { WorkerHost } from '@nestjs/bullmq';
import { Processor } from '@nestjs/bullmq';
import { OnWorkerEvent } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

import { FetcherService } from '../fetcher/fetcher.service.js';

export type FeedJob = { type: 'fetch'; feedId: string };

@Processor('feeds')
export class FeedsConsumer extends WorkerHost {
  constructor(private readonly fetcher: FetcherService) {
    super();
  }

  private readonly logger = new Logger(FeedsConsumer.name);

  async process(job: Job<FeedJob>) {
    switch (job.data.type) {
      case 'fetch': {
        const controller = new AbortController();
        await this.fetcher.extractArticlesFromFeed(job.data.feedId, controller);
        break;
      }
      default: {
        break;
      }
    }
  }

  @OnWorkerEvent('error')
  onError(job: Job) {
    this.logger.error('Error processing feed job', job.failedReason);
  }
}

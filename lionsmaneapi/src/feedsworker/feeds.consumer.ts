import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { CircuitOpenError } from '@nestjs/resilience';
import { Job, UnrecoverableError } from 'bullmq';
import { FeedDispatchService } from '../feeds/feed-dispatch.service.js';
import { FeedIngestionService } from '../feeds/feed-ingest.service.js';
import { FeedSubscriptionService } from '../feeds/feed-subscription.service.js';
import { isPermanentFeedError } from '../fetcher/fetcher.utils.js';

export type FeedJob =
  | { type: 'dispatch' }
  | { type: 'fetch'; feedId: string }
  | { type: 'import'; url: string; folderName?: string; userId: string };

const CIRCUIT_BREAKER_RETRY_MS = 60_000;
const SHUTDOWN_ABORT = new Error('Feed worker is shutting down');

function errorText(error: unknown): string {
  return error instanceof Error ? error.message || error.name : String(error);
}

@Processor('feeds', {
  concurrency: 5,
  removeOnComplete: { age: 24 * 3600, count: 1000 },
  removeOnFail: { age: 7 * 24 * 3600, count: 5000 },
})
export class FeedsConsumer extends WorkerHost {
  private readonly inflight = new Set<AbortController>();
  private shuttingDown = false;

  constructor(
    private readonly subscriptionService: FeedSubscriptionService,
    private readonly ingestionService: FeedIngestionService,
    private readonly dispatchService: FeedDispatchService,
  ) {
    super();
  }

  private readonly logger = new Logger(FeedsConsumer.name);

  @OnWorkerEvent('closing')
  onClosing() {
    this.shuttingDown = true;
    for (const controller of this.inflight) {
      controller.abort(SHUTDOWN_ABORT);
    }
  }

  private async withAbort<T>(
    run: (signal: AbortSignal) => Promise<T>,
  ): Promise<T> {
    const controller = new AbortController();
    // `process` can start after `closing` fired; fail it immediately.
    if (this.shuttingDown) controller.abort(SHUTDOWN_ABORT);

    this.inflight.add(controller);
    try {
      return await run(controller.signal);
    } finally {
      this.inflight.delete(controller);
    }
  }

  async process(job: Job<FeedJob>) {
    switch (job.data.type) {
      case 'dispatch': {
        return await this.dispatchService.dispatchDueFeeds();
      }
      case 'fetch': {
        const { feedId } = job.data;

        return await this.withAbort(async (signal) => {
          try {
            await this.ingestionService.refreshFeed(feedId, signal);
          } catch (error: unknown) {
            if (signal.aborted) throw error;

            const circuitOpen = error instanceof CircuitOpenError;
            const permanent = isPermanentFeedError(error);
            const message = errorText(error);

            if (circuitOpen) {
              this.logger.warn(`host breaker open — deferring feed ${feedId}`);
            }

            try {
              await this.ingestionService.addFeedError(feedId, message, {
                permanent,
                retryAfterMs: circuitOpen
                  ? CIRCUIT_BREAKER_RETRY_MS
                  : undefined,
              });
            } catch (recordError) {
              this.logger.error(
                `Could not record error for feed ${feedId}`,
                recordError,
              );
            }

            if (permanent) {
              throw new UnrecoverableError(message);
            }
            throw error;
          }
        });
      }
      case 'import': {
        const { url, folderName, userId } = job.data;

        return await this.withAbort(async (signal) => {
          try {
            return await this.subscriptionService.subscribe(
              { url, folderName },
              userId,
              signal,
              { allowExistingSubscription: true },
            );
          } catch (error: unknown) {
            if (signal.aborted) throw error;
            if (isPermanentFeedError(error)) {
              throw new UnrecoverableError(errorText(error));
            }
            throw error;
          }
        });
      }
      default: {
        return undefined;
      }
    }
  }

  @OnWorkerEvent('error')
  onError(error: Error) {
    this.logger.error('Error processing feed job', error);
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job<FeedJob> | undefined, err: Error) {
    if (!job) return;
    const state = await job.getState();
    if (job.data.type === 'fetch') {
      if (state === 'failed') {
        this.logger.error(
          `feed ${job.data.feedId} failed; next fetch uses backoff: ${err.message}`,
        );
      } else {
        this.logger.debug(
          `feed ${job.data.feedId} attempt ${job.attemptsMade} failed — retrying`,
        );
      }
    }
  }
}

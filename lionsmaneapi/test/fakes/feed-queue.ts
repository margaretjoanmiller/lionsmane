import type { Queue } from 'bullmq';
import { vi } from 'vitest';

import type { FeedJob } from '../../src/feedsworker/feeds.consumer.js';

type FeedQueue = Queue<FeedJob>;

export function createFakeFeedQueue() {
  return {
    addBulk: vi.fn<FeedQueue['addBulk']>().mockResolvedValue([]),
    getJobCounts: vi.fn<FeedQueue['getJobCounts']>().mockResolvedValue({ waiting: 0 }),
    upsertJobScheduler: vi.fn<FeedQueue['upsertJobScheduler']>(),
    getJobSchedulers: vi.fn<FeedQueue['getJobSchedulers']>().mockResolvedValue([]),
    removeJobScheduler: vi.fn<FeedQueue['removeJobScheduler']>(),
  };
}

import { calculateNextFetchAt } from './feed-cadence.js';

describe('feed cadence jitter', () => {
  it('should schedule the base interval', () => {
    const now = new Date('1999-11-05T00:00:00-08:00');

    const result = calculateNextFetchAt(45, 0, now, () => 0.5);

    expect(result.getTime()).toBe(now.getTime() + 45 * 60_000);
  });

  it('should never go over 110% of the max interval', () => {
    const now = new Date(0);

    const result = calculateNextFetchAt(99_999, 50, now, () => 1);

    expect(result.getTime()).toBeLessThanOrEqual(
      now.getTime() + 1.1 * 24 * 60 * 60_000,
    );
  });

  it('it should never go below 90% of the min interval', () => {
    const now = new Date(0);

    const result = calculateNextFetchAt(1, 0, now, () => 0);

    expect(result.getTime()).toBeGreaterThanOrEqual(
      now.getTime() + 0.9 * 15 * 60_000,
    );
  });
});

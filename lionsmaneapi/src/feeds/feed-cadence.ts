import { clamp } from 'remeda';

export const DEFAULT_FETCH_INTERVAL_MINUTES = 45;
export const MIN_FETCH_INTERVAL_MINUTES = 15;
export const MAX_FETCH_INTERVAL_MINUTES = 24 * 60;

const MINUTE_MS = 60_000;

export function calculateNextFetchAt(
  fetchIntervalMinutes: number,
  consecutiveFailures: number,
  now: Date,
  random: () => number = Math.random,
): Date {
  const baseMinutes = clamp(fetchIntervalMinutes, {
    min: MIN_FETCH_INTERVAL_MINUTES,
    max: MAX_FETCH_INTERVAL_MINUTES,
  });
  const failures = Math.max(0, Math.floor(consecutiveFailures));
  const backoff = failures === 0 ? 1 : 2 ** failures;
  const delayMs = clamp(baseMinutes * backoff * MINUTE_MS, {
    min: MIN_FETCH_INTERVAL_MINUTES * MINUTE_MS,
    max: MAX_FETCH_INTERVAL_MINUTES * MINUTE_MS,
  });

  // Jitter keeps feeds with the same cadence from synchronising their retries.
  const jitter = 0.9 + random() * 0.2;
  return new Date(now.getTime() + Math.round(delayMs * jitter));
}

export function permanentFailureFetchAt(now: Date): Date {
  return new Date(now.getTime() + MAX_FETCH_INTERVAL_MINUTES * MINUTE_MS);
}

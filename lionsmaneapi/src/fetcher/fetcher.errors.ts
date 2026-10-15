export class BlockedAddressError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BlockedAddressError';
    Error.captureStackTrace(this, BlockedAddressError);
  }
}

export class FeedUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FeedUrlError';
    Error.captureStackTrace(this, FeedUrlError);
  }
}

export class BlockedAddressError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BlockedAddressError';
    Error.captureStackTrace(this, BlockedAddressError);
  }
}

import { BlockedAddressError, FeedUrlError } from './fetcher.errors.js';
import {
  assertFetchableUrl,
  assertSafeAddress,
  tryParseFetchableUrl,
} from './fetcher.utils.js';

describe('assertFetchableUrl', () => {
  it.each([
    ['https://example.com/feed.xml', 'example.com'],
    ['http://example.com', 'example.com'],
  ])('should accept %s', (raw, hostname) =>
    expect(assertFetchableUrl(raw).hostname).toBe(hostname),
  );

  it.each([
    'ftp://example.com/feed',
    'https://example.com:8080/feed',
    'https://user:pass@example.com/feed',
    'https://93.184.216.34/feed',
    'https://[2001:db8::1]/feed',
    'ssh://example.com',
  ])('should reject %s', (raw) => {
    expect(() => assertFetchableUrl(raw)).toThrow(FeedUrlError);
  });
});

describe('assertSafeAddress', () => {
  it('should allow public unicast addresses', () => {
    expect(() => assertSafeAddress('1.2.3.4')).not.toThrow();
    expect(() => assertSafeAddress('2606:4700:4700::1111')).not.toThrow();
  });

  it.each([
    '127.0.0.1',
    '10.0.0.5',
    '169.254.169.254', // the cloud-metadata SSRF target
    '0.0.0.0',
    '224.0.0.1',
    '::1',
    'fe80::1',
  ])('should block %s', (ip) => {
    expect(() => assertSafeAddress(ip)).toThrow(BlockedAddressError);
  });

  it('should see through IPv4-mapped IPv6 addresses', () => {
    expect(() => assertSafeAddress('::ffff:127.0.0.1')).toThrow(
      BlockedAddressError,
    );
    expect(() => assertSafeAddress('::ffff:169.254.169.254')).toThrow(
      BlockedAddressError,
    );
    expect(() => assertSafeAddress('::ffff:93.184.216.34')).not.toThrow();
  });
});

describe('tryParseFetchableUrl', () => {
  it('returns undefined', () => {
    expect(tryParseFetchableUrl('://example.com/feed.xml')).toBeUndefined();
  });
  it('returns a URL', () => {
    expect(tryParseFetchableUrl('https://example.com/feed.xml')).toBeInstanceOf(
      URL,
    );
  });
});

import { describe, expect, it } from 'vitest';

import { joined } from './feeds.utils.js';

describe('joined', () => {
  it('combines two non-empty strings with a slash', () => {
    expect(joined('foo', 'bar')).toBe('foo/bar');
  });

  it('trims surrounding whitespace before deciding emptiness', () => {
    expect(joined('  foo  ', 'bar')).toBe('foo/bar');
    expect(joined('foo', '   ')).toBeNull();
  });

  it('returns null when either side is null or undefined', () => {
    expect(joined(null, 'bar')).toBeNull();
    expect(joined('foo', undefined)).toBeNull();
    expect(joined(null, null)).toBeNull();
  });
});

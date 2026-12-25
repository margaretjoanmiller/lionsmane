import { cleanRaw, parseArticlesFromXml, parseCleanFeed } from './feeds.utils.js';

const DATE = '2026-12-01T00:00:00Z';

const parse = (raw: string) => parseArticlesFromXml(raw, null, 'feed');

const atom = (entry: string) =>
  `<feed xmlns="http://www.w3.org/2005/Atom"><title>t</title><updated>nope</updated><entry><id>1</id>${entry}</entry></feed>`;

const json = (item: object) =>
  JSON.stringify({
    version: 'https://jsonfeed.org/version/1.1',
    title: 't',
    items: [{ id: '1', date_published: DATE, ...item }],
  });

describe('parseArticlesFromXml', () => {
  it.each([
    ['published', `<published>nope</published><updated>${DATE}</updated>`],
    ['updated', `<published>${DATE}</published><updated>nope</updated>`],
  ])('keeps an atom entry whose %s date is invalid', (_field, dates) => {
    const [item] = parse(atom(dates));

    expect(item?.article.published).toEqual(new Date(DATE));
  });

  it('drops an invalid secondary date from an rss item', () => {
    const [item] = parse(
      `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>t</title><item><guid>1</guid><pubDate>${DATE}</pubDate><atom:updated>nope</atom:updated></item></channel></rss>`,
    );

    expect(item?.article.published).toEqual(new Date(DATE));
    expect(item?.article.updated).toBeUndefined();
  });

  it.each([
    [0, 0],
    [3_000_000_000, 3_000_000_000],
    [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
    [Number.MAX_SAFE_INTEGER + 1, undefined],
    [-1, undefined],
    [1.5, undefined],
  ])('reads an enclosure size of %s as %s', (size_in_bytes, expected) => {
    const [item] = parse(
      json({
        attachments: [{ url: 'https://example.test/a.mp4', mime_type: 'video/mp4', size_in_bytes }],
      }),
    );

    expect(item?.enclosures).toEqual([
      { url: 'https://example.test/a.mp4', mimeType: 'video/mp4', size: expected },
    ]);
  });

  it('removes characters Postgres cannot store', () => {
    const [item] = parse(json({ title: 'a\0b \ud800 😀', authors: [{ name: 'c\0d' }] }));

    expect(item?.article.title).toBe('ab \ufffd 😀');
    expect(item?.article.authors).toEqual(['cd']);
  });
});

describe('parseCleanFeed', () => {
  it('drops an invalid feed-level date', () => {
    const { feed } = parseCleanFeed(atom(''));

    expect('updated' in feed && feed.updated).toBeFalsy();
  });
});

describe('cleanRaw', () => {
  it.each([
    ['uses the content when there is some', '<p>Content</p>', 'Content'],
    ['falls back to the description without content', undefined, 'Summary text'],
    ['falls back to the description when content is blank', '<p> \n </p>', 'Summary text'],
  ])('%s', (_name, rawContent, expected) => {
    const { textContent } = cleanRaw({ rawContent, description: '<p>Summary <b>text</b></p>' });

    expect(textContent?.trim()).toBe(expected);
  });
});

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

describe('feed formats', () => {
  const rss = (item: string) =>
    `<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>t</title><item><guid>1</guid>${item}</item></channel></rss>`;

  const rdf = (item: string) =>
    `<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel rdf:about="https://example.test"><title>t</title></channel><item rdf:about="https://example.test/1"><title>a</title><link>https://example.test/1</link>${item}</item></rdf:RDF>`;

  it.each([
    ['html', { content_html: '<p>Hi</p>' }, '<p>Hi</p>'],
    ['html over text', { content_html: '<p>Hi</p>', content_text: 'Hi' }, '<p>Hi</p>'],
    ['escaped text', { content_text: 'a < b\nc' }, 'a &lt; b<br>\nc'],
  ])('reads json content as %s', (_name, content, expected) => {
    expect(parse(json(content))[0]?.article.rawContent).toBe(expected);
  });

  it.each([
    ['rss', rss(`<dc:date>${DATE}</dc:date>`)],
    ['rdf', rdf(`<dc:date>${DATE}</dc:date>`)],
  ])('reads dc:date from %s', (_format, raw) => {
    expect(parse(raw)[0]?.article.published).toEqual(new Date(DATE));
  });

  it.each([
    ['atom', atom('')],
    ['rss', rss('')],
    ['rdf', rdf('')],
    ['json', json({ date_published: undefined })],
  ])('keeps an undated %s item, even with a cutoff', (_format, raw) => {
    const items = parseArticlesFromXml(raw, new Date(DATE), 'feed');

    expect(items).toHaveLength(1);
    expect(items[0]?.article.published).toBeUndefined();
  });

  it('still drops dated items older than the cutoff', () => {
    const raw = rss('<pubDate>2020-01-01T00:00:00Z</pubDate>');

    expect(parseArticlesFromXml(raw, new Date(DATE), 'feed')).toEqual([]);
  });

  it.each([
    ['<author>jane@example.test (Jane)</author>', ['Jane <jane@example.test>']],
    ['<author>Jane</author>', ['Jane']],
    ['<author>jane@example.test</author>', ['jane@example.test']],
    ['<dc:creator>Bob</dc:creator>', ['Bob']],
  ])('reads rss authors from %s', (author, expected) => {
    expect(parse(rss(author))[0]?.article.authors).toEqual(expected);
  });

  it('reads the video, thumbnail and description of a youtube entry', () => {
    const [item] = parse(
      `<feed xmlns="http://www.w3.org/2005/Atom" xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns:media="http://search.yahoo.com/mrss/"><title>t</title><entry><id>yt:video:abc</id><yt:videoId>abc</yt:videoId><published>${DATE}</published><media:group><media:thumbnail url="https://example.test/abc.jpg"/><media:description>About it</media:description></media:group></entry></feed>`,
    );

    expect(item?.article).toMatchObject({
      youtube: { videoId: 'abc' },
      image: 'https://example.test/abc.jpg',
      description: 'About it',
    });
  });

  it.each(['replies', 'self', 'enclosure'])('skips a leading rel="%s" atom link', (rel) => {
    const [item] = parse(
      atom(
        `<link rel="${rel}" href="https://example.test/other"/><link rel="alternate" href="https://example.test/post"/>`,
      ),
    );

    expect(item?.article.url).toBe('https://example.test/post');
  });

  it('treats an atom link without a rel as the article link', () => {
    const [item] = parse(
      atom(
        '<link rel="self" href="https://example.test/other"/><link href="https://example.test/post"/>',
      ),
    );

    expect(item?.article.url).toBe('https://example.test/post');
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

import { Cascade, defineEntity, type InferEntity, p } from '@mikro-orm/core';
import type { ItunesNs, MediaNs, YtNs } from 'feedsmith';

import { Enclosures } from './Enclosures.js';
import { Feeds } from './Feeds.js';
import { UserArticleStates } from './UserArticleStates.js';

// 'simple' does no stemming, so it treats every language the same.
const SEARCH_VECTOR = `(${[
  ['title', 'A'],
  ['description', 'B'],
  ['readable_text', 'C'],
]
  .map(
    ([column, weight]) =>
      `setweight(to_tsvector('simple', coalesce("${column}", '')), '${weight}')`,
  )
  .join(' || ')}) stored`;

export const ArticlesSchema = defineEntity({
  name: 'Articles',
  properties: {
    id: p.uuid().defaultRaw(`uuidv7()`).primary(),
    title: p.text().nullable(),
    url: p.text().nullable(),
    hash: p.string().length(64),
    description: p.text().nullable(),
    rawContent: p.text().name('rawContent').nullable().lazy(),
    readableHtml: p.text().name('readableHtml').nullable().lazy(),
    readableText: p.text().name('readableText').nullable().lazy(),
    fullArticleHtml: p.text().name('fullArticleHtml').nullable().lazy(),
    fullArticleText: p.text().name('fullArticleText').nullable().lazy(),
    keywords: p.text().array().columnType('varchar[]').nullable().lazy(),
    published: p.datetime().nullable(),
    updated: p.datetime().nullable(),
    categories: p.text().array().nullable(),
    authors: p.text().array().nullable(),
    image: p.text().nullable(),
    imageAlt: p.text().name('imageAlt').nullable(),
    media: p.json<MediaNs.Content[]>().nullable(),
    itunes: p.json<ItunesNs.Item>().nullable(),
    youtube: p.json<YtNs.Item>().nullable(),
    contentHash: p.text().nullable(),
    searchVector: p.text().columnType('tsvector').generated(SEARCH_VECTOR).nullable().lazy(),
    feed: () => p.manyToOne(Feeds).deleteRule('cascade'),
    enclosuresCollection: () =>
      p.oneToMany(Enclosures).mappedBy('article').cascade(Cascade.ALL).orphanRemoval(true),
    articleStates: () => p.oneToMany(UserArticleStates).mappedBy('article').cascade(Cascade.ALL),
  },
  indexes: [
    {
      properties: ['published', 'id'],
    },
    {
      properties: ['feed', 'published', 'id'],
    },
    {
      properties: ['feed', 'url'],
    },
    {
      type: 'fulltext',
      properties: ['searchVector'],
    },
  ],
  uniques: [{ properties: ['hash', 'feed'] }],
});

export class Articles extends ArticlesSchema.class {}

ArticlesSchema.setClass(Articles);

export type IArticle = InferEntity<typeof ArticlesSchema>;

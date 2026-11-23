import { Cascade, defineEntity, type InferEntity, p } from '@mikro-orm/core';
import type { ItunesNs, YtNs } from 'feedsmith';

import { DEFAULT_FETCH_INTERVAL_MINUTES } from '../feeds/feed-cadence.js';
import { Articles } from './Articles.js';
import { Base } from './Base.js';
import { Subscriptions } from './Subscriptions.js';

export const FeedsSchema = defineEntity({
  name: 'Feeds',
  extends: Base,
  properties: {
    id: p.uuid().defaultRaw(`uuidv7()`).primary(),
    title: p.text(),
    subtitle: p.text().nullable(),
    url: p.text().unique(),
    siteUrl: p.text(),
    etagHeader: p.string().length(256).nullable(),
    lastModifiedHeader: p.string().length(256).nullable(),
    parsingErrorMessage: p
      .string()
      .name('parsingErrorMessage')
      .length(256)
      .nullable(),
    parsingErrorCount: p.integer().name('parsingErrorCount').default(0),
    userAgent: p.string().name('userAgent').length(256).nullable(),
    crawler: p.boolean().default(false),
    lastChecked: p.datetime().name('lastChecked').columnType('timestamp(6)'),
    fetchIntervalMinutes: p.integer().default(DEFAULT_FETCH_INTERVAL_MINUTES),
    nextFetchAt: p.datetime().defaultRaw('now()').columnType('timestamp(6)'),
    updated: p.datetime().nullable(),
    categories: p.text().array().columnType('varchar[]'),
    itunes: p.json<ItunesNs.Feed>().nullable(),
    youtube: p.json<YtNs.Feed>().nullable(),
    favicon: p.text().nullable(),
    icon: p.string().nullable(),
    articlesCollection: () =>
      p
        .oneToMany(Articles)
        .mappedBy('feedId')
        .cascade(Cascade.ALL)
        .orphanRemoval(true),
    subscriptions: () =>
      p.oneToMany(Subscriptions).mappedBy('feed').cascade(Cascade.ALL),
  },
  indexes: [
    { properties: ['url'] },
    { properties: ['lastChecked'] },
    { properties: ['nextFetchAt'] },
  ],
});

export class Feeds extends FeedsSchema.class {}

FeedsSchema.setClass(Feeds);

export type IFeed = InferEntity<typeof FeedsSchema>;

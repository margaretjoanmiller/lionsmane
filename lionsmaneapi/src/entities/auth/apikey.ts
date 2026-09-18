import { defineEntity, p, type InferEntity } from '@mikro-orm/core';

export const Apikey = defineEntity({
  name: 'Apikey',
  tableName: 'apikey',
  properties: {
    id: p.string().primary(),
    configId: p.string().default('default').index(),
    name: p.text().nullable(),
    start: p.text().nullable(),
    referenceId: p.string().index(),
    prefix: p.text().nullable(),
    key: p.string().index(),
    refillInterval: p.integer().nullable(),
    refillAmount: p.integer().nullable(),
    lastRefillAt: p.datetime().nullable(),
    enabled: p.boolean().nullable().default(true),
    rateLimitEnabled: p.boolean().nullable().default(true),
    rateLimitTimeWindow: p.integer().nullable().default(86400000),
    rateLimitMax: p.integer().nullable().default(10),
    requestCount: p.integer().nullable().default(0),
    remaining: p.integer().nullable(),
    lastRequest: p.datetime().nullable(),
    expiresAt: p.datetime().nullable(),
    createdAt: p.datetime(),
    updatedAt: p.datetime(),
    permissions: p.text().nullable(),
    metadata: p.text().nullable(),
  },
});

export type Apikey = InferEntity<typeof Apikey>;

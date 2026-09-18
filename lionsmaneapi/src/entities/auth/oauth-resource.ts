import { defineEntity, p, type InferEntity } from '@mikro-orm/core';

export const OauthResource = defineEntity({
  name: 'OauthResource',
  tableName: 'oauthResource',
  properties: {
    id: p.string().primary(),
    identifier: p.string().unique(),
    name: p.text(),
    accessTokenTtl: p.integer().nullable(),
    refreshTokenTtl: p.integer().nullable(),
    signingAlgorithm: p.text().nullable(),
    signingKeyId: p.text().nullable(),
    allowedScopes: p.text().nullable(),
    customClaims: p.json().nullable(),
    dpopBoundAccessTokensRequired: p.boolean().nullable().default(false),
    disabled: p.boolean().nullable().default(false),
    createdAt: p.datetime().nullable(),
    updatedAt: p.datetime().nullable(),
    policyVersion: p.integer().nullable().default(1),
    metadata: p.json().nullable(),
  },
});

export type OauthResource = InferEntity<typeof OauthResource>;

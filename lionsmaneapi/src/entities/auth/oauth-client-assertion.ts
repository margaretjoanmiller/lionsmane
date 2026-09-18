import { defineEntity, p, type InferEntity } from '@mikro-orm/core';

export const OauthClientAssertion = defineEntity({
  name: 'OauthClientAssertion',
  tableName: 'oauthClientAssertion',
  properties: {
    id: p.string().primary(),
    expiresAt: p.datetime(),
  },
});

export type OauthClientAssertion = InferEntity<typeof OauthClientAssertion>;

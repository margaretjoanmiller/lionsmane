import { defineEntity, type InferEntity, p } from '@mikro-orm/core';

import { OauthClient } from './oauth-client.js';
import { User } from './user.js';

export const OauthConsent = defineEntity({
  name: 'OauthConsent',
  tableName: 'oauthConsent',
  properties: {
    id: p.string().primary(),
    clientId: p
      .manyToOne(OauthClient)
      .mapToPk()
      .referenceColumnName('client_id')
      .targetKey('clientId')
      .deleteRule('cascade')
      .index(),
    userId: p
      .manyToOne(User)
      .mapToPk()
      .deleteRule('cascade')
      .nullable()
      .index(),
    referenceId: p.text().nullable(),
    resources: p.text().nullable(),
    requestedUserInfoClaims: p.text().nullable(),
    scopes: p.text(),
    createdAt: p.datetime(),
    updatedAt: p.datetime(),
  },
});

export type OauthConsent = InferEntity<typeof OauthConsent>;

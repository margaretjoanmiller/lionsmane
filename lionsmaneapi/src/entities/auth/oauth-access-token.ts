import { defineEntity, p, type InferEntity } from '@mikro-orm/core';

import { OauthClient } from './oauth-client.js';
import { OauthRefreshToken } from './oauth-refresh-token.js';
import { Session } from './session.js';
import { User } from './user.js';

export const OauthAccessToken = defineEntity({
  name: 'OauthAccessToken',
  tableName: 'oauthAccessToken',
  properties: {
    id: p.string().primary(),
    token: p.string().unique(),
    clientId: p
      .manyToOne(OauthClient)
      .mapToPk()
      .referenceColumnName('client_id')
      .targetKey('clientId')
      .deleteRule('cascade')
      .index(),
    sessionId: p
      .manyToOne(Session)
      .mapToPk()
      .deleteRule('set null')
      .nullable()
      .index(),
    userId: p
      .manyToOne(User)
      .mapToPk()
      .deleteRule('cascade')
      .nullable()
      .index(),
    referenceId: p.text().nullable(),
    authorizationCodeId: p.string().nullable().index(),
    resources: p.text().nullable(),
    requestedUserInfoClaims: p.text().nullable(),
    refreshId: p
      .manyToOne(OauthRefreshToken)
      .mapToPk()
      .deleteRule('cascade')
      .nullable()
      .index(),
    expiresAt: p.datetime(),
    createdAt: p.datetime(),
    revoked: p.datetime().nullable(),
    confirmation: p.json().nullable(),
    scopes: p.text(),
  },
});

export type OauthAccessToken = InferEntity<typeof OauthAccessToken>;

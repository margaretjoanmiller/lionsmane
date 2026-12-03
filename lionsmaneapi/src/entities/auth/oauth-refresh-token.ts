import { defineEntity, type InferEntity, p } from '@mikro-orm/core';

import { OauthClient } from './oauth-client.js';
import { Session } from './session.js';
import { User } from './user.js';

export const OauthRefreshToken = defineEntity({
  name: 'OauthRefreshToken',
  tableName: 'oauthRefreshToken',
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
    userId: p.manyToOne(User).mapToPk().deleteRule('cascade').index(),
    referenceId: p.text().nullable(),
    authorizationCodeId: p.string().nullable().index(),
    resources: p.text().nullable(),
    requestedUserInfoClaims: p.text().nullable(),
    expiresAt: p.datetime(),
    createdAt: p.datetime(),
    revoked: p.datetime().nullable(),
    rotatedAt: p.datetime().nullable(),
    rotationReplayResponse: p.text().nullable(),
    rotationReplayExpiresAt: p.datetime().nullable(),
    authTime: p.datetime().nullable(),
    confirmation: p.json().nullable(),
    scopes: p.text(),
  },
});

export type OauthRefreshToken = InferEntity<typeof OauthRefreshToken>;

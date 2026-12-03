import { defineEntity, type InferEntity, p } from '@mikro-orm/core';

import { User } from './user.js';

export const OauthClient = defineEntity({
  name: 'OauthClient',
  tableName: 'oauthClient',
  properties: {
    id: p.string().primary(),
    clientId: p.string().unique(),
    clientSecret: p.text().nullable(),
    clientDiscoveryId: p.text().nullable(),
    disabled: p.boolean().nullable().default(false),
    skipConsent: p.boolean().nullable(),
    enableEndSession: p.boolean().nullable(),
    subjectType: p.text().nullable(),
    scopes: p.text().nullable(),
    clientCredentialsScopes: p.text().nullable(),
    userId: p
      .manyToOne(User)
      .mapToPk()
      .deleteRule('cascade')
      .nullable()
      .index(),
    createdAt: p.datetime().nullable(),
    updatedAt: p.datetime().nullable(),
    name: p.text().nullable(),
    uri: p.text().nullable(),
    icon: p.text().nullable(),
    contacts: p.text().nullable(),
    tos: p.text().nullable(),
    policy: p.text().nullable(),
    softwareId: p.text().nullable(),
    softwareVersion: p.text().nullable(),
    softwareStatement: p.text().nullable(),
    redirectUris: p.text(),
    postLogoutRedirectUris: p.text().nullable(),
    backchannelLogoutUri: p.text().nullable(),
    backchannelLogoutSessionRequired: p.boolean().nullable(),
    tokenEndpointAuthMethod: p.text().nullable(),
    applicationType: p.text().nullable(),
    jwks: p.text().nullable(),
    jwksUri: p.text().nullable(),
    grantTypes: p.text().nullable(),
    responseTypes: p.text().nullable(),
    requirePKCE: p.boolean().nullable(),
    dpopBoundAccessTokens: p.boolean().nullable().default(false),
    referenceId: p.text().nullable(),
    metadata: p.json().nullable(),
  },
});

export type OauthClient = InferEntity<typeof OauthClient>;

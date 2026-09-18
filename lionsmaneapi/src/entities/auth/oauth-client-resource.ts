import { defineEntity, p, type InferEntity } from '@mikro-orm/core';

import { OauthClient } from './oauth-client.js';
import { OauthResource } from './oauth-resource.js';

export const OauthClientResource = defineEntity({
  name: 'OauthClientResource',
  tableName: 'oauthClientResource',
  properties: {
    id: p.string().primary(),
    clientId: p
      .manyToOne(OauthClient)
      .mapToPk()
      .referenceColumnName('client_id')
      .targetKey('clientId')
      .deleteRule('cascade')
      .index(),
    resourceId: p
      .manyToOne(OauthResource)
      .mapToPk()
      .referenceColumnName('identifier')
      .targetKey('identifier')
      .deleteRule('cascade')
      .index(),
    metadata: p.json().nullable(),
    createdAt: p.datetime().nullable(),
  },
  uniques: [
    {
      properties: ['clientId', 'resourceId'],
    },
  ],
});

export type OauthClientResource = InferEntity<typeof OauthClientResource>;

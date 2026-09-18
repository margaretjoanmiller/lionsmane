import { defineEntity, p, type InferEntity } from '@mikro-orm/core';

import { OauthClient } from './oauth-client';
import { OauthResource } from './oauth-resource';

export const OauthClientResource = defineEntity({
  name: 'OauthClientResource',
  tableName: 'oauthClientResource',
  properties: {
    id: p.string().primary(),
    clientId: p
      .manyToOne(OauthClient)
      .mapToPk()
      .referenceColumnName('clientId')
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

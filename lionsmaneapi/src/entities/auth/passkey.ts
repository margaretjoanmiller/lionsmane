import { defineEntity, p, type InferEntity } from '@mikro-orm/core';

import { User } from './user.js';

export const Passkey = defineEntity({
  name: 'Passkey',
  tableName: 'passkey',
  properties: {
    id: p.string().primary(),
    name: p.text().nullable(),
    publicKey: p.text(),
    userId: p.manyToOne(User).mapToPk().deleteRule('cascade').index(),
    credentialID: p.string().index(),
    counter: p.integer(),
    deviceType: p.text(),
    backedUp: p.boolean(),
    transports: p.text().nullable(),
    createdAt: p.datetime().nullable(),
    aaguid: p.text().nullable(),
  },
});

export type Passkey = InferEntity<typeof Passkey>;

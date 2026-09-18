import { defineEntity, p, type InferEntity } from '@mikro-orm/core';

export const Jwks = defineEntity({
  name: 'Jwks',
  tableName: 'jwks',
  properties: {
    id: p.string().primary(),
    publicKey: p.text(),
    privateKey: p.text(),
    createdAt: p.datetime(),
    expiresAt: p.datetime().nullable(),
    alg: p.text().nullable(),
    crv: p.text().nullable(),
  },
});

export type Jwks = InferEntity<typeof Jwks>;

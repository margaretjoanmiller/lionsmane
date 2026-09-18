import { defineEntity, p, type InferEntity } from '@mikro-orm/core';

import { User } from './user.js';

export const TwoFactor = defineEntity({
  name: 'TwoFactor',
  tableName: 'twoFactor',
  properties: {
    id: p.string().primary(),
    secret: p.string().index(),
    backupCodes: p.text(),
    userId: p.manyToOne(User).mapToPk().deleteRule('cascade').index(),
    verified: p.boolean().nullable().default(true),
    failedVerificationCount: p.integer().nullable().default(0),
    lockedUntil: p.datetime().nullable(),
  },
});

export type TwoFactor = InferEntity<typeof TwoFactor>;

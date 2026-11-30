import { defineEntity, p } from '@mikro-orm/core';

import { AppliedRules } from './AppliedRules.js';
import { User } from './auth/user.js';

export const UserFiltersSchema = defineEntity({
  name: 'userFilters',
  properties: {
    id: p.uuid().primary().defaultRaw(`uuidv7()`),
    name: p.string().length(256).nullable(),
    user: () =>
      p
        .manyToOne(User)
        .mapToPk()
        .name('userId')
        .updateRule('no action')
        .deleteRule('cascade'),
    conditions: p.json(),
    action: p.json(),
    enabled: p.boolean(),
    appliedRulesCollection: () => p.oneToMany(AppliedRules).mappedBy('ruleId'),
  },
  indexes: [{ properties: ['user'] }],
});

export class UserFilters extends UserFiltersSchema.class {}

UserFiltersSchema.setClass(UserFilters);

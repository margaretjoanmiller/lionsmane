import { defineEntity, p } from '@mikro-orm/core';

import { User } from './auth/user.js';
import { Feeds } from './Feeds.js';
import { Folders } from './Folders.js';

export const SubscriptionsSchema = defineEntity({
  name: 'Subscriptions',
  properties: {
    user: () => p.manyToOne(User).primary().hidden(),
    feed: () => p.manyToOne(Feeds).primary().deleteRule('cascade'),
    description: p.text().nullable(),
    folder: () => p.manyToOne(Folders).nullable(),
  },
  primaryKeys: ['user', 'feed'],
  indexes: [{ properties: ['feed'] }, { properties: ['user'] }],
});

export class Subscriptions extends SubscriptionsSchema.class {}

SubscriptionsSchema.setClass(Subscriptions);

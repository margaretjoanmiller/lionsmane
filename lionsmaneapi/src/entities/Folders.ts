import { defineEntity, p } from '@mikro-orm/core';

import { User } from './auth/user.js';
import { Subscriptions } from './Subscriptions.js';

export const FoldersSchema = defineEntity({
  name: 'Folders',
  properties: {
    id: p.uuid().defaultRaw(`uuidv7()`).primary(),
    name: p.string().length(100),
    user: () => p.manyToOne(User).mapToPk().hidden(),
    subscriptionsCollection: () =>
      p.oneToMany(Subscriptions).mappedBy('folder').mapToPk(),
  },
  uniques: [{ properties: ['name', 'user'] }],
});

export class Folders extends FoldersSchema.class {}

FoldersSchema.setClass(Folders);

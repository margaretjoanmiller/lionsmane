import { defineEntity, p } from '@mikro-orm/core';
import { User } from './auth/user.js';
import { Base } from './Base.js';
import { Subscriptions } from './Subscriptions.js';

export const FoldersSchema = defineEntity({
  name: 'Folders',
  extends: Base,
  properties: {
    id: p.uuid().defaultRaw(`uuidv7()`).primary(),
    name: p.string().length(100),
    userId: () => p.manyToOne(User).ref().hidden(),
    subscriptionsCollection: () =>
      p.oneToMany(Subscriptions).mappedBy('folderId').ref(),
  },
  uniques: [{ properties: ['name', 'userId'] }],
});

export class Folders extends FoldersSchema.class {}

FoldersSchema.setClass(Folders);

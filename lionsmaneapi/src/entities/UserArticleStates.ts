import { defineEntity, p } from '@mikro-orm/core';

import { Articles } from './Articles.js';
import { User } from './auth/user.js';

export const UserArticleStatesSchema = defineEntity({
  name: 'UserArticleStates',
  properties: {
    user: () =>
      p
        .manyToOne(User)
        .mapToPk()
        .primary()
        .name('userId')
        .updateRule('no action'),
    article: () =>
      p
        .manyToOne(Articles)
        .mapToPk()
        .primary()
        .name('articleId')
        .updateRule('no action')
        .deleteRule('cascade'),
    isRead: p.boolean().name('isRead').default(false),
    isStarred: p.boolean().name('isStarred').default(false),
    isBlurred: p.boolean().name('isBlurred').default(false),
    isHidden: p.boolean().name('isHidden').default(false),
    contentWarning: p
      .string()
      .length(50)
      .array()
      .name('contentWarning')
      .columnType('varchar[]')
      .nullable(),
  },
  primaryKeys: ['article', 'user'],
  indexes: [
    {
      properties: ['article', 'user'],
    },
    {
      properties: ['user', 'article'],
      where: { isStarred: true },
    },
  ],
});

export class UserArticleStates extends UserArticleStatesSchema.class {}

UserArticleStatesSchema.setClass(UserArticleStates);

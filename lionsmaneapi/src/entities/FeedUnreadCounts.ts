import { defineEntity, type InferEntity, p } from '@mikro-orm/core';

export const FEED_UNREAD_COUNTS_VIEW = `select
  s."user_id" as "user_id",
  a."feed_id" as "feed_id",
  count(*)::int as "unread_count"
from "subscriptions" s
join "articles" a on a."feed_id" = s."feed_id"
left join "user_article_states" uas on uas."articleId" = a."id" and uas."userId" = s."user_id" and uas."is_read" = true
where uas."articleId" is null
group by s."user_id", a."feed_id"`;

export const FeedUnreadCountsSchema = defineEntity({
  name: 'FeedUnreadCounts',
  tableName: 'feed_unread_counts',
  view: true,
  expression: FEED_UNREAD_COUNTS_VIEW,
  primaryKeys: ['user', 'feed'],
  properties: {
    user: p.string().primary().name('user_id'),
    feed: p.uuid().primary().name('feed_id'),
    unreadCount: p.integer().name('unread_count'),
  },
});

export class FeedUnreadCounts extends FeedUnreadCountsSchema.class {}

FeedUnreadCountsSchema.setClass(FeedUnreadCounts);

export type IFeedUnreadCount = InferEntity<typeof FeedUnreadCountsSchema>;

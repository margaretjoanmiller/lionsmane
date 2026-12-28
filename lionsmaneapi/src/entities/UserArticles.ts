import { defineEntity, type InferEntity, p } from '@mikro-orm/core';
import type { ItunesNs, MediaNs, YtNs } from 'feedsmith';

export interface EnclosureJson {
  url: string;
  mimeType: string | null;
  size: number | null;
}

export const USER_ARTICLES_VIEW = `select
  a."id" as "id",
  a."title" as "title",
  a."url" as "url",
  a."hash" as "hash",
  a."description" as "description",
  a."raw_content" as "raw_content",
  a."readable_html" as "readable_html",
  a."readable_text" as "readable_text",
  ltrim(left(a."readable_text", 300), E' \\n\\r\\t') as "excerpt",
  a."full_article_html" as "full_article_html",
  a."full_article_text" as "full_article_text",
  a."keywords" as "keywords",
  a."published" as "published",
  a."updated" as "updated",
  a."categories" as "categories",
  a."authors" as "authors",
  a."image" as "image",
  a."image_alt" as "image_alt",
  a."media" as "media",
  a."itunes" as "itunes",
  a."youtube" as "youtube",
  a."feed_id" as "feed_id",
  f."title" as "feed_title",
  s."user_id" as "user_id",
  s."folder_id" as "folder_id",
  coalesce(uas."is_read", false) as "is_read",
  coalesce(uas."is_starred", false) as "is_starred",
  coalesce(uas."is_hidden", false) as "is_hidden",
  coalesce(uas."is_blurred", false) as "is_blurred",
  uas."content_warning" as "content_warning",
  coalesce((select jsonb_agg(jsonb_build_object('url', e."url", 'mimeType', e."mime_type", 'size', e."size") order by e."id") from "enclosures" e where e."article_id" = a."id"), '[]'::jsonb) as "enclosures",
  a."search_vector" as "search_vector"
from "articles" a
join "subscriptions" s on s."feed_id" = a."feed_id"
join "feeds" f on f."id" = a."feed_id"
left join "user_article_states" uas on uas."articleId" = a."id" and uas."userId" = s."user_id"`;

export const UserArticlesSchema = defineEntity({
  name: 'UserArticles',
  tableName: 'user_articles',
  view: true,
  expression: USER_ARTICLES_VIEW,
  properties: {
    id: p.uuid().primary().name('id'),
    user: p.string().primary().name('user_id'),
    feed: p.uuid().name('feed_id'),
    folder: p.uuid().name('folder_id').nullable(),
    feedTitle: p.text().name('feed_title'),
    title: p.text().name('title').nullable(),
    url: p.text().name('url').nullable(),
    hash: p.string().length(64).name('hash'),
    description: p.text().name('description').nullable(),
    rawContent: p.text().name('raw_content').nullable().lazy(),
    readableHtml: p.text().name('readable_html').nullable().lazy(),
    readableText: p.text().name('readable_text').nullable().lazy(),
    excerpt: p.text().name('excerpt').nullable(),
    fullArticleHtml: p.text().name('full_article_html').nullable().lazy(),
    fullArticleText: p.text().name('full_article_text').nullable().lazy(),
    keywords: p.text().array().columnType('varchar[]').name('keywords').nullable(),
    published: p.datetime().name('published').nullable(),
    updated: p.datetime().name('updated').nullable(),
    categories: p.text().array().name('categories').nullable(),
    authors: p.text().array().name('authors').nullable(),
    image: p.text().name('image').nullable(),
    imageAlt: p.text().name('image_alt').nullable(),
    media: p.json<MediaNs.Content[]>().name('media').nullable(),
    itunes: p.json<ItunesNs.Item>().name('itunes').nullable(),
    youtube: p.json<YtNs.Item>().name('youtube').nullable(),
    isRead: p.boolean().name('is_read'),
    isStarred: p.boolean().name('is_starred'),
    isHidden: p.boolean().name('is_hidden'),
    isBlurred: p.boolean().name('is_blurred'),
    contentWarning: p.string().array().columnType('varchar[]').name('content_warning').nullable(),
    enclosures: p.json<EnclosureJson[]>().name('enclosures'),
    searchVector: p.text().columnType('tsvector').name('search_vector').nullable().lazy(),
  },
  primaryKeys: ['id', 'user'],
});

export class UserArticles extends UserArticlesSchema.class {}

UserArticlesSchema.setClass(UserArticles);

export type IUserArticle = InferEntity<typeof UserArticlesSchema>;

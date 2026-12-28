import { Migration } from '@mikro-orm/migrations';

export class Migration20261228053835 extends Migration {
  override name = 'Migration20261228053835';

  override up(): void | Promise<void> {
    this.addSql(`drop view if exists "user_articles" cascade;`);
    this.addSql(`drop index "articles_readable_text_index";`);
    this.addSql(
      `alter table "articles" add "search_vector" tsvector generated always as (setweight(to_tsvector('simple', coalesce("title", '')), 'A') || setweight(to_tsvector('simple', coalesce("description", '')), 'B') || setweight(to_tsvector('simple', coalesce("readable_text", '')), 'C')) stored null;`,
    );
    this.addSql(
      `create index "articles_search_vector_index" on "public"."articles" using gin("search_vector");`,
    );

    this.addSql(`create view "user_articles" as select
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
left join "user_article_states" uas on uas."articleId" = a."id" and uas."userId" = s."user_id";`);
  }

  override down(): void | Promise<void> {
    this.addSql(`drop view if exists "user_articles" cascade;`);
    this.addSql(`drop index "articles_search_vector_index";`);
    this.addSql(`alter table "articles" drop column "search_vector";`);
    this.addSql(
      `CREATE INDEX articles_readable_text_index ON public.articles USING gin (to_tsvector('simple'::regconfig, readable_text));`,
    );

    this.addSql(`create view "user_articles" as select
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
  coalesce((select jsonb_agg(jsonb_build_object('url', e."url", 'mimeType', e."mime_type", 'size', e."size") order by e."id") from "enclosures" e where e."article_id" = a."id"), '[]'::jsonb) as "enclosures"
from "articles" a
join "subscriptions" s on s."feed_id" = a."feed_id"
join "feeds" f on f."id" = a."feed_id"
left join "user_article_states" uas on uas."articleId" = a."id" and uas."userId" = s."user_id";`);
  }
}

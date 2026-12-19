import { Migration } from '@mikro-orm/migrations';

export class Migration20261219071430 extends Migration {
  override name = 'Migration20261219071430';

  override up(): void | Promise<void> {
    // Postgres cannot change the type of a column that a view reads.
    this.addSql(`drop view "user_articles";`);

    this.addSql(`alter table "feeds" alter column "icon" type text using ("icon"::text);`);

    this.addSql(
      `alter table "enclosures" alter column "mime_type" type text using ("mime_type"::text);`,
    );
    this.addSql(`alter table "enclosures" alter column "size" type bigint using ("size"::bigint);`);

    this.addSql(`create view "user_articles" as select
  a."id" as "id",
  a."title" as "title",
  a."url" as "url",
  a."hash" as "hash",
  a."description" as "description",
  a."raw_content" as "raw_content",
  a."readable_html" as "readable_html",
  a."readable_text" as "readable_text",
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

  override down(): void | Promise<void> {
    this.addSql(`drop view "user_articles";`);

    this.addSql(
      `alter table "enclosures" alter column "size" type int using (case when "size" <= 2147483647 then "size"::int end);`,
    );
    this.addSql(
      `alter table "enclosures" alter column "mime_type" type varchar(256) using ("mime_type"::varchar(256));`,
    );

    this.addSql(
      `alter table "feeds" alter column "icon" type varchar(255) using ("icon"::varchar(255));`,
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

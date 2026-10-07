import { Migration } from '@mikro-orm/migrations';

export class Migration20261007014659 extends Migration {
  override name = 'Migration20261007014659';

  override up(): void | Promise<void> {
    this.addSql(`drop index "fullTextIndex";`);
    this.addSql(
      `create index "articles_readable_text_index" on "public"."articles" using gin(to_tsvector('simple', "readable_text"));`,
    );

    this.addSql(
      `alter table "user_article_states" alter column "is_blurred" drop default;`,
    );
    this.addSql(
      `alter table "user_article_states" alter column "is_hidden" drop default;`,
    );
    this.addSql(
      `alter table "user_article_states" alter column "is_read" drop default;`,
    );
    this.addSql(
      `alter table "user_article_states" alter column "is_starred" drop default;`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`drop index "articles_readable_text_index";`);
    this.addSql(
      `create index "fullTextIndex" on "public"."articles" using gin(to_tsvector('simple', "title" || ' ' || "description" || ' ' || "readable_text"));`,
    );

    this.addSql(
      `alter table "user_article_states" alter column "is_read" set default false;`,
    );
    this.addSql(
      `alter table "user_article_states" alter column "is_starred" set default false;`,
    );
    this.addSql(
      `alter table "user_article_states" alter column "is_blurred" set default false;`,
    );
    this.addSql(
      `alter table "user_article_states" alter column "is_hidden" set default false;`,
    );
  }
}

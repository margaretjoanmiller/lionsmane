import { Migration } from '@mikro-orm/migrations';

export class Migration20261130045256 extends Migration {
  override name = 'Migration20261130045256';

  override up(): void | Promise<void> {
    this.addSql(`drop table if exists "base" cascade;`);

    this.addSql(
      `alter table "articles" drop constraint "articles_feed_id_id_foreign";`,
    );

    this.addSql(
      `alter table "folders" drop constraint "folders_user_id_id_foreign";`,
    );

    this.addSql(
      `alter table "subscriptions" drop constraint "subscriptions_folder_id_id_foreign";`,
    );

    this.addSql(
      `alter table "user_article_states" drop constraint "user_article_states_article_id_id_foreign";`,
    );
    this.addSql(
      `alter table "user_article_states" drop constraint "user_article_states_user_id_id_foreign";`,
    );

    this.addSql(
      `alter table "user_filters" drop constraint "user_filters_user_id_id_foreign";`,
    );

    this.addSql(
      `alter table "applied_rules" drop constraint "applied_rules_article_id_id_foreign";`,
    );
    this.addSql(
      `alter table "applied_rules" drop constraint "applied_rules_user_id_id_foreign";`,
    );

    this.addSql(`drop index "articles_feed_id_id_hash_index";`);
    this.addSql(
      `alter table "articles" drop constraint "articles_hash_feed_id_id_unique";`,
    );
    this.addSql(
      `alter table "articles" rename column "feed_id_id" to "feed_id";`,
    );
    this.addSql(
      `alter table "articles" add constraint "articles_feed_id_foreign" foreign key ("feed_id") references "feeds" ("id") on delete cascade;`,
    );
    this.addSql(
      `create index "articles_published_id_index" on "articles" ("published", "id");`,
    );
    this.addSql(
      `create index "articles_feed_id_published_id_index" on "articles" ("feed_id", "published", "id");`,
    );
    this.addSql(
      `create index "articles_feed_id_url_index" on "articles" ("feed_id", "url");`,
    );
    this.addSql(
      `alter table "articles" add constraint "articles_hash_feed_id_unique" unique ("hash", "feed_id");`,
    );

    this.addSql(
      `create index "enclosures_article_id_index" on "enclosures" ("article_id");`,
    );

    this.addSql(
      `alter table "folders" drop constraint "folders_name_user_id_id_unique";`,
    );
    this.addSql(
      `alter table "folders" rename column "user_id_id" to "user_id";`,
    );
    this.addSql(
      `alter table "folders" add constraint "folders_user_id_foreign" foreign key ("user_id") references "user" ("id");`,
    );
    this.addSql(
      `alter table "folders" add constraint "folders_name_user_id_unique" unique ("name", "user_id");`,
    );

    this.addSql(
      `alter table "subscriptions" rename column "folder_id_id" to "folder_id";`,
    );
    this.addSql(
      `alter table "subscriptions" add constraint "subscriptions_folder_id_foreign" foreign key ("folder_id") references "folders" ("id") on delete set null;`,
    );
    this.addSql(
      `create index "subscriptions_feed_id_index" on "subscriptions" ("feed_id");`,
    );
    this.addSql(
      `create index "subscriptions_user_id_index" on "subscriptions" ("user_id");`,
    );

    this.addSql(
      `alter table "user_article_states" drop constraint "user_article_states_pkey";`,
    );
    this.addSql(
      `alter table "user_article_states" rename column "user_id_id" to "userId";`,
    );
    this.addSql(
      `alter table "user_article_states" rename column "article_id_id" to "articleId";`,
    );
    this.addSql(
      `alter table "user_article_states" add constraint "user_article_states_userId_foreign" foreign key ("userId") references "user" ("id") on update no action on delete cascade;`,
    );
    this.addSql(
      `alter table "user_article_states" add constraint "user_article_states_articleId_foreign" foreign key ("articleId") references "articles" ("id") on update no action on delete cascade;`,
    );
    this.addSql(
      `create index "user_article_states_articleId_userId_index" on "user_article_states" ("articleId", "userId");`,
    );
    this.addSql(
      `create index "user_article_states_userId_articleId_index" on "user_article_states" ("userId", "articleId") where "is_starred" = true;`,
    );
    this.addSql(
      `alter table "user_article_states" add primary key ("userId", "articleId");`,
    );

    this.addSql(
      `alter table "user_filters" rename column "user_id_id" to "userId";`,
    );
    this.addSql(
      `alter table "user_filters" add constraint "user_filters_userId_foreign" foreign key ("userId") references "user" ("id") on update no action on delete cascade;`,
    );
    this.addSql(
      `create index "user_filters_userId_index" on "user_filters" ("userId");`,
    );

    this.addSql(
      `alter table "applied_rules" alter column "is_undone" drop default;`,
    );
    this.addSql(
      `alter table "applied_rules" rename column "user_id_id" to "userId";`,
    );
    this.addSql(
      `alter table "applied_rules" rename column "article_id_id" to "articleId";`,
    );
    this.addSql(
      `alter table "applied_rules" add constraint "applied_rules_userId_foreign" foreign key ("userId") references "user" ("id") on update no action on delete cascade;`,
    );
    this.addSql(
      `alter table "applied_rules" add constraint "applied_rules_articleId_foreign" foreign key ("articleId") references "articles" ("id") on update no action on delete cascade;`,
    );
    this.addSql(
      `create index "applied_rules_articleId_index" on "applied_rules" ("articleId");`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(
      `create table "base" ("id" uuid not null default uuidv7(), primary key ("id"));`,
    );

    this.addSql(
      `alter table "applied_rules" drop constraint "applied_rules_userId_foreign";`,
    );
    this.addSql(
      `alter table "applied_rules" drop constraint "applied_rules_articleId_foreign";`,
    );

    this.addSql(
      `alter table "articles" drop constraint "articles_feed_id_foreign";`,
    );

    this.addSql(
      `alter table "folders" drop constraint "folders_user_id_foreign";`,
    );

    this.addSql(
      `alter table "subscriptions" drop constraint "subscriptions_folder_id_foreign";`,
    );

    this.addSql(
      `alter table "user_article_states" drop constraint "user_article_states_userId_foreign";`,
    );
    this.addSql(
      `alter table "user_article_states" drop constraint "user_article_states_articleId_foreign";`,
    );

    this.addSql(
      `alter table "user_filters" drop constraint "user_filters_userId_foreign";`,
    );

    this.addSql(`drop index "applied_rules_articleId_index";`);
    this.addSql(
      `alter table "applied_rules" alter column "is_undone" set default false;`,
    );
    this.addSql(
      `alter table "applied_rules" rename column "articleId" to "article_id_id";`,
    );
    this.addSql(
      `alter table "applied_rules" rename column "userId" to "user_id_id";`,
    );
    this.addSql(
      `alter table "applied_rules" add constraint "applied_rules_article_id_id_foreign" foreign key ("article_id_id") references "articles" ("id") on delete cascade;`,
    );
    this.addSql(
      `alter table "applied_rules" add constraint "applied_rules_user_id_id_foreign" foreign key ("user_id_id") references "user" ("id") on delete cascade;`,
    );

    this.addSql(`drop index "articles_published_id_index";`);
    this.addSql(`drop index "articles_feed_id_published_id_index";`);
    this.addSql(`drop index "articles_feed_id_url_index";`);
    this.addSql(
      `alter table "articles" drop constraint "articles_hash_feed_id_unique";`,
    );
    this.addSql(
      `alter table "articles" rename column "feed_id" to "feed_id_id";`,
    );
    this.addSql(
      `alter table "articles" add constraint "articles_feed_id_id_foreign" foreign key ("feed_id_id") references "feeds" ("id") on delete cascade;`,
    );
    this.addSql(
      `create index "articles_feed_id_id_hash_index" on "articles" ("feed_id_id", "hash");`,
    );
    this.addSql(
      `alter table "articles" add constraint "articles_hash_feed_id_id_unique" unique ("hash", "feed_id_id");`,
    );

    this.addSql(`drop index "enclosures_article_id_index";`);

    this.addSql(
      `alter table "folders" drop constraint "folders_name_user_id_unique";`,
    );
    this.addSql(
      `alter table "folders" rename column "user_id" to "user_id_id";`,
    );
    this.addSql(
      `alter table "folders" add constraint "folders_user_id_id_foreign" foreign key ("user_id_id") references "user" ("id");`,
    );
    this.addSql(
      `alter table "folders" add constraint "folders_name_user_id_id_unique" unique ("name", "user_id_id");`,
    );

    this.addSql(`drop index "subscriptions_feed_id_index";`);
    this.addSql(`drop index "subscriptions_user_id_index";`);
    this.addSql(
      `alter table "subscriptions" rename column "folder_id" to "folder_id_id";`,
    );
    this.addSql(
      `alter table "subscriptions" add constraint "subscriptions_folder_id_id_foreign" foreign key ("folder_id_id") references "folders" ("id") on delete set null;`,
    );

    this.addSql(`drop index "user_article_states_articleId_userId_index";`);
    this.addSql(`drop index "user_article_states_userId_articleId_index";`);
    this.addSql(
      `alter table "user_article_states" drop constraint "user_article_states_pkey";`,
    );
    this.addSql(
      `alter table "user_article_states" rename column "articleId" to "article_id_id";`,
    );
    this.addSql(
      `alter table "user_article_states" rename column "userId" to "user_id_id";`,
    );
    this.addSql(
      `alter table "user_article_states" add constraint "user_article_states_article_id_id_foreign" foreign key ("article_id_id") references "articles" ("id") on delete cascade;`,
    );
    this.addSql(
      `alter table "user_article_states" add constraint "user_article_states_user_id_id_foreign" foreign key ("user_id_id") references "user" ("id") on delete cascade;`,
    );
    this.addSql(
      `alter table "user_article_states" add primary key ("user_id_id", "article_id_id");`,
    );

    this.addSql(`drop index "user_filters_userId_index";`);
    this.addSql(
      `alter table "user_filters" rename column "userId" to "user_id_id";`,
    );
    this.addSql(
      `alter table "user_filters" add constraint "user_filters_user_id_id_foreign" foreign key ("user_id_id") references "user" ("id") on delete cascade;`,
    );
  }
}

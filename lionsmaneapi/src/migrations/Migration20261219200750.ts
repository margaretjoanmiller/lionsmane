import { Migration } from '@mikro-orm/migrations';

export class Migration20261219200750 extends Migration {
  override name = 'Migration20261219200750';

  override up(): void | Promise<void> {
    this.addSql(`drop index "feeds_url_index";`);

    this.addSql(`drop index "subscriptions_user_id_index";`);

    this.addSql(`drop index "user_article_states_articleId_userId_index";`);
  }

  override down(): void | Promise<void> {
    this.addSql(`create index "feeds_url_index" on "feeds" ("url");`);

    this.addSql(`create index "subscriptions_user_id_index" on "subscriptions" ("user_id");`);

    this.addSql(
      `create index "user_article_states_articleId_userId_index" on "user_article_states" ("articleId", "userId");`,
    );
  }
}

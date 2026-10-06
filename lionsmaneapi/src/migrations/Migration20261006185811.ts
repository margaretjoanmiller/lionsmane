import { Migration } from '@mikro-orm/migrations';

export class Migration20261006185811 extends Migration {
  override name = 'Migration20261006185811';

  override up(): void | Promise<void> {
    this.addSql(
      `alter table "user_article_states" alter column "is_blurred" set default false;`,
    );
    this.addSql(
      `alter table "user_article_states" alter column "is_hidden" set default false;`,
    );
    this.addSql(
      `alter table "user_article_states" alter column "is_read" set default false;`,
    );
    this.addSql(
      `alter table "user_article_states" alter column "is_starred" set default false;`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(
      `alter table "user_article_states" alter column "is_read" drop default;`,
    );
    this.addSql(
      `alter table "user_article_states" alter column "is_starred" drop default;`,
    );
    this.addSql(
      `alter table "user_article_states" alter column "is_blurred" drop default;`,
    );
    this.addSql(
      `alter table "user_article_states" alter column "is_hidden" drop default;`,
    );
  }
}

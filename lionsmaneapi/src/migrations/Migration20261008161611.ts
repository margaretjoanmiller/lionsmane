import { Migration } from '@mikro-orm/migrations';

export class Migration20261008161611 extends Migration {
  override name = 'Migration20261008161611';

  override up(): void | Promise<void> {
    this.addSql(
      `alter table "enclosures" drop constraint "enclosures_article_id_foreign";`,
    );

    this.addSql(
      `alter table "enclosures" add constraint "enclosures_article_id_foreign" foreign key ("article_id") references "articles" ("id") on delete cascade;`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(
      `alter table "enclosures" drop constraint "enclosures_article_id_foreign";`,
    );

    this.addSql(
      `alter table "enclosures" add constraint "enclosures_article_id_foreign" foreign key ("article_id") references "articles" ("id");`,
    );
  }
}

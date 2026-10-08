import { Migration } from '@mikro-orm/migrations';

export class Migration20261008075600 extends Migration {
  override name = 'Migration20261008075600';

  override up(): void | Promise<void> {
    this.addSql(
      `alter table "enclosures" drop constraint "enclosures_entry_id_foreign";`,
    );

    this.addSql(
      `alter table "enclosures" rename column "entry_id" to "article_id";`,
    );
    this.addSql(
      `alter table "enclosures" add constraint "enclosures_article_id_foreign" foreign key ("article_id") references "articles" ("id");`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(
      `alter table "enclosures" drop constraint "enclosures_article_id_foreign";`,
    );

    this.addSql(
      `alter table "enclosures" rename column "article_id" to "entry_id";`,
    );
    this.addSql(
      `alter table "enclosures" add constraint "enclosures_entry_id_foreign" foreign key ("entry_id") references "articles" ("id");`,
    );
  }
}

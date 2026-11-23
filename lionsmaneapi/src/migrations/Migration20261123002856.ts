import { Migration } from '@mikro-orm/migrations';

export class Migration20261123002856 extends Migration {
  override name = 'Migration20261123002856';

  override up(): void | Promise<void> {
    this.addSql(
      `alter table "feeds" add "fetch_interval_minutes" int not null default 45, add "next_fetch_at" timestamp(6) not null default now();`,
    );
    this.addSql(
      `create index "feeds_next_fetch_at_index" on "feeds" ("next_fetch_at");`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`drop index "feeds_next_fetch_at_index";`);
    this.addSql(
      `alter table "feeds" drop column "fetch_interval_minutes", drop column "next_fetch_at";`,
    );
  }
}

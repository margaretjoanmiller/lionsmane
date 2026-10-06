import { Migration } from '@mikro-orm/migrations';

export class Migration20261006182805 extends Migration {
  override name = 'Migration20261006182805';

  override up(): void | Promise<void> {
    this.addSql(
      `alter table "feeds" add constraint "feeds_url_unique" unique ("url");`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "feeds" drop constraint "feeds_url_unique";`);
  }
}

import { Migration } from '@mikro-orm/migrations';

export class Migration20261224185155 extends Migration {
  override name = 'Migration20261224185155';

  override up(): void | Promise<void> {
    this.addSql(`alter table "articles" add "content_hash" text null;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "articles" drop column "content_hash";`);
  }
}

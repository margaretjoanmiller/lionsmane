import { Migration } from '@mikro-orm/migrations';

export class Migration20261219024459 extends Migration {
  override name = 'Migration20261219024459';

  override up(): void | Promise<void> {
    this.addSql(`alter table "feeds" drop column "favicon";`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "feeds" add "favicon" text null;`);
  }
}

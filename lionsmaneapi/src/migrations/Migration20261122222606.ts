import { Migration } from '@mikro-orm/migrations';

export class Migration20261122222606 extends Migration {
  override name = 'Migration20261122222606';

  override up(): void | Promise<void> {
    this.addSql(
      `alter table "feeds" alter column "favicon" type text using ("favicon"::text);`,
    );
    this.addSql(
      `alter table "feeds" alter column "site_url" type text using ("site_url"::text);`,
    );

    this.addSql(
      `alter table "articles" alter column "image" type text using ("image"::text);`,
    );
    this.addSql(
      `alter table "articles" alter column "image_alt" type text using ("image_alt"::text);`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(
      `alter table "articles" alter column "image" type varchar(512) using ("image"::varchar(512));`,
    );
    this.addSql(
      `alter table "articles" alter column "image_alt" type varchar(512) using ("image_alt"::varchar(512));`,
    );

    this.addSql(
      `alter table "feeds" alter column "site_url" type varchar(256) using ("site_url"::varchar(256));`,
    );
    this.addSql(
      `alter table "feeds" alter column "favicon" type varchar(256) using ("favicon"::varchar(256));`,
    );
  }
}

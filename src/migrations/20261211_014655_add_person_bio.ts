import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres';

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ADD COLUMN "person_bio" varchar;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_person_bio" varchar;`);
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP COLUMN "person_bio";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_person_bio";`);
}

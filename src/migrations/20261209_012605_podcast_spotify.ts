import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "episodes" ALTER COLUMN "coming_soon" SET DEFAULT false;
  ALTER TABLE "_episodes_v" ALTER COLUMN "version_coming_soon" SET DEFAULT false;
  ALTER TABLE "episodes" ADD COLUMN "spotify_url" varchar;
  ALTER TABLE "episodes" ADD COLUMN "show_notes" varchar;
  ALTER TABLE "episodes" ADD COLUMN "guid" varchar;
  ALTER TABLE "_episodes_v" ADD COLUMN "version_spotify_url" varchar;
  ALTER TABLE "_episodes_v" ADD COLUMN "version_show_notes" varchar;
  ALTER TABLE "_episodes_v" ADD COLUMN "version_guid" varchar;
  ALTER TABLE "settings" ADD COLUMN "podcast_title" varchar DEFAULT 'Santé et IA, le podcast de l’innovation médicale';
  ALTER TABLE "settings" ADD COLUMN "podcast_host" varchar DEFAULT 'Dr Lounes Bensid, radiologue, cofondateur d’Elliacare';
  ALTER TABLE "settings" ADD COLUMN "podcast_show_url" varchar DEFAULT 'https://open.spotify.com/show/5HcecevdIxXfdsXTIg91Wf';
  CREATE INDEX "episodes_guid_idx" ON "episodes" USING btree ("guid");
  CREATE INDEX "_episodes_v_version_version_guid_idx" ON "_episodes_v" USING btree ("version_guid");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "episodes_guid_idx";
  DROP INDEX "_episodes_v_version_version_guid_idx";
  ALTER TABLE "episodes" ALTER COLUMN "coming_soon" SET DEFAULT true;
  ALTER TABLE "_episodes_v" ALTER COLUMN "version_coming_soon" SET DEFAULT true;
  ALTER TABLE "episodes" DROP COLUMN "spotify_url";
  ALTER TABLE "episodes" DROP COLUMN "show_notes";
  ALTER TABLE "episodes" DROP COLUMN "guid";
  ALTER TABLE "_episodes_v" DROP COLUMN "version_spotify_url";
  ALTER TABLE "_episodes_v" DROP COLUMN "version_show_notes";
  ALTER TABLE "_episodes_v" DROP COLUMN "version_guid";
  ALTER TABLE "settings" DROP COLUMN "podcast_title";
  ALTER TABLE "settings" DROP COLUMN "podcast_host";
  ALTER TABLE "settings" DROP COLUMN "podcast_show_url";`)
}

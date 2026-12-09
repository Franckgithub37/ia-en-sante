import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "videos" ALTER COLUMN "members_only" SET DEFAULT true;
  ALTER TABLE "_videos_v" ALTER COLUMN "version_members_only" SET DEFAULT true;
  UPDATE "videos" SET "members_only" = true WHERE "members_only" IS NOT TRUE;
  UPDATE "_videos_v" SET "version_members_only" = true WHERE "latest" = true AND "version_members_only" IS NOT TRUE;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "videos" ALTER COLUMN "members_only" DROP DEFAULT;
  ALTER TABLE "_videos_v" ALTER COLUMN "version_members_only" DROP DEFAULT;`)
}

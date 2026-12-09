import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_members_interests" AS ENUM('actualites', 'videos', 'podcast', 'masterclass', 'bancs');
  CREATE TYPE "public"."enum_newsletters_audience_interests" AS ENUM('actualites', 'videos', 'podcast', 'masterclass', 'bancs');
  CREATE TYPE "public"."enum_newsletters_audience_professions" AS ENUM('medecin-generaliste', 'medecin-specialiste', 'infirmier-liberal', 'infirmier-hospitalier', 'ipa', 'pharmacien', 'kinesitherapeute', 'sage-femme', 'paramedical', 'cadre-de-sante', 'biologie', 'direction', 'etudiant', 'autre');
  CREATE TYPE "public"."enum_newsletters_status" AS ENUM('draft', 'sending', 'sent');
  CREATE TABLE "members_interests" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_members_interests",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "newsletters_audience_interests" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_newsletters_audience_interests",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "newsletters_audience_professions" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_newsletters_audience_professions",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "newsletters" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"subject" varchar NOT NULL,
  	"preheader" varchar,
  	"headline" varchar,
  	"intro" varchar,
  	"video_id" integer,
  	"episode_id" integer,
  	"tool_id" integer,
  	"masterclass_id" integer,
  	"tip" varchar,
  	"forum_title" varchar,
  	"forum_url" varchar,
  	"status" "enum_newsletters_status" DEFAULT 'draft',
  	"sent_at" timestamp(3) with time zone,
  	"recipients_count" numeric,
  	"failed_count" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "newsletters_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"articles_id" integer
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "newsletters_id" integer;
  ALTER TABLE "members_interests" ADD CONSTRAINT "members_interests_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "newsletters_audience_interests" ADD CONSTRAINT "newsletters_audience_interests_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."newsletters"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "newsletters_audience_professions" ADD CONSTRAINT "newsletters_audience_professions_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."newsletters"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "newsletters" ADD CONSTRAINT "newsletters_video_id_videos_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "newsletters" ADD CONSTRAINT "newsletters_episode_id_episodes_id_fk" FOREIGN KEY ("episode_id") REFERENCES "public"."episodes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "newsletters" ADD CONSTRAINT "newsletters_tool_id_tools_id_fk" FOREIGN KEY ("tool_id") REFERENCES "public"."tools"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "newsletters" ADD CONSTRAINT "newsletters_masterclass_id_masterclasses_id_fk" FOREIGN KEY ("masterclass_id") REFERENCES "public"."masterclasses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "newsletters_rels" ADD CONSTRAINT "newsletters_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."newsletters"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "newsletters_rels" ADD CONSTRAINT "newsletters_rels_articles_fk" FOREIGN KEY ("articles_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "members_interests_order_idx" ON "members_interests" USING btree ("order");
  CREATE INDEX "members_interests_parent_idx" ON "members_interests" USING btree ("parent_id");
  CREATE INDEX "newsletters_audience_interests_order_idx" ON "newsletters_audience_interests" USING btree ("order");
  CREATE INDEX "newsletters_audience_interests_parent_idx" ON "newsletters_audience_interests" USING btree ("parent_id");
  CREATE INDEX "newsletters_audience_professions_order_idx" ON "newsletters_audience_professions" USING btree ("order");
  CREATE INDEX "newsletters_audience_professions_parent_idx" ON "newsletters_audience_professions" USING btree ("parent_id");
  CREATE INDEX "newsletters_video_idx" ON "newsletters" USING btree ("video_id");
  CREATE INDEX "newsletters_episode_idx" ON "newsletters" USING btree ("episode_id");
  CREATE INDEX "newsletters_tool_idx" ON "newsletters" USING btree ("tool_id");
  CREATE INDEX "newsletters_masterclass_idx" ON "newsletters" USING btree ("masterclass_id");
  CREATE INDEX "newsletters_updated_at_idx" ON "newsletters" USING btree ("updated_at");
  CREATE INDEX "newsletters_created_at_idx" ON "newsletters" USING btree ("created_at");
  CREATE INDEX "newsletters_rels_order_idx" ON "newsletters_rels" USING btree ("order");
  CREATE INDEX "newsletters_rels_parent_idx" ON "newsletters_rels" USING btree ("parent_id");
  CREATE INDEX "newsletters_rels_path_idx" ON "newsletters_rels" USING btree ("path");
  CREATE INDEX "newsletters_rels_articles_id_idx" ON "newsletters_rels" USING btree ("articles_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_newsletters_fk" FOREIGN KEY ("newsletters_id") REFERENCES "public"."newsletters"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_newsletters_id_idx" ON "payload_locked_documents_rels" USING btree ("newsletters_id");
  INSERT INTO "members_interests" ("order","parent_id","value")
    SELECT v.ord, m.id, v.val::"enum_members_interests"
    FROM "members" m
    CROSS JOIN (VALUES (1,'actualites'),(2,'videos'),(3,'podcast'),(4,'masterclass'),(5,'bancs')) AS v(ord,val)
    WHERE m.newsletter = true;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "members_interests" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "newsletters_audience_interests" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "newsletters_audience_professions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "newsletters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "newsletters_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "members_interests" CASCADE;
  DROP TABLE "newsletters_audience_interests" CASCADE;
  DROP TABLE "newsletters_audience_professions" CASCADE;
  DROP TABLE "newsletters" CASCADE;
  DROP TABLE "newsletters_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_newsletters_fk";
  
  DROP INDEX "payload_locked_documents_rels_newsletters_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "newsletters_id";
  DROP TYPE "public"."enum_members_interests";
  DROP TYPE "public"."enum_newsletters_audience_interests";
  DROP TYPE "public"."enum_newsletters_audience_professions";
  DROP TYPE "public"."enum_newsletters_status";`)
}

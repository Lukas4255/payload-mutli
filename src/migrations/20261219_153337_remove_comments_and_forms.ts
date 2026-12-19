import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_form_block" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_form_block" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "comments" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_checkbox" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_country" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_email" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_message" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_number" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_select_options" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_select" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_state" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_textarea" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_emails" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "form_submissions_submission_data" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "form_submissions" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_form_block" CASCADE;
  DROP TABLE "_pages_v_blocks_form_block" CASCADE;
  DROP TABLE "comments" CASCADE;
  DROP TABLE "forms_blocks_checkbox" CASCADE;
  DROP TABLE "forms_blocks_country" CASCADE;
  DROP TABLE "forms_blocks_email" CASCADE;
  DROP TABLE "forms_blocks_message" CASCADE;
  DROP TABLE "forms_blocks_number" CASCADE;
  DROP TABLE "forms_blocks_select_options" CASCADE;
  DROP TABLE "forms_blocks_select" CASCADE;
  DROP TABLE "forms_blocks_state" CASCADE;
  DROP TABLE "forms_blocks_text" CASCADE;
  DROP TABLE "forms_blocks_textarea" CASCADE;
  DROP TABLE "forms_emails" CASCADE;
  DROP TABLE "forms" CASCADE;
  DROP TABLE "form_submissions_submission_data" CASCADE;
  DROP TABLE "form_submissions" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_comments_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_forms_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_form_submissions_fk";
  
  ALTER TABLE "pages_hero_links" ALTER COLUMN "link_block_type" SET DATA TYPE text;
  UPDATE "pages_hero_links" SET "link_block_type" = NULL WHERE "link_block_type" = 'formBlock';
  DROP TYPE "public"."enum_pages_hero_links_link_block_type";
  CREATE TYPE "public"."enum_pages_hero_links_link_block_type" AS ENUM('archive', 'cta', 'content', 'mediaBlock', 'vacanciesBlock', 'uspBlock', 'agendaBlock', 'imageTextBlock', 'activitiesToday', 'activitiesUpcoming', 'walkIn', 'activityCategories', 'yearAgenda', 'infoBand', 'venueNetwork');
  ALTER TABLE "pages_hero_links" ALTER COLUMN "link_block_type" SET DATA TYPE "public"."enum_pages_hero_links_link_block_type" USING "link_block_type"::"public"."enum_pages_hero_links_link_block_type";
  ALTER TABLE "pages_blocks_cta" ALTER COLUMN "link_block_type" SET DATA TYPE text;
  UPDATE "pages_blocks_cta" SET "link_block_type" = NULL WHERE "link_block_type" = 'formBlock';
  DROP TYPE "public"."enum_pages_blocks_cta_link_block_type";
  CREATE TYPE "public"."enum_pages_blocks_cta_link_block_type" AS ENUM('archive', 'cta', 'content', 'mediaBlock', 'vacanciesBlock', 'uspBlock', 'agendaBlock', 'imageTextBlock', 'activitiesToday', 'activitiesUpcoming', 'walkIn', 'activityCategories', 'yearAgenda', 'infoBand', 'venueNetwork');
  ALTER TABLE "pages_blocks_cta" ALTER COLUMN "link_block_type" SET DATA TYPE "public"."enum_pages_blocks_cta_link_block_type" USING "link_block_type"::"public"."enum_pages_blocks_cta_link_block_type";
  ALTER TABLE "pages_blocks_content_columns" ALTER COLUMN "link_block_type" SET DATA TYPE text;
  UPDATE "pages_blocks_content_columns" SET "link_block_type" = NULL WHERE "link_block_type" = 'formBlock';
  DROP TYPE "public"."enum_pages_blocks_content_columns_link_block_type";
  CREATE TYPE "public"."enum_pages_blocks_content_columns_link_block_type" AS ENUM('archive', 'cta', 'content', 'mediaBlock', 'vacanciesBlock', 'uspBlock', 'agendaBlock', 'imageTextBlock', 'activitiesToday', 'activitiesUpcoming', 'walkIn', 'activityCategories', 'yearAgenda', 'infoBand', 'venueNetwork');
  ALTER TABLE "pages_blocks_content_columns" ALTER COLUMN "link_block_type" SET DATA TYPE "public"."enum_pages_blocks_content_columns_link_block_type" USING "link_block_type"::"public"."enum_pages_blocks_content_columns_link_block_type";
  ALTER TABLE "pages_blocks_archive" ALTER COLUMN "link_block_type" SET DATA TYPE text;
  UPDATE "pages_blocks_archive" SET "link_block_type" = NULL WHERE "link_block_type" = 'formBlock';
  DROP TYPE "public"."enum_pages_blocks_archive_link_block_type";
  CREATE TYPE "public"."enum_pages_blocks_archive_link_block_type" AS ENUM('archive', 'cta', 'content', 'mediaBlock', 'vacanciesBlock', 'uspBlock', 'agendaBlock', 'imageTextBlock', 'activitiesToday', 'activitiesUpcoming', 'walkIn', 'activityCategories', 'yearAgenda', 'infoBand', 'venueNetwork');
  ALTER TABLE "pages_blocks_archive" ALTER COLUMN "link_block_type" SET DATA TYPE "public"."enum_pages_blocks_archive_link_block_type" USING "link_block_type"::"public"."enum_pages_blocks_archive_link_block_type";
  ALTER TABLE "pages_blocks_vacancies_block" ALTER COLUMN "view_all_link_block_type" SET DATA TYPE text;
  UPDATE "pages_blocks_vacancies_block" SET "view_all_link_block_type" = NULL WHERE "view_all_link_block_type" = 'formBlock';
  DROP TYPE "public"."enum_pages_blocks_vacancies_block_view_all_link_block_type";
  CREATE TYPE "public"."enum_pages_blocks_vacancies_block_view_all_link_block_type" AS ENUM('archive', 'cta', 'content', 'mediaBlock', 'vacanciesBlock', 'uspBlock', 'agendaBlock', 'imageTextBlock', 'activitiesToday', 'activitiesUpcoming', 'walkIn', 'activityCategories', 'yearAgenda', 'infoBand', 'venueNetwork');
  ALTER TABLE "pages_blocks_vacancies_block" ALTER COLUMN "view_all_link_block_type" SET DATA TYPE "public"."enum_pages_blocks_vacancies_block_view_all_link_block_type" USING "view_all_link_block_type"::"public"."enum_pages_blocks_vacancies_block_view_all_link_block_type";
  ALTER TABLE "_pages_v_version_hero_links" ALTER COLUMN "link_block_type" SET DATA TYPE text;
  UPDATE "_pages_v_version_hero_links" SET "link_block_type" = NULL WHERE "link_block_type" = 'formBlock';
  DROP TYPE "public"."enum__pages_v_version_hero_links_link_block_type";
  CREATE TYPE "public"."enum__pages_v_version_hero_links_link_block_type" AS ENUM('archive', 'cta', 'content', 'mediaBlock', 'vacanciesBlock', 'uspBlock', 'agendaBlock', 'imageTextBlock', 'activitiesToday', 'activitiesUpcoming', 'walkIn', 'activityCategories', 'yearAgenda', 'infoBand', 'venueNetwork');
  ALTER TABLE "_pages_v_version_hero_links" ALTER COLUMN "link_block_type" SET DATA TYPE "public"."enum__pages_v_version_hero_links_link_block_type" USING "link_block_type"::"public"."enum__pages_v_version_hero_links_link_block_type";
  ALTER TABLE "_pages_v_blocks_cta" ALTER COLUMN "link_block_type" SET DATA TYPE text;
  UPDATE "_pages_v_blocks_cta" SET "link_block_type" = NULL WHERE "link_block_type" = 'formBlock';
  DROP TYPE "public"."enum__pages_v_blocks_cta_link_block_type";
  CREATE TYPE "public"."enum__pages_v_blocks_cta_link_block_type" AS ENUM('archive', 'cta', 'content', 'mediaBlock', 'vacanciesBlock', 'uspBlock', 'agendaBlock', 'imageTextBlock', 'activitiesToday', 'activitiesUpcoming', 'walkIn', 'activityCategories', 'yearAgenda', 'infoBand', 'venueNetwork');
  ALTER TABLE "_pages_v_blocks_cta" ALTER COLUMN "link_block_type" SET DATA TYPE "public"."enum__pages_v_blocks_cta_link_block_type" USING "link_block_type"::"public"."enum__pages_v_blocks_cta_link_block_type";
  ALTER TABLE "_pages_v_blocks_content_columns" ALTER COLUMN "link_block_type" SET DATA TYPE text;
  UPDATE "_pages_v_blocks_content_columns" SET "link_block_type" = NULL WHERE "link_block_type" = 'formBlock';
  DROP TYPE "public"."enum__pages_v_blocks_content_columns_link_block_type";
  CREATE TYPE "public"."enum__pages_v_blocks_content_columns_link_block_type" AS ENUM('archive', 'cta', 'content', 'mediaBlock', 'vacanciesBlock', 'uspBlock', 'agendaBlock', 'imageTextBlock', 'activitiesToday', 'activitiesUpcoming', 'walkIn', 'activityCategories', 'yearAgenda', 'infoBand', 'venueNetwork');
  ALTER TABLE "_pages_v_blocks_content_columns" ALTER COLUMN "link_block_type" SET DATA TYPE "public"."enum__pages_v_blocks_content_columns_link_block_type" USING "link_block_type"::"public"."enum__pages_v_blocks_content_columns_link_block_type";
  ALTER TABLE "_pages_v_blocks_archive" ALTER COLUMN "link_block_type" SET DATA TYPE text;
  UPDATE "_pages_v_blocks_archive" SET "link_block_type" = NULL WHERE "link_block_type" = 'formBlock';
  DROP TYPE "public"."enum__pages_v_blocks_archive_link_block_type";
  CREATE TYPE "public"."enum__pages_v_blocks_archive_link_block_type" AS ENUM('archive', 'cta', 'content', 'mediaBlock', 'vacanciesBlock', 'uspBlock', 'agendaBlock', 'imageTextBlock', 'activitiesToday', 'activitiesUpcoming', 'walkIn', 'activityCategories', 'yearAgenda', 'infoBand', 'venueNetwork');
  ALTER TABLE "_pages_v_blocks_archive" ALTER COLUMN "link_block_type" SET DATA TYPE "public"."enum__pages_v_blocks_archive_link_block_type" USING "link_block_type"::"public"."enum__pages_v_blocks_archive_link_block_type";
  ALTER TABLE "_pages_v_blocks_vacancies_block" ALTER COLUMN "view_all_link_block_type" SET DATA TYPE text;
  UPDATE "_pages_v_blocks_vacancies_block" SET "view_all_link_block_type" = NULL WHERE "view_all_link_block_type" = 'formBlock';
  DROP TYPE "public"."enum__pages_v_blocks_vacancies_block_view_all_link_block_type";
  CREATE TYPE "public"."enum__pages_v_blocks_vacancies_block_view_all_link_block_type" AS ENUM('archive', 'cta', 'content', 'mediaBlock', 'vacanciesBlock', 'uspBlock', 'agendaBlock', 'imageTextBlock', 'activitiesToday', 'activitiesUpcoming', 'walkIn', 'activityCategories', 'yearAgenda', 'infoBand', 'venueNetwork');
  ALTER TABLE "_pages_v_blocks_vacancies_block" ALTER COLUMN "view_all_link_block_type" SET DATA TYPE "public"."enum__pages_v_blocks_vacancies_block_view_all_link_block_type" USING "view_all_link_block_type"::"public"."enum__pages_v_blocks_vacancies_block_view_all_link_block_type";
  ALTER TABLE "header_nav_items" ALTER COLUMN "link_block_type" SET DATA TYPE text;
  UPDATE "header_nav_items" SET "link_block_type" = NULL WHERE "link_block_type" = 'formBlock';
  DROP TYPE "public"."enum_header_nav_items_link_block_type";
  CREATE TYPE "public"."enum_header_nav_items_link_block_type" AS ENUM('archive', 'cta', 'content', 'mediaBlock', 'vacanciesBlock', 'uspBlock', 'agendaBlock', 'imageTextBlock', 'activitiesToday', 'activitiesUpcoming', 'walkIn', 'activityCategories', 'yearAgenda', 'infoBand', 'venueNetwork');
  ALTER TABLE "header_nav_items" ALTER COLUMN "link_block_type" SET DATA TYPE "public"."enum_header_nav_items_link_block_type" USING "link_block_type"::"public"."enum_header_nav_items_link_block_type";
  ALTER TABLE "footer_menu_items" ALTER COLUMN "link_block_type" SET DATA TYPE text;
  UPDATE "footer_menu_items" SET "link_block_type" = NULL WHERE "link_block_type" = 'formBlock';
  DROP TYPE "public"."enum_footer_menu_items_link_block_type";
  CREATE TYPE "public"."enum_footer_menu_items_link_block_type" AS ENUM('archive', 'cta', 'content', 'mediaBlock', 'vacanciesBlock', 'uspBlock', 'agendaBlock', 'imageTextBlock', 'activitiesToday', 'activitiesUpcoming', 'walkIn', 'activityCategories', 'yearAgenda', 'infoBand', 'venueNetwork');
  ALTER TABLE "footer_menu_items" ALTER COLUMN "link_block_type" SET DATA TYPE "public"."enum_footer_menu_items_link_block_type" USING "link_block_type"::"public"."enum_footer_menu_items_link_block_type";
  ALTER TABLE "footer_social_items" ALTER COLUMN "link_block_type" SET DATA TYPE text;
  UPDATE "footer_social_items" SET "link_block_type" = NULL WHERE "link_block_type" = 'formBlock';
  DROP TYPE "public"."enum_footer_social_items_link_block_type";
  CREATE TYPE "public"."enum_footer_social_items_link_block_type" AS ENUM('archive', 'cta', 'content', 'mediaBlock', 'vacanciesBlock', 'uspBlock', 'agendaBlock', 'imageTextBlock', 'activitiesToday', 'activitiesUpcoming', 'walkIn', 'activityCategories', 'yearAgenda', 'infoBand', 'venueNetwork');
  ALTER TABLE "footer_social_items" ALTER COLUMN "link_block_type" SET DATA TYPE "public"."enum_footer_social_items_link_block_type" USING "link_block_type"::"public"."enum_footer_social_items_link_block_type";
  ALTER TABLE "footer_legal_items" ALTER COLUMN "link_block_type" SET DATA TYPE text;
  UPDATE "footer_legal_items" SET "link_block_type" = NULL WHERE "link_block_type" = 'formBlock';
  DROP TYPE "public"."enum_footer_legal_items_link_block_type";
  CREATE TYPE "public"."enum_footer_legal_items_link_block_type" AS ENUM('archive', 'cta', 'content', 'mediaBlock', 'vacanciesBlock', 'uspBlock', 'agendaBlock', 'imageTextBlock', 'activitiesToday', 'activitiesUpcoming', 'walkIn', 'activityCategories', 'yearAgenda', 'infoBand', 'venueNetwork');
  ALTER TABLE "footer_legal_items" ALTER COLUMN "link_block_type" SET DATA TYPE "public"."enum_footer_legal_items_link_block_type" USING "link_block_type"::"public"."enum_footer_legal_items_link_block_type";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_comments_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_forms_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_form_submissions_id_idx";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "comments_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "comments_update";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "comments_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "forms_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "form_submissions_id";
  DROP TYPE "public"."enum_forms_confirmation_type";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_forms_confirmation_type" AS ENUM('message', 'redirect');
  ALTER TYPE "public"."enum_pages_hero_links_link_block_type" ADD VALUE 'formBlock' BEFORE 'mediaBlock';
  ALTER TYPE "public"."enum_pages_blocks_cta_link_block_type" ADD VALUE 'formBlock' BEFORE 'mediaBlock';
  ALTER TYPE "public"."enum_pages_blocks_content_columns_link_block_type" ADD VALUE 'formBlock' BEFORE 'mediaBlock';
  ALTER TYPE "public"."enum_pages_blocks_archive_link_block_type" ADD VALUE 'formBlock' BEFORE 'mediaBlock';
  ALTER TYPE "public"."enum_pages_blocks_vacancies_block_view_all_link_block_type" ADD VALUE 'formBlock' BEFORE 'mediaBlock';
  ALTER TYPE "public"."enum__pages_v_version_hero_links_link_block_type" ADD VALUE 'formBlock' BEFORE 'mediaBlock';
  ALTER TYPE "public"."enum__pages_v_blocks_cta_link_block_type" ADD VALUE 'formBlock' BEFORE 'mediaBlock';
  ALTER TYPE "public"."enum__pages_v_blocks_content_columns_link_block_type" ADD VALUE 'formBlock' BEFORE 'mediaBlock';
  ALTER TYPE "public"."enum__pages_v_blocks_archive_link_block_type" ADD VALUE 'formBlock' BEFORE 'mediaBlock';
  ALTER TYPE "public"."enum__pages_v_blocks_vacancies_block_view_all_link_block_type" ADD VALUE 'formBlock' BEFORE 'mediaBlock';
  ALTER TYPE "public"."enum_header_nav_items_link_block_type" ADD VALUE 'formBlock' BEFORE 'mediaBlock';
  ALTER TYPE "public"."enum_footer_menu_items_link_block_type" ADD VALUE 'formBlock' BEFORE 'mediaBlock';
  ALTER TYPE "public"."enum_footer_social_items_link_block_type" ADD VALUE 'formBlock' BEFORE 'mediaBlock';
  ALTER TYPE "public"."enum_footer_legal_items_link_block_type" ADD VALUE 'formBlock' BEFORE 'mediaBlock';
  CREATE TABLE "pages_blocks_form_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"form_id" integer,
  	"enable_intro" boolean,
  	"intro_content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_form_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"form_id" integer,
  	"enable_intro" boolean,
  	"intro_content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "comments" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"content" varchar NOT NULL,
  	"author_name" varchar NOT NULL,
  	"author_email" varchar NOT NULL,
  	"post_id" integer NOT NULL,
  	"is_approved" boolean DEFAULT false,
  	"published_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "forms_blocks_checkbox" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"label" varchar,
  	"width" numeric,
  	"required" boolean,
  	"default_value" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_country" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"label" varchar,
  	"width" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_email" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"label" varchar,
  	"width" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_message" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"message" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_number" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"label" varchar,
  	"width" numeric,
  	"default_value" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_select_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "forms_blocks_select" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"label" varchar,
  	"width" numeric,
  	"default_value" varchar,
  	"placeholder" varchar,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_state" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"label" varchar,
  	"width" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"label" varchar,
  	"width" numeric,
  	"default_value" varchar,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_textarea" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"label" varchar,
  	"width" numeric,
  	"default_value" varchar,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_emails" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email_to" varchar,
  	"cc" varchar,
  	"bcc" varchar,
  	"reply_to" varchar,
  	"email_from" varchar,
  	"subject" varchar DEFAULT 'You''ve received a new message.' NOT NULL,
  	"message" jsonb
  );
  
  CREATE TABLE "forms" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"tenant_id" integer,
  	"title" varchar NOT NULL,
  	"submit_button_label" varchar,
  	"confirmation_type" "enum_forms_confirmation_type" DEFAULT 'message',
  	"confirmation_message" jsonb,
  	"redirect_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "form_submissions_submission_data" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"field" varchar NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "form_submissions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"tenant_id" integer,
  	"form_id" integer NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "comments_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "comments_update" boolean DEFAULT false;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "comments_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "forms_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "form_submissions_id" integer;
  ALTER TABLE "pages_blocks_form_block" ADD CONSTRAINT "pages_blocks_form_block_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_form_block" ADD CONSTRAINT "pages_blocks_form_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_form_block" ADD CONSTRAINT "_pages_v_blocks_form_block_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_form_block" ADD CONSTRAINT "_pages_v_blocks_form_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "comments" ADD CONSTRAINT "comments_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "forms_blocks_checkbox" ADD CONSTRAINT "forms_blocks_checkbox_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_country" ADD CONSTRAINT "forms_blocks_country_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_email" ADD CONSTRAINT "forms_blocks_email_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_message" ADD CONSTRAINT "forms_blocks_message_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_number" ADD CONSTRAINT "forms_blocks_number_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_select_options" ADD CONSTRAINT "forms_blocks_select_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_select"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_select" ADD CONSTRAINT "forms_blocks_select_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_state" ADD CONSTRAINT "forms_blocks_state_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_text" ADD CONSTRAINT "forms_blocks_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_textarea" ADD CONSTRAINT "forms_blocks_textarea_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_emails" ADD CONSTRAINT "forms_emails_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms" ADD CONSTRAINT "forms_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "form_submissions_submission_data" ADD CONSTRAINT "form_submissions_submission_data_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_form_block_order_idx" ON "pages_blocks_form_block" USING btree ("_order");
  CREATE INDEX "pages_blocks_form_block_parent_id_idx" ON "pages_blocks_form_block" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_form_block_path_idx" ON "pages_blocks_form_block" USING btree ("_path");
  CREATE INDEX "pages_blocks_form_block_form_idx" ON "pages_blocks_form_block" USING btree ("form_id");
  CREATE INDEX "_pages_v_blocks_form_block_order_idx" ON "_pages_v_blocks_form_block" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_form_block_parent_id_idx" ON "_pages_v_blocks_form_block" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_form_block_path_idx" ON "_pages_v_blocks_form_block" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_form_block_form_idx" ON "_pages_v_blocks_form_block" USING btree ("form_id");
  CREATE INDEX "comments_post_idx" ON "comments" USING btree ("post_id");
  CREATE INDEX "comments_updated_at_idx" ON "comments" USING btree ("updated_at");
  CREATE INDEX "comments_created_at_idx" ON "comments" USING btree ("created_at");
  CREATE INDEX "forms_blocks_checkbox_order_idx" ON "forms_blocks_checkbox" USING btree ("_order");
  CREATE INDEX "forms_blocks_checkbox_parent_id_idx" ON "forms_blocks_checkbox" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_checkbox_path_idx" ON "forms_blocks_checkbox" USING btree ("_path");
  CREATE INDEX "forms_blocks_country_order_idx" ON "forms_blocks_country" USING btree ("_order");
  CREATE INDEX "forms_blocks_country_parent_id_idx" ON "forms_blocks_country" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_country_path_idx" ON "forms_blocks_country" USING btree ("_path");
  CREATE INDEX "forms_blocks_email_order_idx" ON "forms_blocks_email" USING btree ("_order");
  CREATE INDEX "forms_blocks_email_parent_id_idx" ON "forms_blocks_email" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_email_path_idx" ON "forms_blocks_email" USING btree ("_path");
  CREATE INDEX "forms_blocks_message_order_idx" ON "forms_blocks_message" USING btree ("_order");
  CREATE INDEX "forms_blocks_message_parent_id_idx" ON "forms_blocks_message" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_message_path_idx" ON "forms_blocks_message" USING btree ("_path");
  CREATE INDEX "forms_blocks_number_order_idx" ON "forms_blocks_number" USING btree ("_order");
  CREATE INDEX "forms_blocks_number_parent_id_idx" ON "forms_blocks_number" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_number_path_idx" ON "forms_blocks_number" USING btree ("_path");
  CREATE INDEX "forms_blocks_select_options_order_idx" ON "forms_blocks_select_options" USING btree ("_order");
  CREATE INDEX "forms_blocks_select_options_parent_id_idx" ON "forms_blocks_select_options" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_select_order_idx" ON "forms_blocks_select" USING btree ("_order");
  CREATE INDEX "forms_blocks_select_parent_id_idx" ON "forms_blocks_select" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_select_path_idx" ON "forms_blocks_select" USING btree ("_path");
  CREATE INDEX "forms_blocks_state_order_idx" ON "forms_blocks_state" USING btree ("_order");
  CREATE INDEX "forms_blocks_state_parent_id_idx" ON "forms_blocks_state" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_state_path_idx" ON "forms_blocks_state" USING btree ("_path");
  CREATE INDEX "forms_blocks_text_order_idx" ON "forms_blocks_text" USING btree ("_order");
  CREATE INDEX "forms_blocks_text_parent_id_idx" ON "forms_blocks_text" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_text_path_idx" ON "forms_blocks_text" USING btree ("_path");
  CREATE INDEX "forms_blocks_textarea_order_idx" ON "forms_blocks_textarea" USING btree ("_order");
  CREATE INDEX "forms_blocks_textarea_parent_id_idx" ON "forms_blocks_textarea" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_textarea_path_idx" ON "forms_blocks_textarea" USING btree ("_path");
  CREATE INDEX "forms_emails_order_idx" ON "forms_emails" USING btree ("_order");
  CREATE INDEX "forms_emails_parent_id_idx" ON "forms_emails" USING btree ("_parent_id");
  CREATE INDEX "forms_tenant_idx" ON "forms" USING btree ("tenant_id");
  CREATE INDEX "forms_updated_at_idx" ON "forms" USING btree ("updated_at");
  CREATE INDEX "forms_created_at_idx" ON "forms" USING btree ("created_at");
  CREATE INDEX "form_submissions_submission_data_order_idx" ON "form_submissions_submission_data" USING btree ("_order");
  CREATE INDEX "form_submissions_submission_data_parent_id_idx" ON "form_submissions_submission_data" USING btree ("_parent_id");
  CREATE INDEX "form_submissions_tenant_idx" ON "form_submissions" USING btree ("tenant_id");
  CREATE INDEX "form_submissions_form_idx" ON "form_submissions" USING btree ("form_id");
  CREATE INDEX "form_submissions_updated_at_idx" ON "form_submissions" USING btree ("updated_at");
  CREATE INDEX "form_submissions_created_at_idx" ON "form_submissions" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_comments_fk" FOREIGN KEY ("comments_id") REFERENCES "public"."comments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_forms_fk" FOREIGN KEY ("forms_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_form_submissions_fk" FOREIGN KEY ("form_submissions_id") REFERENCES "public"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_comments_id_idx" ON "payload_locked_documents_rels" USING btree ("comments_id");
  CREATE INDEX "payload_locked_documents_rels_forms_id_idx" ON "payload_locked_documents_rels" USING btree ("forms_id");
  CREATE INDEX "payload_locked_documents_rels_form_submissions_id_idx" ON "payload_locked_documents_rels" USING btree ("form_submissions_id");`)
}

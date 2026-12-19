import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_activities_upcoming_period" AS ENUM('week', 'twoWeeks', 'month');
  CREATE TYPE "public"."enum_pages_blocks_activities_upcoming_category" AS ENUM('sport', 'meet', 'culture', 'learn');
  CREATE TYPE "public"."enum_pages_blocks_year_agenda_source" AS ENUM('featured', 'all');
  CREATE TYPE "public"."enum__pages_v_blocks_activities_upcoming_period" AS ENUM('week', 'twoWeeks', 'month');
  CREATE TYPE "public"."enum__pages_v_blocks_activities_upcoming_category" AS ENUM('sport', 'meet', 'culture', 'learn');
  CREATE TYPE "public"."enum__pages_v_blocks_year_agenda_source" AS ENUM('featured', 'all');
  CREATE TYPE "public"."enum_activities_labels" AS ENUM('dementiaFriendly', 'kids', 'families', 'seniors', 'carersFree');
  CREATE TYPE "public"."enum_activities_category" AS ENUM('sport', 'meet', 'culture', 'learn');
  CREATE TYPE "public"."enum_activities_schedule_type" AS ENUM('once', 'recurring', 'month', 'ongoing');
  CREATE TYPE "public"."enum_activities_frequency" AS ENUM('weekly', 'biweekly', 'monthly');
  CREATE TYPE "public"."enum_activities_weekday" AS ENUM('1', '2', '3', '4', '5', '6', '0');
  CREATE TYPE "public"."enum_activities_week_of_month" AS ENUM('1', '2', '3', '4', 'last');
  CREATE TYPE "public"."enum_activities_month" AS ENUM('1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12');
  CREATE TYPE "public"."enum_activities_admission" AS ENUM('walkIn', 'free', 'register', 'tickets', 'club');
  CREATE TYPE "public"."enum_activities_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__activities_v_version_labels" AS ENUM('dementiaFriendly', 'kids', 'families', 'seniors', 'carersFree');
  CREATE TYPE "public"."enum__activities_v_version_category" AS ENUM('sport', 'meet', 'culture', 'learn');
  CREATE TYPE "public"."enum__activities_v_version_schedule_type" AS ENUM('once', 'recurring', 'month', 'ongoing');
  CREATE TYPE "public"."enum__activities_v_version_frequency" AS ENUM('weekly', 'biweekly', 'monthly');
  CREATE TYPE "public"."enum__activities_v_version_weekday" AS ENUM('1', '2', '3', '4', '5', '6', '0');
  CREATE TYPE "public"."enum__activities_v_version_week_of_month" AS ENUM('1', '2', '3', '4', 'last');
  CREATE TYPE "public"."enum__activities_v_version_month" AS ENUM('1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12');
  CREATE TYPE "public"."enum__activities_v_version_admission" AS ENUM('walkIn', 'free', 'register', 'tickets', 'club');
  CREATE TYPE "public"."enum__activities_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_tenants_opening_hours_day" AS ENUM('1', '2', '3', '4', '5', '6', '0');
  CREATE TABLE "pages_blocks_activities_today" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'In het dorpshuis',
  	"empty_text" varchar DEFAULT 'Vandaag geen activiteiten, maar je bent welkom voor een kop koffie.',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_activities_upcoming" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Deze week',
  	"heading" varchar DEFAULT 'Volop te beleven',
  	"period" "enum_pages_blocks_activities_upcoming_period" DEFAULT 'week',
  	"limit" numeric DEFAULT 8,
  	"category" "enum_pages_blocks_activities_upcoming_category",
  	"one_per_activity" boolean DEFAULT true,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_walk_in_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" varchar,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_walk_in" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Gewoon binnenlopen',
  	"heading" varchar DEFAULT 'Geen plannen? Ook welkom.',
  	"text" varchar DEFAULT 'Je hoeft nergens voor te komen. Schuif aan voor een kop koffie, lees de krant of doe een potje kaarten. Er zit altijd wel iemand.',
  	"show_opening_hours" boolean DEFAULT true,
  	"show_address" boolean DEFAULT true,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_activity_categories" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Het hele jaar door',
  	"heading" varchar DEFAULT 'Elke week iets te doen',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_year_agenda" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Op de agenda',
  	"heading" varchar,
  	"text" varchar DEFAULT 'Elke maand iets bijzonders. Zet ze alvast in je agenda.',
  	"year" numeric,
  	"source" "enum_pages_blocks_year_agenda_source" DEFAULT 'featured',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_info_band_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"items" varchar
  );
  
  CREATE TABLE "pages_blocks_info_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Wist je dat…',
  	"heading" varchar,
  	"text" varchar,
  	"table_heading_left" varchar DEFAULT 'Frequentie',
  	"table_heading_right" varchar DEFAULT 'Activiteit',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_venue_network" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Ook te beleven in de andere dorpshuizen',
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_activities_today" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'In het dorpshuis',
  	"empty_text" varchar DEFAULT 'Vandaag geen activiteiten, maar je bent welkom voor een kop koffie.',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_activities_upcoming" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Deze week',
  	"heading" varchar DEFAULT 'Volop te beleven',
  	"period" "enum__pages_v_blocks_activities_upcoming_period" DEFAULT 'week',
  	"limit" numeric DEFAULT 8,
  	"category" "enum__pages_v_blocks_activities_upcoming_category",
  	"one_per_activity" boolean DEFAULT true,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_walk_in_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" varchar,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_walk_in" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Gewoon binnenlopen',
  	"heading" varchar DEFAULT 'Geen plannen? Ook welkom.',
  	"text" varchar DEFAULT 'Je hoeft nergens voor te komen. Schuif aan voor een kop koffie, lees de krant of doe een potje kaarten. Er zit altijd wel iemand.',
  	"show_opening_hours" boolean DEFAULT true,
  	"show_address" boolean DEFAULT true,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_activity_categories" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Het hele jaar door',
  	"heading" varchar DEFAULT 'Elke week iets te doen',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_year_agenda" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Op de agenda',
  	"heading" varchar,
  	"text" varchar DEFAULT 'Elke maand iets bijzonders. Zet ze alvast in je agenda.',
  	"year" numeric,
  	"source" "enum__pages_v_blocks_year_agenda_source" DEFAULT 'featured',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_info_band_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"items" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_info_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Wist je dat…',
  	"heading" varchar,
  	"text" varchar,
  	"table_heading_left" varchar DEFAULT 'Frequentie',
  	"table_heading_right" varchar DEFAULT 'Activiteit',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_venue_network" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Ook te beleven in de andere dorpshuizen',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "activities_labels" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_activities_labels",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "activities" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"tenant_id" integer,
  	"title" varchar,
  	"category" "enum_activities_category",
  	"image_id" integer,
  	"summary" varchar,
  	"description" jsonb,
  	"schedule_type" "enum_activities_schedule_type" DEFAULT 'once',
  	"starts_at" timestamp(3) with time zone,
  	"ends_at" timestamp(3) with time zone,
  	"frequency" "enum_activities_frequency" DEFAULT 'weekly',
  	"weekday" "enum_activities_weekday",
  	"week_of_month" "enum_activities_week_of_month" DEFAULT '1',
  	"start_time" varchar,
  	"end_time" varchar,
  	"valid_from" timestamp(3) with time zone,
  	"valid_until" timestamp(3) with time zone,
  	"month" "enum_activities_month",
  	"year" numeric,
  	"schedule_note" varchar,
  	"room" varchar,
  	"organizer" varchar,
  	"admission" "enum_activities_admission" DEFAULT 'walkIn',
  	"price" numeric,
  	"ticket_url" varchar,
  	"external_url" varchar,
  	"featured" boolean DEFAULT false,
  	"published_at" timestamp(3) with time zone,
  	"slug" varchar,
  	"slug_lock" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_activities_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_activities_v_version_labels" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__activities_v_version_labels",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_activities_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_tenant_id" integer,
  	"version_title" varchar,
  	"version_category" "enum__activities_v_version_category",
  	"version_image_id" integer,
  	"version_summary" varchar,
  	"version_description" jsonb,
  	"version_schedule_type" "enum__activities_v_version_schedule_type" DEFAULT 'once',
  	"version_starts_at" timestamp(3) with time zone,
  	"version_ends_at" timestamp(3) with time zone,
  	"version_frequency" "enum__activities_v_version_frequency" DEFAULT 'weekly',
  	"version_weekday" "enum__activities_v_version_weekday",
  	"version_week_of_month" "enum__activities_v_version_week_of_month" DEFAULT '1',
  	"version_start_time" varchar,
  	"version_end_time" varchar,
  	"version_valid_from" timestamp(3) with time zone,
  	"version_valid_until" timestamp(3) with time zone,
  	"version_month" "enum__activities_v_version_month",
  	"version_year" numeric,
  	"version_schedule_note" varchar,
  	"version_room" varchar,
  	"version_organizer" varchar,
  	"version_admission" "enum__activities_v_version_admission" DEFAULT 'walkIn',
  	"version_price" numeric,
  	"version_ticket_url" varchar,
  	"version_external_url" varchar,
  	"version_featured" boolean DEFAULT false,
  	"version_published_at" timestamp(3) with time zone,
  	"version_slug" varchar,
  	"version_slug_lock" boolean DEFAULT true,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__activities_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "tenants_opening_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"day" "enum_tenants_opening_hours_day" NOT NULL,
  	"opens" varchar,
  	"closes" varchar,
  	"note" varchar
  );
  
  ALTER TABLE "pages_hero_images" ADD COLUMN "label" varchar;
  ALTER TABLE "pages_hero_images" ADD COLUMN "label_link" varchar;
  ALTER TABLE "pages" ADD COLUMN "hero_show_open_status" boolean DEFAULT false;
  ALTER TABLE "pages" ADD COLUMN "hero_open_status_text" varchar DEFAULT 'de koffie staat klaar';
  ALTER TABLE "_pages_v_version_hero_images" ADD COLUMN "label" varchar;
  ALTER TABLE "_pages_v_version_hero_images" ADD COLUMN "label_link" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_show_open_status" boolean DEFAULT false;
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_open_status_text" varchar DEFAULT 'de koffie staat klaar';
  ALTER TABLE "tenants" ADD COLUMN "show_in_venue_network" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "activities_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "activities_create" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "activities_update" boolean DEFAULT false;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "activities_id" integer;
  ALTER TABLE "pages_blocks_activities_today" ADD CONSTRAINT "pages_blocks_activities_today_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_activities_upcoming" ADD CONSTRAINT "pages_blocks_activities_upcoming_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_walk_in_items" ADD CONSTRAINT "pages_blocks_walk_in_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_walk_in"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_walk_in" ADD CONSTRAINT "pages_blocks_walk_in_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_activity_categories" ADD CONSTRAINT "pages_blocks_activity_categories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_year_agenda" ADD CONSTRAINT "pages_blocks_year_agenda_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_info_band_rows" ADD CONSTRAINT "pages_blocks_info_band_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_info_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_info_band" ADD CONSTRAINT "pages_blocks_info_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_venue_network" ADD CONSTRAINT "pages_blocks_venue_network_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_activities_today" ADD CONSTRAINT "_pages_v_blocks_activities_today_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_activities_upcoming" ADD CONSTRAINT "_pages_v_blocks_activities_upcoming_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_walk_in_items" ADD CONSTRAINT "_pages_v_blocks_walk_in_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_walk_in"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_walk_in" ADD CONSTRAINT "_pages_v_blocks_walk_in_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_activity_categories" ADD CONSTRAINT "_pages_v_blocks_activity_categories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_year_agenda" ADD CONSTRAINT "_pages_v_blocks_year_agenda_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_info_band_rows" ADD CONSTRAINT "_pages_v_blocks_info_band_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_info_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_info_band" ADD CONSTRAINT "_pages_v_blocks_info_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_venue_network" ADD CONSTRAINT "_pages_v_blocks_venue_network_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activities_labels" ADD CONSTRAINT "activities_labels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activities" ADD CONSTRAINT "activities_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "activities" ADD CONSTRAINT "activities_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_activities_v_version_labels" ADD CONSTRAINT "_activities_v_version_labels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_activities_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_activities_v" ADD CONSTRAINT "_activities_v_parent_id_activities_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."activities"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_activities_v" ADD CONSTRAINT "_activities_v_version_tenant_id_tenants_id_fk" FOREIGN KEY ("version_tenant_id") REFERENCES "public"."tenants"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_activities_v" ADD CONSTRAINT "_activities_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tenants_opening_hours" ADD CONSTRAINT "tenants_opening_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_activities_today_order_idx" ON "pages_blocks_activities_today" USING btree ("_order");
  CREATE INDEX "pages_blocks_activities_today_parent_id_idx" ON "pages_blocks_activities_today" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_activities_today_path_idx" ON "pages_blocks_activities_today" USING btree ("_path");
  CREATE INDEX "pages_blocks_activities_upcoming_order_idx" ON "pages_blocks_activities_upcoming" USING btree ("_order");
  CREATE INDEX "pages_blocks_activities_upcoming_parent_id_idx" ON "pages_blocks_activities_upcoming" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_activities_upcoming_path_idx" ON "pages_blocks_activities_upcoming" USING btree ("_path");
  CREATE INDEX "pages_blocks_walk_in_items_order_idx" ON "pages_blocks_walk_in_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_walk_in_items_parent_id_idx" ON "pages_blocks_walk_in_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_walk_in_order_idx" ON "pages_blocks_walk_in" USING btree ("_order");
  CREATE INDEX "pages_blocks_walk_in_parent_id_idx" ON "pages_blocks_walk_in" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_walk_in_path_idx" ON "pages_blocks_walk_in" USING btree ("_path");
  CREATE INDEX "pages_blocks_activity_categories_order_idx" ON "pages_blocks_activity_categories" USING btree ("_order");
  CREATE INDEX "pages_blocks_activity_categories_parent_id_idx" ON "pages_blocks_activity_categories" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_activity_categories_path_idx" ON "pages_blocks_activity_categories" USING btree ("_path");
  CREATE INDEX "pages_blocks_year_agenda_order_idx" ON "pages_blocks_year_agenda" USING btree ("_order");
  CREATE INDEX "pages_blocks_year_agenda_parent_id_idx" ON "pages_blocks_year_agenda" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_year_agenda_path_idx" ON "pages_blocks_year_agenda" USING btree ("_path");
  CREATE INDEX "pages_blocks_info_band_rows_order_idx" ON "pages_blocks_info_band_rows" USING btree ("_order");
  CREATE INDEX "pages_blocks_info_band_rows_parent_id_idx" ON "pages_blocks_info_band_rows" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_info_band_order_idx" ON "pages_blocks_info_band" USING btree ("_order");
  CREATE INDEX "pages_blocks_info_band_parent_id_idx" ON "pages_blocks_info_band" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_info_band_path_idx" ON "pages_blocks_info_band" USING btree ("_path");
  CREATE INDEX "pages_blocks_venue_network_order_idx" ON "pages_blocks_venue_network" USING btree ("_order");
  CREATE INDEX "pages_blocks_venue_network_parent_id_idx" ON "pages_blocks_venue_network" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_venue_network_path_idx" ON "pages_blocks_venue_network" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_activities_today_order_idx" ON "_pages_v_blocks_activities_today" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_activities_today_parent_id_idx" ON "_pages_v_blocks_activities_today" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_activities_today_path_idx" ON "_pages_v_blocks_activities_today" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_activities_upcoming_order_idx" ON "_pages_v_blocks_activities_upcoming" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_activities_upcoming_parent_id_idx" ON "_pages_v_blocks_activities_upcoming" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_activities_upcoming_path_idx" ON "_pages_v_blocks_activities_upcoming" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_walk_in_items_order_idx" ON "_pages_v_blocks_walk_in_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_walk_in_items_parent_id_idx" ON "_pages_v_blocks_walk_in_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_walk_in_order_idx" ON "_pages_v_blocks_walk_in" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_walk_in_parent_id_idx" ON "_pages_v_blocks_walk_in" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_walk_in_path_idx" ON "_pages_v_blocks_walk_in" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_activity_categories_order_idx" ON "_pages_v_blocks_activity_categories" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_activity_categories_parent_id_idx" ON "_pages_v_blocks_activity_categories" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_activity_categories_path_idx" ON "_pages_v_blocks_activity_categories" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_year_agenda_order_idx" ON "_pages_v_blocks_year_agenda" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_year_agenda_parent_id_idx" ON "_pages_v_blocks_year_agenda" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_year_agenda_path_idx" ON "_pages_v_blocks_year_agenda" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_info_band_rows_order_idx" ON "_pages_v_blocks_info_band_rows" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_info_band_rows_parent_id_idx" ON "_pages_v_blocks_info_band_rows" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_info_band_order_idx" ON "_pages_v_blocks_info_band" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_info_band_parent_id_idx" ON "_pages_v_blocks_info_band" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_info_band_path_idx" ON "_pages_v_blocks_info_band" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_venue_network_order_idx" ON "_pages_v_blocks_venue_network" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_venue_network_parent_id_idx" ON "_pages_v_blocks_venue_network" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_venue_network_path_idx" ON "_pages_v_blocks_venue_network" USING btree ("_path");
  CREATE INDEX "activities_labels_order_idx" ON "activities_labels" USING btree ("order");
  CREATE INDEX "activities_labels_parent_idx" ON "activities_labels" USING btree ("parent_id");
  CREATE INDEX "activities_tenant_idx" ON "activities" USING btree ("tenant_id");
  CREATE INDEX "activities_image_idx" ON "activities" USING btree ("image_id");
  CREATE INDEX "activities_slug_idx" ON "activities" USING btree ("slug");
  CREATE INDEX "activities_updated_at_idx" ON "activities" USING btree ("updated_at");
  CREATE INDEX "activities_created_at_idx" ON "activities" USING btree ("created_at");
  CREATE INDEX "activities__status_idx" ON "activities" USING btree ("_status");
  CREATE INDEX "_activities_v_version_labels_order_idx" ON "_activities_v_version_labels" USING btree ("order");
  CREATE INDEX "_activities_v_version_labels_parent_idx" ON "_activities_v_version_labels" USING btree ("parent_id");
  CREATE INDEX "_activities_v_parent_idx" ON "_activities_v" USING btree ("parent_id");
  CREATE INDEX "_activities_v_version_version_tenant_idx" ON "_activities_v" USING btree ("version_tenant_id");
  CREATE INDEX "_activities_v_version_version_image_idx" ON "_activities_v" USING btree ("version_image_id");
  CREATE INDEX "_activities_v_version_version_slug_idx" ON "_activities_v" USING btree ("version_slug");
  CREATE INDEX "_activities_v_version_version_updated_at_idx" ON "_activities_v" USING btree ("version_updated_at");
  CREATE INDEX "_activities_v_version_version_created_at_idx" ON "_activities_v" USING btree ("version_created_at");
  CREATE INDEX "_activities_v_version_version__status_idx" ON "_activities_v" USING btree ("version__status");
  CREATE INDEX "_activities_v_created_at_idx" ON "_activities_v" USING btree ("created_at");
  CREATE INDEX "_activities_v_updated_at_idx" ON "_activities_v" USING btree ("updated_at");
  CREATE INDEX "_activities_v_latest_idx" ON "_activities_v" USING btree ("latest");
  CREATE INDEX "_activities_v_autosave_idx" ON "_activities_v" USING btree ("autosave");
  CREATE INDEX "tenants_opening_hours_order_idx" ON "tenants_opening_hours" USING btree ("_order");
  CREATE INDEX "tenants_opening_hours_parent_id_idx" ON "tenants_opening_hours" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_activities_fk" FOREIGN KEY ("activities_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_activities_id_idx" ON "payload_locked_documents_rels" USING btree ("activities_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_activities_today" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_activities_upcoming" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_walk_in_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_walk_in" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_activity_categories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_year_agenda" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_info_band_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_info_band" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_venue_network" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_activities_today" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_activities_upcoming" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_walk_in_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_walk_in" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_activity_categories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_year_agenda" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_info_band_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_info_band" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_venue_network" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "activities_labels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "activities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_activities_v_version_labels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_activities_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "tenants_opening_hours" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_activities_today" CASCADE;
  DROP TABLE "pages_blocks_activities_upcoming" CASCADE;
  DROP TABLE "pages_blocks_walk_in_items" CASCADE;
  DROP TABLE "pages_blocks_walk_in" CASCADE;
  DROP TABLE "pages_blocks_activity_categories" CASCADE;
  DROP TABLE "pages_blocks_year_agenda" CASCADE;
  DROP TABLE "pages_blocks_info_band_rows" CASCADE;
  DROP TABLE "pages_blocks_info_band" CASCADE;
  DROP TABLE "pages_blocks_venue_network" CASCADE;
  DROP TABLE "_pages_v_blocks_activities_today" CASCADE;
  DROP TABLE "_pages_v_blocks_activities_upcoming" CASCADE;
  DROP TABLE "_pages_v_blocks_walk_in_items" CASCADE;
  DROP TABLE "_pages_v_blocks_walk_in" CASCADE;
  DROP TABLE "_pages_v_blocks_activity_categories" CASCADE;
  DROP TABLE "_pages_v_blocks_year_agenda" CASCADE;
  DROP TABLE "_pages_v_blocks_info_band_rows" CASCADE;
  DROP TABLE "_pages_v_blocks_info_band" CASCADE;
  DROP TABLE "_pages_v_blocks_venue_network" CASCADE;
  DROP TABLE "activities_labels" CASCADE;
  DROP TABLE "activities" CASCADE;
  DROP TABLE "_activities_v_version_labels" CASCADE;
  DROP TABLE "_activities_v" CASCADE;
  DROP TABLE "tenants_opening_hours" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_activities_fk";
  
  DROP INDEX IF EXISTS "payload_locked_documents_rels_activities_id_idx";
  ALTER TABLE "pages_hero_images" DROP COLUMN "label";
  ALTER TABLE "pages_hero_images" DROP COLUMN "label_link";
  ALTER TABLE "pages" DROP COLUMN "hero_show_open_status";
  ALTER TABLE "pages" DROP COLUMN "hero_open_status_text";
  ALTER TABLE "_pages_v_version_hero_images" DROP COLUMN "label";
  ALTER TABLE "_pages_v_version_hero_images" DROP COLUMN "label_link";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_show_open_status";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_open_status_text";
  ALTER TABLE "tenants" DROP COLUMN "show_in_venue_network";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "activities_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "activities_create";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "activities_update";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "activities_id";
  DROP TYPE "public"."enum_pages_blocks_activities_upcoming_period";
  DROP TYPE "public"."enum_pages_blocks_activities_upcoming_category";
  DROP TYPE "public"."enum_pages_blocks_year_agenda_source";
  DROP TYPE "public"."enum__pages_v_blocks_activities_upcoming_period";
  DROP TYPE "public"."enum__pages_v_blocks_activities_upcoming_category";
  DROP TYPE "public"."enum__pages_v_blocks_year_agenda_source";
  DROP TYPE "public"."enum_activities_labels";
  DROP TYPE "public"."enum_activities_category";
  DROP TYPE "public"."enum_activities_schedule_type";
  DROP TYPE "public"."enum_activities_frequency";
  DROP TYPE "public"."enum_activities_weekday";
  DROP TYPE "public"."enum_activities_week_of_month";
  DROP TYPE "public"."enum_activities_month";
  DROP TYPE "public"."enum_activities_admission";
  DROP TYPE "public"."enum_activities_status";
  DROP TYPE "public"."enum__activities_v_version_labels";
  DROP TYPE "public"."enum__activities_v_version_category";
  DROP TYPE "public"."enum__activities_v_version_schedule_type";
  DROP TYPE "public"."enum__activities_v_version_frequency";
  DROP TYPE "public"."enum__activities_v_version_weekday";
  DROP TYPE "public"."enum__activities_v_version_week_of_month";
  DROP TYPE "public"."enum__activities_v_version_month";
  DROP TYPE "public"."enum__activities_v_version_admission";
  DROP TYPE "public"."enum__activities_v_version_status";
  DROP TYPE "public"."enum_tenants_opening_hours_day";`)
}

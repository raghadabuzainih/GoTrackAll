CREATE TYPE "public"."item_category" AS ENUM('task', 'document', 'debt', 'personal_care', 'medicine', 'food', 'reminder');--> statement-breakpoint
CREATE TABLE "tasks" (
	"item_id" uuid PRIMARY KEY NOT NULL,
	"category" "item_category" DEFAULT 'task' NOT NULL,
	"description" text,
	"deadline" date NOT NULL,
	CONSTRAINT "tasks_category_check" CHECK ("tasks"."category" = 'task')
);
--> statement-breakpoint
CREATE TABLE "tracked_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"category" "item_category" NOT NULL,
	"title" varchar(200) NOT NULL,
	"reminder_days_before" smallint DEFAULT 1 NOT NULL,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tracked_items_id_category_unique" UNIQUE("id","category"),
	CONSTRAINT "tracked_items_reminder_days_before_range" CHECK ("tracked_items"."reminder_days_before" BETWEEN 0 AND 365)
);
--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_item_fk" FOREIGN KEY ("item_id","category") REFERENCES "public"."tracked_items"("id","category") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tracked_items" ADD CONSTRAINT "tracked_items_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "tracked_items_user_category_created_idx" ON "tracked_items" USING btree ("user_id","category","created_at");--> statement-breakpoint
CREATE INDEX "tracked_items_user_active_idx" ON "tracked_items" USING btree ("user_id") WHERE "tracked_items"."completed_at" IS NULL;
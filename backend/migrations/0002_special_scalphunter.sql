CREATE TYPE "public"."debt_direction" AS ENUM('i_owe', 'owed_to_me');--> statement-breakpoint
CREATE TABLE "debts" (
	"item_id" uuid PRIMARY KEY NOT NULL,
	"category" "item_category" DEFAULT 'debt' NOT NULL,
	"direction" "debt_direction" NOT NULL,
	"person_name" varchar(100) NOT NULL,
	"amount" numeric(12, 2) NOT NULL,
	"currency" char(3) NOT NULL,
	"due_date" date,
	CONSTRAINT "debts_category_check" CHECK ("debts"."category" = 'debt'),
	CONSTRAINT "debts_amount_positive" CHECK ("debts"."amount" > 0),
	CONSTRAINT "debts_currency_format" CHECK ("debts"."currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "documents" (
	"item_id" uuid PRIMARY KEY NOT NULL,
	"category" "item_category" DEFAULT 'document' NOT NULL,
	"issue_date" date,
	"expiry_date" date NOT NULL,
	CONSTRAINT "documents_category_check" CHECK ("documents"."category" = 'document'),
	CONSTRAINT "documents_issue_before_expiry" CHECK ("documents"."issue_date" IS NULL OR "documents"."issue_date" <= "documents"."expiry_date")
);
--> statement-breakpoint
CREATE TABLE "food_items" (
	"item_id" uuid PRIMARY KEY NOT NULL,
	"category" "item_category" DEFAULT 'food' NOT NULL,
	"expiry_date" date NOT NULL,
	CONSTRAINT "food_items_category_check" CHECK ("food_items"."category" = 'food')
);
--> statement-breakpoint
CREATE TABLE "medicines" (
	"item_id" uuid PRIMARY KEY NOT NULL,
	"category" "item_category" DEFAULT 'medicine' NOT NULL,
	"expiry_date" date NOT NULL,
	CONSTRAINT "medicines_category_check" CHECK ("medicines"."category" = 'medicine')
);
--> statement-breakpoint
CREATE TABLE "personal_care" (
	"item_id" uuid PRIMARY KEY NOT NULL,
	"category" "item_category" DEFAULT 'personal_care' NOT NULL,
	"expiry_date" date,
	"opened_date" date,
	"pao_months" smallint,
	CONSTRAINT "personal_care_category_check" CHECK ("personal_care"."category" = 'personal_care'),
	CONSTRAINT "personal_care_pao_range" CHECK ("personal_care"."pao_months" BETWEEN 1 AND 120)
);
--> statement-breakpoint
CREATE TABLE "personal_reminders" (
	"item_id" uuid PRIMARY KEY NOT NULL,
	"category" "item_category" DEFAULT 'reminder' NOT NULL,
	"remind_date" date NOT NULL,
	"remind_time" time,
	CONSTRAINT "personal_reminders_category_check" CHECK ("personal_reminders"."category" = 'reminder')
);
--> statement-breakpoint
ALTER TABLE "debts" ADD CONSTRAINT "debts_item_fk" FOREIGN KEY ("item_id","category") REFERENCES "public"."tracked_items"("id","category") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_item_fk" FOREIGN KEY ("item_id","category") REFERENCES "public"."tracked_items"("id","category") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "food_items" ADD CONSTRAINT "food_items_item_fk" FOREIGN KEY ("item_id","category") REFERENCES "public"."tracked_items"("id","category") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "medicines" ADD CONSTRAINT "medicines_item_fk" FOREIGN KEY ("item_id","category") REFERENCES "public"."tracked_items"("id","category") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "personal_care" ADD CONSTRAINT "personal_care_item_fk" FOREIGN KEY ("item_id","category") REFERENCES "public"."tracked_items"("id","category") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "personal_reminders" ADD CONSTRAINT "personal_reminders_item_fk" FOREIGN KEY ("item_id","category") REFERENCES "public"."tracked_items"("id","category") ON DELETE cascade ON UPDATE no action;
CREATE VIEW "public"."item_due_dates" AS (
  SELECT "tasks"."item_id" AS item_id, "tasks"."deadline" AS due_date FROM "tasks"
  UNION ALL
  SELECT "documents"."item_id", "documents"."expiry_date" FROM "documents"
  UNION ALL
  SELECT "debts"."item_id", "debts"."due_date" FROM "debts" WHERE "debts"."due_date" IS NOT NULL
  UNION ALL
  SELECT "personal_care"."item_id", LEAST(
  "personal_care"."expiry_date",
  ("personal_care"."opened_date" + make_interval(months => "personal_care"."pao_months"::int))::date
) FROM "personal_care" WHERE LEAST(
  "personal_care"."expiry_date",
  ("personal_care"."opened_date" + make_interval(months => "personal_care"."pao_months"::int))::date
) IS NOT NULL
  UNION ALL
  SELECT "medicines"."item_id", "medicines"."expiry_date" FROM "medicines"
  UNION ALL
  SELECT "food_items"."item_id", "food_items"."expiry_date" FROM "food_items"
  UNION ALL
  SELECT "personal_reminders"."item_id", "personal_reminders"."remind_date" FROM "personal_reminders"
);
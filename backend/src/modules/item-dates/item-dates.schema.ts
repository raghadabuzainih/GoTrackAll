import { sql } from 'drizzle-orm';
import { date, pgView, uuid } from 'drizzle-orm/pg-core';
import { debts } from '../debts/debts.schema.js';
import { documents } from '../documents/documents.schema.js';
import { foodItems } from '../food/food.schema.js';
import { medicines } from '../medicines/medicines.schema.js';
import { effectiveExpiryDateSql, personalCare } from '../personal-care/personal-care.schema.js';
import { personalReminders } from '../personal-reminders/personal-reminders.schema.js';
import { tasks } from '../tasks/tasks.schema.js';

/**
 * item_due_dates: a regular PostgreSQL VIEW (a saved query, nothing is stored).
 *
 * It collects the one important date of every item into a single column, `due_date`,
 * so the dashboard and the notifications can treat all categories the same way.
 * Each date still lives only in its own category table.
 *
 *   task          -> deadline
 *   document      -> expiry_date
 *   debt          -> due_date        (only debts that have one)
 *   personal_care -> effective expiry (PAO logic; only products that have one)
 *   medicine      -> expiry_date
 *   food          -> expiry_date
 *   reminder      -> remind_date
 */
export const itemDueDates = pgView('item_due_dates', {
  itemId: uuid('item_id').notNull(),
  dueDate: date('due_date', { mode: 'string' }).notNull(),
}).as(sql`
  SELECT ${tasks.itemId} AS item_id, ${tasks.deadline} AS due_date FROM ${tasks}
  UNION ALL
  SELECT ${documents.itemId}, ${documents.expiryDate} FROM ${documents}
  UNION ALL
  SELECT ${debts.itemId}, ${debts.dueDate} FROM ${debts} WHERE ${debts.dueDate} IS NOT NULL
  UNION ALL
  SELECT ${personalCare.itemId}, ${effectiveExpiryDateSql} FROM ${personalCare} WHERE ${effectiveExpiryDateSql} IS NOT NULL
  UNION ALL
  SELECT ${medicines.itemId}, ${medicines.expiryDate} FROM ${medicines}
  UNION ALL
  SELECT ${foodItems.itemId}, ${foodItems.expiryDate} FROM ${foodItems}
  UNION ALL
  SELECT ${personalReminders.itemId}, ${personalReminders.remindDate} FROM ${personalReminders}
`);

import { sql } from 'drizzle-orm';
import { check, date, foreignKey, numeric, pgEnum, pgTable, uuid, varchar } from 'drizzle-orm/pg-core';
import { itemCategoryEnum, trackedItems } from '../tracked-items/tracked-items.schema.js';

// i_owe = I owe someone, owed_to_me = someone owes me
export const debtDirectionEnum = pgEnum('debt_direction', ['i_owe', 'owed_to_me']);

/** Personal debts. "Paid" is stored as tracked_items.completed_at. */
export const debts = pgTable(
  'debts',
  {
    itemId: uuid('item_id').primaryKey(),
    category: itemCategoryEnum('category').notNull().default('debt'),
    direction: debtDirectionEnum('direction').notNull(),
    personName: varchar('person_name', { length: 100 }).notNull(),
    // numeric (exact decimal), never float, for money. mode 'number' returns a JS number.
    amount: numeric('amount', { precision: 12, scale: 2, mode: 'number' }).notNull(),
    dueDate: date('due_date', { mode: 'string' }),
  },
  (table) => [
    foreignKey({
      name: 'debts_item_fk',
      columns: [table.itemId, table.category],
      foreignColumns: [trackedItems.id, trackedItems.category],
    }).onDelete('cascade'),
    check('debts_category_check', sql`${table.category} = 'debt'`),
    check('debts_amount_positive', sql`${table.amount} > 0`),
  ],
);

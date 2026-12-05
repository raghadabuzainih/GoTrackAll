import { sql } from 'drizzle-orm';
import { check, date, foreignKey, pgTable, uuid } from 'drizzle-orm/pg-core';
import { itemCategoryEnum, trackedItems } from '../tracked-items/tracked-items.schema.js';

/** Documents & renewals: passport, ID, driving license, insurance... */
export const documents = pgTable(
  'documents',
  {
    itemId: uuid('item_id').primaryKey(),
    category: itemCategoryEnum('category').notNull().default('document'),
    issueDate: date('issue_date', { mode: 'string' }),
    expiryDate: date('expiry_date', { mode: 'string' }).notNull(),
  },
  (table) => [
    foreignKey({
      name: 'documents_item_fk',
      columns: [table.itemId, table.category],
      foreignColumns: [trackedItems.id, trackedItems.category],
    }).onDelete('cascade'),
    check('documents_category_check', sql`${table.category} = 'document'`),
    check(
      'documents_issue_before_expiry',
      sql`${table.issueDate} IS NULL OR ${table.issueDate} <= ${table.expiryDate}`,
    ),
  ],
);

import { sql } from 'drizzle-orm';
import { check, date, foreignKey, pgTable, smallint, uuid } from 'drizzle-orm/pg-core';
import { itemCategoryEnum, trackedItems } from '../tracked-items/tracked-items.schema.js';

/**
 * Personal care products (cream, shampoo, makeup...).
 * PAO = "Period After Opening": how many months a product is good for once opened.
 */
export const personalCare = pgTable(
  'personal_care',
  {
    itemId: uuid('item_id').primaryKey(),
    category: itemCategoryEnum('category').notNull().default('personal_care'),
    expiryDate: date('expiry_date', { mode: 'string' }),
    openedDate: date('opened_date', { mode: 'string' }),
    paoMonths: smallint('pao_months'),
  },
  (table) => [
    foreignKey({
      name: 'personal_care_item_fk',
      columns: [table.itemId, table.category],
      foreignColumns: [trackedItems.id, trackedItems.category],
    }).onDelete('cascade'),
    check('personal_care_category_check', sql`${table.category} = 'personal_care'`),
    check('personal_care_pao_range', sql`${table.paoMonths} BETWEEN 1 AND 120`),
  ],
);

/**
 * The effective "use before" date, calculated by PostgreSQL (never stored).
 *
 *   opened date + PAO months   -> the PAO deadline (NULL if either is missing)
 *   LEAST(expiry, PAO deadline) -> the earlier of the two; LEAST ignores NULLs, so:
 *     - expiry + PAO deadline  -> the earlier date
 *     - only expiry            -> expiry
 *     - only PAO deadline      -> PAO deadline
 *     - neither                -> NULL (we never invent a date)
 *
 * Defined once here and reused by the personal-care API and the dashboard.
 */
export const effectiveExpiryDateSql = sql<string | null>`LEAST(
  ${personalCare.expiryDate},
  (${personalCare.openedDate} + make_interval(months => ${personalCare.paoMonths}::int))::date
)`;

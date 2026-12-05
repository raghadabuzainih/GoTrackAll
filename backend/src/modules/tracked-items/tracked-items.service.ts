// Helpers for the shared tracked_items table.
// Every category service uses these, so the common logic is written only once.

import { and, eq } from 'drizzle-orm';
import { db, type Transaction } from '../../db/index.js';
import { trackedItems, type ItemCategory, type TrackedItem } from './tracked-items.schema.js';

type CreateTrackedItemData = {
  userId: string;
  category: ItemCategory;
  title: string;
  reminderDaysBefore?: number | undefined;
};

type UpdateTrackedItemData = {
  title?: string | undefined;
  reminderDaysBefore?: number | undefined;
};

/** WHERE condition: this item, owned by this user, in this category. */
function ownedItem(userId: string, itemId: string, category: ItemCategory) {
  return and(
    eq(trackedItems.id, itemId),
    eq(trackedItems.userId, userId),
    eq(trackedItems.category, category),
  );
}

/** Inserts the parent row. Call inside a transaction, together with the category row. */
export async function createTrackedItem(tx: Transaction, data: CreateTrackedItemData): Promise<TrackedItem> {
  const [item] = await tx.insert(trackedItems).values(data).returning();
  return item!;
}

/**
 * Updates the common fields (fields left undefined are not changed).
 * Always refreshes updated_at. Returns undefined if the item doesn't exist or belongs to someone else.
 */
export async function updateTrackedItem(
  tx: Transaction,
  userId: string,
  itemId: string,
  category: ItemCategory,
  data: UpdateTrackedItemData,
): Promise<TrackedItem | undefined> {
  const [item] = await tx
    .update(trackedItems)
    .set({ ...data, updatedAt: new Date() })
    .where(ownedItem(userId, itemId, category))
    .returning();
  return item;
}

/** Marks an item as completed (done / paid) or active again. Returns undefined if not found. */
export async function setItemCompleted(
  userId: string,
  itemId: string,
  category: ItemCategory,
  completed: boolean,
): Promise<TrackedItem | undefined> {
  const [item] = await db
    .update(trackedItems)
    .set({ completedAt: completed ? new Date() : null })
    .where(ownedItem(userId, itemId, category))
    .returning();
  return item;
}

/** Deletes an item; its category row is deleted automatically (ON DELETE CASCADE). */
export async function deleteTrackedItem(userId: string, itemId: string, category: ItemCategory): Promise<boolean> {
  const deleted = await db
    .delete(trackedItems)
    .where(ownedItem(userId, itemId, category))
    .returning({ id: trackedItems.id });
  return deleted.length > 0;
}

import { and, asc, eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { notFound } from '../../utils/app-error.js';
import { trackedItems } from '../tracked-items/tracked-items.schema.js';
import { createTrackedItem, deleteTrackedItem, updateTrackedItem } from '../tracked-items/tracked-items.service.js';
import { foodItems } from './food.schema.js';
import type { CreateFoodItemInput, UpdateFoodItemInput } from './food.validation.js';

const foodItemColumns = {
  id: trackedItems.id,
  title: trackedItems.title,
  expiryDate: foodItems.expiryDate,
  reminderDaysBefore: trackedItems.reminderDaysBefore,
  createdAt: trackedItems.createdAt,
  updatedAt: trackedItems.updatedAt,
};

export type FoodItem = {
  id: string;
  title: string;
  expiryDate: string;
  reminderDaysBefore: number;
  createdAt: Date;
  updatedAt: Date;
};

export async function listFoodItems(userId: string): Promise<FoodItem[]> {
  return db
    .select(foodItemColumns)
    .from(trackedItems)
    .innerJoin(foodItems, eq(foodItems.itemId, trackedItems.id))
    .where(and(eq(trackedItems.userId, userId), eq(trackedItems.category, 'food')))
    .orderBy(asc(foodItems.expiryDate), asc(trackedItems.createdAt));
}

export async function getFoodItem(userId: string, foodItemId: string): Promise<FoodItem> {
  const [row] = await db
    .select(foodItemColumns)
    .from(trackedItems)
    .innerJoin(foodItems, eq(foodItems.itemId, trackedItems.id))
    .where(and(eq(trackedItems.id, foodItemId), eq(trackedItems.userId, userId)))
    .limit(1);

  if (!row) {
    throw notFound('Food item not found');
  }
  return row;
}

export async function createFoodItem(userId: string, input: CreateFoodItemInput): Promise<FoodItem> {
  const foodItemId = await db.transaction(async (tx) => {
    const item = await createTrackedItem(tx, {
      userId,
      category: 'food',
      title: input.title,
      reminderDaysBefore: input.reminderDaysBefore,
    });

    await tx.insert(foodItems).values({ itemId: item.id, expiryDate: input.expiryDate });

    return item.id;
  });

  return getFoodItem(userId, foodItemId);
}

export async function updateFoodItem(
  userId: string,
  foodItemId: string,
  input: UpdateFoodItemInput,
): Promise<FoodItem> {
  await db.transaction(async (tx) => {
    const item = await updateTrackedItem(tx, userId, foodItemId, 'food', {
      title: input.title,
      reminderDaysBefore: input.reminderDaysBefore,
    });
    if (!item) {
      throw notFound('Food item not found');
    }

    if (input.expiryDate !== undefined) {
      await tx.update(foodItems).set({ expiryDate: input.expiryDate }).where(eq(foodItems.itemId, foodItemId));
    }
  });

  return getFoodItem(userId, foodItemId);
}

export async function deleteFoodItem(userId: string, foodItemId: string): Promise<void> {
  const deleted = await deleteTrackedItem(userId, foodItemId, 'food');
  if (!deleted) {
    throw notFound('Food item not found');
  }
}

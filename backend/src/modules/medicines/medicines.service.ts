import { and, asc, eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { notFound } from '../../utils/app-error.js';
import { trackedItems } from '../tracked-items/tracked-items.schema.js';
import { createTrackedItem, deleteTrackedItem, updateTrackedItem } from '../tracked-items/tracked-items.service.js';
import { medicines } from './medicines.schema.js';
import type { CreateMedicineInput, UpdateMedicineInput } from './medicines.validation.js';

const medicineColumns = {
  id: trackedItems.id,
  title: trackedItems.title,
  expiryDate: medicines.expiryDate,
  reminderDaysBefore: trackedItems.reminderDaysBefore,
  createdAt: trackedItems.createdAt,
  updatedAt: trackedItems.updatedAt,
};

export type Medicine = {
  id: string;
  title: string;
  expiryDate: string;
  reminderDaysBefore: number;
  createdAt: Date;
  updatedAt: Date;
};

export async function listMedicines(userId: string): Promise<Medicine[]> {
  return db
    .select(medicineColumns)
    .from(trackedItems)
    .innerJoin(medicines, eq(medicines.itemId, trackedItems.id))
    .where(and(eq(trackedItems.userId, userId), eq(trackedItems.category, 'medicine')))
    .orderBy(asc(medicines.expiryDate), asc(trackedItems.createdAt));
}

export async function getMedicine(userId: string, medicineId: string): Promise<Medicine> {
  const [row] = await db
    .select(medicineColumns)
    .from(trackedItems)
    .innerJoin(medicines, eq(medicines.itemId, trackedItems.id))
    .where(and(eq(trackedItems.id, medicineId), eq(trackedItems.userId, userId)))
    .limit(1);

  if (!row) {
    throw notFound('Medicine not found');
  }
  return row;
}

export async function createMedicine(userId: string, input: CreateMedicineInput): Promise<Medicine> {
  const medicineId = await db.transaction(async (tx) => {
    const item = await createTrackedItem(tx, {
      userId,
      category: 'medicine',
      title: input.title,
      reminderDaysBefore: input.reminderDaysBefore,
    });

    await tx.insert(medicines).values({ itemId: item.id, expiryDate: input.expiryDate });

    return item.id;
  });

  return getMedicine(userId, medicineId);
}

export async function updateMedicine(
  userId: string,
  medicineId: string,
  input: UpdateMedicineInput,
): Promise<Medicine> {
  await db.transaction(async (tx) => {
    const item = await updateTrackedItem(tx, userId, medicineId, 'medicine', {
      title: input.title,
      reminderDaysBefore: input.reminderDaysBefore,
    });
    if (!item) {
      throw notFound('Medicine not found');
    }

    if (input.expiryDate !== undefined) {
      await tx.update(medicines).set({ expiryDate: input.expiryDate }).where(eq(medicines.itemId, medicineId));
    }
  });

  return getMedicine(userId, medicineId);
}

export async function deleteMedicine(userId: string, medicineId: string): Promise<void> {
  const deleted = await deleteTrackedItem(userId, medicineId, 'medicine');
  if (!deleted) {
    throw notFound('Medicine not found');
  }
}

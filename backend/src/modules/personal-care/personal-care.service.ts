import { and, asc, eq, sql } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { notFound } from '../../utils/app-error.js';
import { trackedItems } from '../tracked-items/tracked-items.schema.js';
import { createTrackedItem, deleteTrackedItem, updateTrackedItem } from '../tracked-items/tracked-items.service.js';
import { effectiveExpiryDateSql, personalCare } from './personal-care.schema.js';
import type { CreatePersonalCareInput, UpdatePersonalCareInput } from './personal-care.validation.js';

const personalCareColumns = {
  id: trackedItems.id,
  title: trackedItems.title,
  expiryDate: personalCare.expiryDate,
  openedDate: personalCare.openedDate,
  paoMonths: personalCare.paoMonths,
  effectiveExpiryDate: effectiveExpiryDateSql,
  reminderDaysBefore: trackedItems.reminderDaysBefore,
  createdAt: trackedItems.createdAt,
  updatedAt: trackedItems.updatedAt,
};

type PersonalCareRow = {
  id: string;
  title: string;
  expiryDate: string | null;
  openedDate: string | null;
  paoMonths: number | null;
  effectiveExpiryDate: string | null;
  reminderDaysBefore: number;
  createdAt: Date;
  updatedAt: Date;
};

export type PersonalCareProduct = PersonalCareRow & {
  // Which rule produced effectiveExpiryDate, so the UI can explain it
  effectiveExpirySource: 'expiry_date' | 'pao' | null;
};

function toProduct(row: PersonalCareRow): PersonalCareProduct {
  let effectiveExpirySource: PersonalCareProduct['effectiveExpirySource'] = null;
  if (row.effectiveExpiryDate) {
    effectiveExpirySource = row.effectiveExpiryDate === row.expiryDate ? 'expiry_date' : 'pao';
  }
  return { ...row, effectiveExpirySource };
}

export async function listPersonalCare(userId: string): Promise<PersonalCareProduct[]> {
  const rows = await db
    .select(personalCareColumns)
    .from(trackedItems)
    .innerJoin(personalCare, eq(personalCare.itemId, trackedItems.id))
    .where(and(eq(trackedItems.userId, userId), eq(trackedItems.category, 'personal_care')))
    // Soonest effective expiry first; products without any date at the end
    .orderBy(sql`${effectiveExpiryDateSql} ASC NULLS LAST`, asc(trackedItems.createdAt));

  return rows.map(toProduct);
}

export async function getPersonalCare(userId: string, productId: string): Promise<PersonalCareProduct> {
  const [row] = await db
    .select(personalCareColumns)
    .from(trackedItems)
    .innerJoin(personalCare, eq(personalCare.itemId, trackedItems.id))
    .where(and(eq(trackedItems.id, productId), eq(trackedItems.userId, userId)))
    .limit(1);

  if (!row) {
    throw notFound('Product not found');
  }
  return toProduct(row);
}

export async function createPersonalCare(
  userId: string,
  input: CreatePersonalCareInput,
): Promise<PersonalCareProduct> {
  const productId = await db.transaction(async (tx) => {
    const item = await createTrackedItem(tx, {
      userId,
      category: 'personal_care',
      title: input.title,
      reminderDaysBefore: input.reminderDaysBefore,
    });

    await tx.insert(personalCare).values({
      itemId: item.id,
      expiryDate: input.expiryDate ?? null,
      openedDate: input.openedDate ?? null,
      paoMonths: input.paoMonths ?? null,
    });

    return item.id;
  });

  return getPersonalCare(userId, productId);
}

export async function updatePersonalCare(
  userId: string,
  productId: string,
  input: UpdatePersonalCareInput,
): Promise<PersonalCareProduct> {
  await db.transaction(async (tx) => {
    const item = await updateTrackedItem(tx, userId, productId, 'personal_care', {
      title: input.title,
      reminderDaysBefore: input.reminderDaysBefore,
    });
    if (!item) {
      throw notFound('Product not found');
    }

    const productFields = {
      expiryDate: input.expiryDate,
      openedDate: input.openedDate,
      paoMonths: input.paoMonths,
    };
    const hasProductFields = Object.values(productFields).some((value) => value !== undefined);

    if (hasProductFields) {
      await tx.update(personalCare).set(productFields).where(eq(personalCare.itemId, productId));
    }
  });

  return getPersonalCare(userId, productId);
}

export async function deletePersonalCare(userId: string, productId: string): Promise<void> {
  const deleted = await deleteTrackedItem(userId, productId, 'personal_care');
  if (!deleted) {
    throw notFound('Product not found');
  }
}

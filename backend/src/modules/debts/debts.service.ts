import { and, asc, desc, eq, isNotNull, isNull, sql } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { notFound } from '../../utils/app-error.js';
import { trackedItems } from '../tracked-items/tracked-items.schema.js';
import {
  createTrackedItem,
  deleteTrackedItem,
  setItemCompleted,
  updateTrackedItem,
} from '../tracked-items/tracked-items.service.js';
import { debts } from './debts.schema.js';
import type { CreateDebtInput, ListDebtsQuery, UpdateDebtInput } from './debts.validation.js';

const debtColumns = {
  id: trackedItems.id,
  title: trackedItems.title,
  direction: debts.direction,
  personName: debts.personName,
  amount: debts.amount,
  dueDate: debts.dueDate,
  reminderDaysBefore: trackedItems.reminderDaysBefore,
  completedAt: trackedItems.completedAt,
  createdAt: trackedItems.createdAt,
  updatedAt: trackedItems.updatedAt,
};

type DebtRow = {
  id: string;
  title: string;
  direction: 'i_owe' | 'owed_to_me';
  personName: string;
  amount: number;
  dueDate: string | null;
  reminderDaysBefore: number;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type Debt = DebtRow & { paymentStatus: 'paid' | 'not_paid' };

/** Adds the readable payment status: a debt is paid when completed_at is set. */
function toDebt(row: DebtRow): Debt {
  return { ...row, paymentStatus: row.completedAt ? 'paid' : 'not_paid' };
}

export async function listDebts(userId: string, query: ListDebtsQuery): Promise<Debt[]> {
  const conditions = [eq(trackedItems.userId, userId), eq(trackedItems.category, 'debt')];

  if (query.status === 'paid') {
    conditions.push(isNotNull(trackedItems.completedAt));
  }
  if (query.status === 'not_paid') {
    conditions.push(isNull(trackedItems.completedAt));
  }
  if (query.direction) {
    conditions.push(eq(debts.direction, query.direction));
  }

  const rows = await db
    .select(debtColumns)
    .from(trackedItems)
    .innerJoin(debts, eq(debts.itemId, trackedItems.id))
    .where(and(...conditions))
    // Debts with a due date first (soonest first), then the ones without, newest first
    .orderBy(sql`${debts.dueDate} ASC NULLS LAST`, desc(trackedItems.createdAt), asc(trackedItems.id));

  return rows.map(toDebt);
}

export async function getDebt(userId: string, debtId: string): Promise<Debt> {
  const [row] = await db
    .select(debtColumns)
    .from(trackedItems)
    .innerJoin(debts, eq(debts.itemId, trackedItems.id))
    .where(and(eq(trackedItems.id, debtId), eq(trackedItems.userId, userId)))
    .limit(1);

  if (!row) {
    throw notFound('Debt not found');
  }
  return toDebt(row);
}

export async function createDebt(userId: string, input: CreateDebtInput): Promise<Debt> {
  const debtId = await db.transaction(async (tx) => {
    const item = await createTrackedItem(tx, {
      userId,
      category: 'debt',
      title: input.title,
      reminderDaysBefore: input.reminderDaysBefore,
    });

    await tx.insert(debts).values({
      itemId: item.id,
      direction: input.direction,
      personName: input.personName,
      amount: input.amount,
      dueDate: input.dueDate ?? null,
    });

    return item.id;
  });

  return getDebt(userId, debtId);
}

export async function updateDebt(userId: string, debtId: string, input: UpdateDebtInput): Promise<Debt> {
  await db.transaction(async (tx) => {
    const item = await updateTrackedItem(tx, userId, debtId, 'debt', {
      title: input.title,
      reminderDaysBefore: input.reminderDaysBefore,
    });
    if (!item) {
      throw notFound('Debt not found');
    }

    const debtFields = {
      direction: input.direction,
      personName: input.personName,
      amount: input.amount,
      dueDate: input.dueDate,
    };
    const hasDebtFields = Object.values(debtFields).some((value) => value !== undefined);

    if (hasDebtFields) {
      await tx.update(debts).set(debtFields).where(eq(debts.itemId, debtId));
    }
  });

  return getDebt(userId, debtId);
}

/** Mark as Paid (paid = true) or back to Not Paid (paid = false). */
export async function setDebtPaid(userId: string, debtId: string, paid: boolean): Promise<Debt> {
  const item = await setItemCompleted(userId, debtId, 'debt', paid);
  if (!item) {
    throw notFound('Debt not found');
  }
  return getDebt(userId, debtId);
}

export async function deleteDebt(userId: string, debtId: string): Promise<void> {
  const deleted = await deleteTrackedItem(userId, debtId, 'debt');
  if (!deleted) {
    throw notFound('Debt not found');
  }
}

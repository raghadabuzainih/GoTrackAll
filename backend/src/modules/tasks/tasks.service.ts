import { and, asc, eq, isNotNull, isNull } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { notFound } from '../../utils/app-error.js';
import { trackedItems } from '../tracked-items/tracked-items.schema.js';
import {
  createTrackedItem,
  deleteTrackedItem,
  setItemCompleted,
  updateTrackedItem,
} from '../tracked-items/tracked-items.service.js';
import { tasks } from './tasks.schema.js';
import type { CreateTaskInput, ListTasksQuery, UpdateTaskInput } from './tasks.validation.js';

// The columns returned for a task: common fields from tracked_items + task fields
const taskColumns = {
  id: trackedItems.id,
  title: trackedItems.title,
  description: tasks.description,
  deadline: tasks.deadline,
  reminderDaysBefore: trackedItems.reminderDaysBefore,
  completedAt: trackedItems.completedAt,
  createdAt: trackedItems.createdAt,
  updatedAt: trackedItems.updatedAt,
};

type TaskRow = {
  id: string;
  title: string;
  description: string | null;
  deadline: string;
  reminderDaysBefore: number;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type Task = TaskRow & { status: 'done' | 'not_done' };

/** Adds the readable status: a task is done when completed_at is set. */
function toTask(row: TaskRow): Task {
  return { ...row, status: row.completedAt ? 'done' : 'not_done' };
}

export async function listTasks(userId: string, query: ListTasksQuery): Promise<Task[]> {
  const conditions = [eq(trackedItems.userId, userId), eq(trackedItems.category, 'task')];

  if (query.status === 'done') {
    conditions.push(isNotNull(trackedItems.completedAt));
  }
  if (query.status === 'not_done') {
    conditions.push(isNull(trackedItems.completedAt));
  }

  const rows = await db
    .select(taskColumns)
    .from(trackedItems)
    .innerJoin(tasks, eq(tasks.itemId, trackedItems.id))
    .where(and(...conditions))
    .orderBy(asc(tasks.deadline), asc(trackedItems.createdAt));

  return rows.map(toTask);
}

export async function getTask(userId: string, taskId: string): Promise<Task> {
  const [row] = await db
    .select(taskColumns)
    .from(trackedItems)
    .innerJoin(tasks, eq(tasks.itemId, trackedItems.id))
    .where(and(eq(trackedItems.id, taskId), eq(trackedItems.userId, userId)))
    .limit(1);

  if (!row) {
    throw notFound('Task not found');
  }
  return toTask(row);
}

export async function createTask(userId: string, input: CreateTaskInput): Promise<Task> {
  // Both rows are saved together: if one insert fails, neither is kept
  const taskId = await db.transaction(async (tx) => {
    const item = await createTrackedItem(tx, {
      userId,
      category: 'task',
      title: input.title,
      reminderDaysBefore: input.reminderDaysBefore,
    });

    await tx.insert(tasks).values({
      itemId: item.id,
      description: input.description ?? null,
      deadline: input.deadline,
    });

    return item.id;
  });

  return getTask(userId, taskId);
}

export async function updateTask(userId: string, taskId: string, input: UpdateTaskInput): Promise<Task> {
  await db.transaction(async (tx) => {
    // Updates title / reminder days, and checks the task belongs to this user
    const item = await updateTrackedItem(tx, userId, taskId, 'task', {
      title: input.title,
      reminderDaysBefore: input.reminderDaysBefore,
    });
    if (!item) {
      throw notFound('Task not found');
    }

    if (input.description !== undefined || input.deadline !== undefined) {
      await tx
        .update(tasks)
        .set({ description: input.description, deadline: input.deadline })
        .where(eq(tasks.itemId, taskId));
    }
  });

  return getTask(userId, taskId);
}

/** "Mark as Done" (done = true) or back to "Not Done" (done = false). */
export async function setTaskDone(userId: string, taskId: string, done: boolean): Promise<Task> {
  const item = await setItemCompleted(userId, taskId, 'task', done);
  if (!item) {
    throw notFound('Task not found');
  }
  return getTask(userId, taskId);
}

export async function deleteTask(userId: string, taskId: string): Promise<void> {
  const deleted = await deleteTrackedItem(userId, taskId, 'task');
  if (!deleted) {
    throw notFound('Task not found');
  }
}

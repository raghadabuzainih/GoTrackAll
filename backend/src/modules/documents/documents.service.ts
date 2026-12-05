import { and, asc, eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { badRequest, notFound } from '../../utils/app-error.js';
import { trackedItems } from '../tracked-items/tracked-items.schema.js';
import { createTrackedItem, deleteTrackedItem, updateTrackedItem } from '../tracked-items/tracked-items.service.js';
import { documents } from './documents.schema.js';
import type { CreateDocumentInput, UpdateDocumentInput } from './documents.validation.js';

const documentColumns = {
  id: trackedItems.id,
  title: trackedItems.title,
  issueDate: documents.issueDate,
  expiryDate: documents.expiryDate,
  reminderDaysBefore: trackedItems.reminderDaysBefore,
  createdAt: trackedItems.createdAt,
  updatedAt: trackedItems.updatedAt,
};

export type Document = {
  id: string;
  title: string;
  issueDate: string | null;
  expiryDate: string;
  reminderDaysBefore: number;
  createdAt: Date;
  updatedAt: Date;
};

export async function listDocuments(userId: string): Promise<Document[]> {
  return db
    .select(documentColumns)
    .from(trackedItems)
    .innerJoin(documents, eq(documents.itemId, trackedItems.id))
    .where(and(eq(trackedItems.userId, userId), eq(trackedItems.category, 'document')))
    .orderBy(asc(documents.expiryDate), asc(trackedItems.createdAt));
}

export async function getDocument(userId: string, documentId: string): Promise<Document> {
  const [row] = await db
    .select(documentColumns)
    .from(trackedItems)
    .innerJoin(documents, eq(documents.itemId, trackedItems.id))
    .where(and(eq(trackedItems.id, documentId), eq(trackedItems.userId, userId)))
    .limit(1);

  if (!row) {
    throw notFound('Document not found');
  }
  return row;
}

export async function createDocument(userId: string, input: CreateDocumentInput): Promise<Document> {
  const documentId = await db.transaction(async (tx) => {
    const item = await createTrackedItem(tx, {
      userId,
      category: 'document',
      title: input.title,
      reminderDaysBefore: input.reminderDaysBefore,
    });

    await tx.insert(documents).values({
      itemId: item.id,
      issueDate: input.issueDate ?? null,
      expiryDate: input.expiryDate,
    });

    return item.id;
  });

  return getDocument(userId, documentId);
}

export async function updateDocument(
  userId: string,
  documentId: string,
  input: UpdateDocumentInput,
): Promise<Document> {
  // Load the current values (also checks the document belongs to this user)
  const current = await getDocument(userId, documentId);

  // Check the issue/expiry order using the new value if sent, otherwise the current one
  const issueDate = input.issueDate !== undefined ? input.issueDate : current.issueDate;
  const expiryDate = input.expiryDate ?? current.expiryDate;
  if (issueDate && issueDate > expiryDate) {
    throw badRequest('Issue date cannot be after the expiry date');
  }

  await db.transaction(async (tx) => {
    await updateTrackedItem(tx, userId, documentId, 'document', {
      title: input.title,
      reminderDaysBefore: input.reminderDaysBefore,
    });

    if (input.issueDate !== undefined || input.expiryDate !== undefined) {
      await tx
        .update(documents)
        .set({ issueDate: input.issueDate, expiryDate: input.expiryDate })
        .where(eq(documents.itemId, documentId));
    }
  });

  return getDocument(userId, documentId);
}

export async function deleteDocument(userId: string, documentId: string): Promise<void> {
  const deleted = await deleteTrackedItem(userId, documentId, 'document');
  if (!deleted) {
    throw notFound('Document not found');
  }
}

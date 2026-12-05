import type { Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware.js';
import {
  createDocument,
  deleteDocument,
  getDocument,
  listDocuments,
  updateDocument,
} from './documents.service.js';
import type { CreateDocumentInput, UpdateDocumentInput } from './documents.validation.js';

// GET /api/documents
export async function list(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await listDocuments(user.id) });
}

// GET /api/documents/:id
export async function getOne(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await getDocument(user.id, req.params.id as string) });
}

// POST /api/documents
export async function create(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const document = await createDocument(user.id, req.body as CreateDocumentInput);
  res.status(201).json({ data: document });
}

// PATCH /api/documents/:id
export async function update(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const document = await updateDocument(user.id, req.params.id as string, req.body as UpdateDocumentInput);
  res.json({ data: document });
}

// DELETE /api/documents/:id
export async function remove(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  await deleteDocument(user.id, req.params.id as string);
  res.json({ data: { message: 'Document deleted' } });
}

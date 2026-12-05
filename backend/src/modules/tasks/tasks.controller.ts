import type { Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware.js';
import { createTask, deleteTask, getTask, listTasks, setTaskDone, updateTask } from './tasks.service.js';
import type { CreateTaskInput, ListTasksQuery, UpdateTaskInput } from './tasks.validation.js';

// GET /api/tasks?status=done|not_done
export async function list(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const tasks = await listTasks(user.id, req.query as ListTasksQuery);
  res.json({ data: tasks });
}

// GET /api/tasks/:id
export async function getOne(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const task = await getTask(user.id, req.params.id as string);
  res.json({ data: task });
}

// POST /api/tasks
export async function create(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const task = await createTask(user.id, req.body as CreateTaskInput);
  res.status(201).json({ data: task });
}

// PATCH /api/tasks/:id
export async function update(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const task = await updateTask(user.id, req.params.id as string, req.body as UpdateTaskInput);
  res.json({ data: task });
}

// PATCH /api/tasks/:id/complete
export async function complete(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const task = await setTaskDone(user.id, req.params.id as string, true);
  res.json({ data: task });
}

// PATCH /api/tasks/:id/reopen
export async function reopen(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const task = await setTaskDone(user.id, req.params.id as string, false);
  res.json({ data: task });
}

// DELETE /api/tasks/:id
export async function remove(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  await deleteTask(user.id, req.params.id as string);
  res.json({ data: { message: 'Task deleted' } });
}

import type { Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware.js';
import { createFoodItem, deleteFoodItem, getFoodItem, listFoodItems, updateFoodItem } from './food.service.js';
import type { CreateFoodItemInput, UpdateFoodItemInput } from './food.validation.js';

// GET /api/food
export async function list(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await listFoodItems(user.id) });
}

// GET /api/food/:id
export async function getOne(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await getFoodItem(user.id, req.params.id as string) });
}

// POST /api/food
export async function create(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const foodItem = await createFoodItem(user.id, req.body as CreateFoodItemInput);
  res.status(201).json({ data: foodItem });
}

// PATCH /api/food/:id
export async function update(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const foodItem = await updateFoodItem(user.id, req.params.id as string, req.body as UpdateFoodItemInput);
  res.json({ data: foodItem });
}

// DELETE /api/food/:id
export async function remove(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  await deleteFoodItem(user.id, req.params.id as string);
  res.json({ data: { message: 'Food item deleted' } });
}

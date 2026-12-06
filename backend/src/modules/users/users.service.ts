import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { notFound } from '../../utils/app-error.js';
import { users, type User } from './users.schema.js';
import type { UpdateProfileInput } from './users.validation.js';

/**
 * Updates the user's name and/or time zone (fields left undefined are not changed).
 * A new time zone takes effect immediately: the dashboard and the reminder job
 * read it from the database every time.
 */
export async function updateProfile(userId: string, input: UpdateProfileInput): Promise<User> {
  const [user] = await db
    .update(users)
    .set({ name: input.name, timezone: input.timezone })
    .where(eq(users.id, userId))
    .returning();

  if (!user) {
    throw notFound('User not found');
  }
  return user;
}

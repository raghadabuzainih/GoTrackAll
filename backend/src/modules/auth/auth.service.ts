import argon2 from 'argon2';
import { eq, sql } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { badRequest, conflict, notFound, unauthorized } from '../../utils/app-error.js';
import { users, type User } from '../users/users.schema.js';
import type { ChangePasswordInput, LoginInput, RegisterInput } from './auth.validation.js';

/** The user data that is safe to send to the client (never the password hash). */
export type PublicUser = {
  id: string;
  name: string;
  email: string;
  timezone: string;
  createdAt: Date;
};

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    timezone: user.timezone,
    createdAt: user.createdAt,
  };
}

export async function findUserById(id: string): Promise<User | undefined> {
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return user;
}

async function findUserByEmail(email: string): Promise<User | undefined> {
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return user;
}

export async function registerUser(input: RegisterInput): Promise<User> {
  // argon2id by default: a slow, salted hash designed for passwords
  const passwordHash = await argon2.hash(input.password);

  // If the email already exists, PostgreSQL skips the insert and returns no row
  const [user] = await db
    .insert(users)
    .values({
      name: input.name,
      email: input.email,
      passwordHash,
      timezone: input.timezone,
    })
    .onConflictDoNothing({ target: users.email })
    .returning();

  if (!user) {
    throw conflict('An account with this email already exists');
  }

  return user;
}

export async function loginUser(input: LoginInput): Promise<User> {
  const user = await findUserByEmail(input.email);

  // Same message for "no such email" and "wrong password"
  if (!user || !(await argon2.verify(user.passwordHash, input.password))) {
    throw unauthorized('Invalid email or password');
  }

  return user;
}

/**
 * Changes the password and increments token_version,
 * which makes every previously issued token invalid.
 */
export async function changePassword(userId: string, input: ChangePasswordInput): Promise<User> {
  const user = await findUserById(userId);
  if (!user) {
    throw notFound('User not found');
  }

  const isCurrentPasswordCorrect = await argon2.verify(user.passwordHash, input.currentPassword);
  if (!isCurrentPasswordCorrect) {
    // 400, not 401: the user is logged in, they just typed the wrong current password
    throw badRequest('Current password is incorrect');
  }

  const newPasswordHash = await argon2.hash(input.newPassword);

  const [updatedUser] = await db
    .update(users)
    .set({
      passwordHash: newPasswordHash,
      tokenVersion: sql`${users.tokenVersion} + 1`,
    })
    .where(eq(users.id, userId))
    .returning();

  return updatedUser!;
}

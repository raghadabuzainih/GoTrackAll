import { z } from 'zod';
import { isValidTimeZone } from '../../utils/dates.js';

// Trim spaces and lowercase before checking the format
const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .email('invalid email')
  .max(255, 'Email is too long')

const newPasswordField = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters');

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name is too long'),
  email: emailField,
  password: newPasswordField,
  // The frontend sends the browser's time zone: Intl.DateTimeFormat().resolvedOptions().timeZone
  timezone: z.string().refine(isValidTimeZone, 'Invalid time zone').default('UTC'),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required'),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: newPasswordField,
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'New password must be different from the current password',
    path: ['newPassword'],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

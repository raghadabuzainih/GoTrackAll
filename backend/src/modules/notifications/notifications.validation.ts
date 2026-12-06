import { z } from 'zod';

export const listNotificationsQuerySchema = z.object({
  // ?unread=true -> only unread notifications. z.stringbool() turns "true"/"false" into a boolean.
  unread: z.stringbool('unread must be true or false').optional(),
});

export type ListNotificationsQuery = z.infer<typeof listNotificationsQuerySchema>;

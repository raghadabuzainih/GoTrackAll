import type { AppNotification } from '../types/api';
import { api } from './client';

export const notificationsApi = {
  /** The newest 50 notifications (read and unread). */
  list: () => api.get<AppNotification[]>('/notifications'),
  unreadCount: () => api.get<{ count: number }>('/notifications/unread-count').then((data) => data.count),
  markRead: (id: string) => api.patch<unknown>(`/notifications/${id}/read`),
  markAllRead: () => api.patch<{ updated: number }>('/notifications/read-all'),
};

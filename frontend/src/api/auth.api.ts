// API calls for login, registration and the user's own account.
import type { ChangePasswordInput, LoginInput, RegisterInput, UpdateProfileInput, User } from '../types/api';
import { api } from './client';

type UserResponse = { user: User };
type MessageResponse = { message: string };

export const authApi = {
  /** The logged-in user (fails with 401 if not logged in). */
  me: async () => (await api.get<UserResponse>('/auth/me')).user,

  login: async (input: LoginInput) => (await api.post<UserResponse>('/auth/login', input)).user,

  register: async (input: RegisterInput) => (await api.post<UserResponse>('/auth/register', input)).user,

  logout: () => api.post<MessageResponse>('/auth/logout'),

  changePassword: (input: ChangePasswordInput) => api.patch<MessageResponse>('/auth/password', input),

  updateProfile: async (input: UpdateProfileInput) => (await api.patch<UserResponse>('/users/me', input)).user,
};

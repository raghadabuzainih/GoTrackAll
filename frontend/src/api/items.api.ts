// API calls for the seven categories.
// Lists are loaded with useFetch(xxxApi.path); these functions change data.

import type {
  Debt,
  DocumentItem,
  FoodItem,
  Medicine,
  PersonalCareProduct,
  PersonalReminder,
  Task,
} from '../types/api';
import { api } from './client';

/** create / update / remove for one category, e.g. crud<Task>('/tasks'). */
function crud<Item>(path: string) {
  return {
    path,
    create: (input: object) => api.post<Item>(path, input),
    update: (id: string, input: object) => api.patch<Item>(`${path}/${id}`, input),
    remove: (id: string) => api.delete<unknown>(`${path}/${id}`),
  };
}

export const tasksApi = {
  ...crud<Task>('/tasks'),
  complete: (id: string) => api.patch<Task>(`/tasks/${id}/complete`),
  reopen: (id: string) => api.patch<Task>(`/tasks/${id}/reopen`),
};

export const debtsApi = {
  ...crud<Debt>('/debts'),
  pay: (id: string) => api.patch<Debt>(`/debts/${id}/pay`),
  unpay: (id: string) => api.patch<Debt>(`/debts/${id}/unpay`),
};

export const documentsApi = crud<DocumentItem>('/documents');
export const personalCareApi = crud<PersonalCareProduct>('/personal-care');
export const medicinesApi = crud<Medicine>('/medicines');
export const foodApi = crud<FoodItem>('/food');
export const remindersApi = crud<PersonalReminder>('/reminders');

/** The shape shared by medicinesApi and foodApi (both are "name + expiry date" items). */
export type ExpiryItemsApi = typeof medicinesApi;

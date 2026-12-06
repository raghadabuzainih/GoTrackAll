// TypeScript types for everything the backend API sends and receives.
// Dates are "YYYY-MM-DD" strings, times are "HH:MM", timestamps are ISO strings.

// ---------- Responses and errors ----------

/** Every successful response looks like { data: ... } */
export type ApiSuccess<T> = { data: T };

/** One problem found by the backend's validation, e.g. { field: "title", message: "Task name is required" } */
export type ValidationIssue = {
  location: 'body' | 'params' | 'query';
  field: string;
  message: string;
};

/** Every error response looks like { error: { message, details? } } */
export type ApiErrorBody = {
  error: { message: string; details?: ValidationIssue[] };
};

// ---------- Users ----------

export type User = {
  id: string;
  name: string;
  email: string;
  timezone: string;
  createdAt: string;
};

export type RegisterInput = { name: string; email: string; password: string; timezone: string };
export type LoginInput = { email: string; password: string };
export type ChangePasswordInput = { currentPassword: string; newPassword: string };
export type UpdateProfileInput = { name?: string; timezone?: string };

// ---------- Categories ----------

export type ItemCategory = 'task' | 'document' | 'debt' | 'personal_care' | 'medicine' | 'food' | 'reminder';

/** Fields every item (except personal reminders) has */
type TrackedItemBase = {
  id: string;
  title: string;
  reminderDaysBefore: number;
  createdAt: string;
  updatedAt: string;
};

export type Task = TrackedItemBase & {
  description: string | null;
  deadline: string;
  completedAt: string | null;
  status: 'done' | 'not_done';
};

export type DocumentItem = TrackedItemBase & {
  issueDate: string | null;
  expiryDate: string;
};

export type DebtDirection = 'i_owe' | 'owed_to_me';

export type Debt = TrackedItemBase & {
  direction: DebtDirection;
  personName: string;
  amount: number;
  dueDate: string | null;
  completedAt: string | null;
  paymentStatus: 'paid' | 'not_paid';
};

export type PersonalCareProduct = TrackedItemBase & {
  expiryDate: string | null;
  openedDate: string | null;
  paoMonths: number | null;
  // Calculated by the backend: the earlier of the printed expiry and opened date + PAO
  effectiveExpiryDate: string | null;
  effectiveExpirySource: 'expiry_date' | 'pao' | null;
};

export type Medicine = TrackedItemBase & {
  expiryDate: string;
};

export type FoodItem = TrackedItemBase & {
  expiryDate: string;
};

export type PersonalReminder = {
  id: string;
  title: string;
  remindDate: string;
  remindTime: string | null;
  createdAt: string;
  updatedAt: string;
};

// ---------- Dashboard ----------

export type DashboardItem = {
  id: string;
  category: ItemCategory;
  title: string;
  dueDate: string;
  // Negative = overdue by that many days, 0 = today, positive = days left
  daysLeft: number;
};

export type Dashboard = {
  today: string;
  overdue: DashboardItem[];
  dueToday: DashboardItem[];
  upcoming: DashboardItem[];
};

// ---------- Notifications ----------

// Named AppNotification because "Notification" already exists in the browser
export type AppNotification = {
  id: string;
  itemId: string;
  category: ItemCategory;
  kind: 'due_soon' | 'reminder';
  dueDate: string;
  message: string;
  readAt: string | null;
  createdAt: string;
};

// The seven categories, in menu order: label, page URL and icon.
// Used by the side menu, the dashboard, the search box and notifications.

import careIcon from '../assets/icons/care.svg';
import documentsIcon from '../assets/icons/documents.svg';
import foodIcon from '../assets/icons/food.svg';
import medicineIcon from '../assets/icons/medicine.svg';
import reminderIcon from '../assets/icons/reminder.svg';
import tasksIcon from '../assets/icons/tasks.svg';
import walletIcon from '../assets/icons/wallet.svg';
import type { ItemCategory } from '../types/api';

export type CategoryInfo = {
  category: ItemCategory;
  label: string;
  path: string;
  /** URL of the category's icon (show it with <MaskIcon src={icon} />) */
  icon: string;
};

export const CATEGORIES: CategoryInfo[] = [
  { category: 'task', label: 'Tasks', path: '/tasks', icon: tasksIcon },
  { category: 'document', label: 'Documents & Renewals', path: '/documents', icon: documentsIcon },
  { category: 'debt', label: 'Debts & Payments', path: '/debts', icon: walletIcon },
  { category: 'personal_care', label: 'Personal Care', path: '/personal-care', icon: careIcon },
  { category: 'medicine', label: 'Medicines', path: '/medicines', icon: medicineIcon },
  { category: 'food', label: 'Food & Groceries', path: '/food', icon: foodIcon },
  { category: 'reminder', label: 'Personal Reminders', path: '/reminders', icon: reminderIcon },
];

/** Look up a category's info, e.g. getCategory('debt').label -> "Debts & Payments" */
export function getCategory(category: ItemCategory): CategoryInfo {
  return CATEGORIES.find((info) => info.category === category) ?? CATEGORIES[0]!;
}

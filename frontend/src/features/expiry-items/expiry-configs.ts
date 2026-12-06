// The wording for the two "name + expiry date" pages, which share one component.
import { foodApi, medicinesApi, type ExpiryItemsApi } from '../../api/items.api';

export type ExpiryPageConfig = {
  itemsApi: ExpiryItemsApi;
  title: string;
  subtitle: string;
  /** e.g. "medicine" -> "Add medicine", "Delete this medicine?" */
  noun: string;
  nounPlural: string;
  addLabel: string;
  /** "Expiring soon" = within this many days */
  soonDays: number;
  /** Badge for soon items; leave out to show "Tomorrow" / "In N days" */
  soonLabel?: string;
  /** Badge for items that are fine, e.g. "In date" or "Fresh" */
  laterLabel: string;
  columnLabel: string;
  dateLabel: string;
  cards: { tracked: [string, string]; soon: [string, string]; expired: [string, string] };
  soonTab: string;
  formSubtitle: string;
  note: { title: string; text: string };
};

export const MEDICINES_CONFIG: ExpiryPageConfig = {
  itemsApi: medicinesApi,
  title: 'Medicines',
  subtitle: 'Your medicine cabinet, in order.',
  noun: 'medicine',
  nounPlural: 'medicines',
  addLabel: 'Add medicine',
  soonDays: 30,
  soonLabel: 'Due soon',
  laterLabel: 'In date',
  columnLabel: 'MEDICINE',
  dateLabel: 'EXPIRATION',
  cards: {
    tracked: ['Medicines tracked', 'A clearer medicine cabinet'],
    soon: ['Expiring soon', 'Within the next 30 days'],
    expired: ['Expired', 'Set aside for safe disposal'],
  },
  soonTab: 'Expiring soon',
  formSubtitle: 'Track the expiration date so nothing in your cabinet goes out of date.',
  note: {
    title: 'Keep it safe',
    text: 'Check labels before use. Return expired medicines to a pharmacy or approved take-back location.',
  },
};

export const FOOD_CONFIG: ExpiryPageConfig = {
  itemsApi: foodApi,
  title: 'Food & Groceries',
  subtitle: 'Less waste. More good food.',
  noun: 'grocery',
  nounPlural: 'items',
  addLabel: 'Add grocery',
  soonDays: 7,
  laterLabel: 'Fresh',
  columnLabel: 'GROCERY',
  dateLabel: 'USE-BY DATE',
  cards: {
    tracked: ['Items in your kitchen', 'Everything you’re keeping track of'],
    soon: ['Use soon', 'A good place to start meal planning'],
    expired: ['Past their date', 'Time to clear some space'],
  },
  soonTab: 'Use soon',
  formSubtitle: 'Add the use-by date and we’ll remind you before it goes off.',
  note: {
    title: 'Tonight’s inspiration',
    text: 'Use what’s closest to its date first, and make room for something fresh.',
  },
};

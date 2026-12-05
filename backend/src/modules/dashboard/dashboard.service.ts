import { and, asc, eq, gte, isNull, lte, ne, or } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { addDays, daysBetween, todayInTimeZone } from '../../utils/dates.js';
import { itemDueDates } from '../item-dates/item-dates.schema.js';
import { trackedItems, type ItemCategory } from '../tracked-items/tracked-items.schema.js';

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

/**
 * Everything that needs attention, across all categories:
 * overdue items, items due today, and items due in the next `days` days.
 * Done tasks and paid debts are left out.
 */
export async function getDashboard(userId: string, timeZone: string, days: number): Promise<Dashboard> {
  // "Today" depends on where the user lives
  const today = todayInTimeZone(timeZone);
  const lastDay = addDays(today, days);

  const rows = await db
    .select({
      id: trackedItems.id,
      category: trackedItems.category,
      title: trackedItems.title,
      dueDate: itemDueDates.dueDate,
    })
    .from(trackedItems)
    .innerJoin(itemDueDates, eq(itemDueDates.itemId, trackedItems.id))
    .where(
      and(
        eq(trackedItems.userId, userId),
        isNull(trackedItems.completedAt),
        lte(itemDueDates.dueDate, lastDay),
        // A personal reminder in the past is simply over, not "overdue"
        or(ne(trackedItems.category, 'reminder'), gte(itemDueDates.dueDate, today)),
      ),
    )
    .orderBy(asc(itemDueDates.dueDate), asc(trackedItems.title));

  const dashboard: Dashboard = { today, overdue: [], dueToday: [], upcoming: [] };

  for (const row of rows) {
    const item: DashboardItem = { ...row, daysLeft: daysBetween(today, row.dueDate) };

    if (item.daysLeft < 0) {
      dashboard.overdue.push(item);
    } else if (item.daysLeft === 0) {
      dashboard.dueToday.push(item);
    } else {
      dashboard.upcoming.push(item);
    }
  }

  return dashboard;
}

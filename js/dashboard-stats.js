// What the dashboard shows, worked out from the saved data. Like status.js,
// these are pure functions: "today" is passed in, which makes them easy to test.

import { STATUS, groupTasksByStatus, daysBetween, getWarrantyStatus } from './status.js';

export const UPCOMING_DAYS = 30;
export const RECENT_LIMIT = 5;

// Overdue tasks, and tasks due from today up to UPCOMING_DAYS from now.
// Both lists have the earliest due date first.
export function getTasksNeedingAttention(tasks, today) {
  const groups = groupTasksByStatus(tasks, today);
  return {
    overdue: groups[STATUS.OVERDUE],
    upcoming: groups[STATUS.UPCOMING].filter(
      (task) => daysBetween(today, task.dueDate) <= UPCOMING_DAYS
    ),
  };
}

// Appliances whose warranty ends soon, the one ending first at the top.
export function getWarrantiesEndingSoon(appliances, today) {
  return appliances
    .filter((appliance) => getWarrantyStatus(appliance, today) === 'ending')
    .sort((a, b) => a.warrantyEnd.localeCompare(b.warrantyEnd));
}

// The latest repairs and completed tasks in one list, newest first. Each item
// is { type: 'repair' | 'task', date, record }.
export function getRecentActivity(tasks, repairs) {
  const items = [
    ...repairs.map((repair) => ({ type: 'repair', date: repair.repairDate, record: repair })),
    ...tasks
      .filter((task) => task.completedAt)
      .map((task) => ({ type: 'task', date: task.completedAt, record: task })),
  ];

  // Dates are "YYYY-MM-DD", so they sort correctly as text. When two share a
  // date, the one created later comes first.
  items.sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      (b.record.createdAt ?? '').localeCompare(a.record.createdAt ?? '')
  );

  return items.slice(0, RECENT_LIMIT);
}

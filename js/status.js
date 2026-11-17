// Task status logic. These are pure functions: the same input always gives
// the same output, and nothing is changed. "today" is passed in (as
// "YYYY-MM-DD") instead of being read from the clock, which makes them easy to test.

import { formatDate } from './utils.js';

export const STATUS = {
  OVERDUE: 'overdue',
  UPCOMING: 'upcoming',
  COMPLETED: 'completed',
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Turns "2026-12-01" into a whole number of days since 1970.
// Date.UTC has no daylight saving, so every day is exactly the same length.
function toDayNumber(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return Math.round(Date.UTC(year, month - 1, day) / MS_PER_DAY);
}

// How many days from "fromDate" to "toDate" (negative if toDate is earlier).
export function daysBetween(fromDate, toDate) {
  return toDayNumber(toDate) - toDayNumber(fromDate);
}

// completed -> completedAt is set
// overdue   -> not completed and the due date is before today
// upcoming  -> everything else (a task due today is still upcoming)
export function getTaskStatus(task, today) {
  if (task.completedAt) return STATUS.COMPLETED;
  return task.dueDate < today ? STATUS.OVERDUE : STATUS.UPCOMING;
}

function compareText(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

function byDueDate(a, b) {
  return compareText(a.dueDate, b.dueDate) || a.title.localeCompare(b.title);
}

function byMostRecentlyCompleted(a, b) {
  return compareText(b.completedAt, a.completedAt) || a.title.localeCompare(b.title);
}

// Splits tasks into the three groups and sorts each one.
export function groupTasksByStatus(tasks, today) {
  const groups = {
    [STATUS.OVERDUE]: [],
    [STATUS.UPCOMING]: [],
    [STATUS.COMPLETED]: [],
  };

  for (const task of tasks) {
    groups[getTaskStatus(task, today)].push(task);
  }

  groups[STATUS.OVERDUE].sort(byDueDate);
  groups[STATUS.UPCOMING].sort(byDueDate);
  groups[STATUS.COMPLETED].sort(byMostRecentlyCompleted);
  return groups;
}

// A short readable line, for example "Due 1 Dec 2026 · 3 days overdue".
export function describeDueDate(task, today) {
  const due = `Due ${formatDate(task.dueDate)}`;

  if (task.completedAt) {
    return `Completed on ${formatDate(task.completedAt)} · was due ${formatDate(task.dueDate)}`;
  }

  const days = daysBetween(today, task.dueDate); // positive = in the future

  if (days < 0) {
    const late = -days;
    return `${due} · ${late} ${late === 1 ? 'day' : 'days'} overdue`;
  }
  if (days === 0) return `${due} · today`;
  if (days === 1) return `${due} · tomorrow`;
  return `${due} · in ${days} days`;
}
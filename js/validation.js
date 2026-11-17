// Checks form input before it is saved.
// Dates arrive here in the stored "YYYY-MM-DD" format (see readDateInput).

import { getTodayString } from './utils.js';

const EARLIEST_DATE = '1900-01-01';
const LATEST_DATE = '2100-12-31';

// ---------- Shared ----------

// "2024-02-30" has the right shape but is not a real date, so we check both.
function isRealDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const [year, month, day] = text.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

// ---------- Appliances (only the name is required) ----------

const APPLIANCE_MAX_LENGTH = { name: 60, category: 40, brand: 60, model: 60 };
const OPTIONAL_TEXT_LABELS = { category: 'Category', brand: 'Brand', model: 'Model' };

// Returns { isValid, errors, values }.
// "values" holds the cleaned-up (trimmed) input, ready to be saved.
export function validateAppliance(input) {
  const values = {
    name: input.name.trim(),
    category: input.category.trim(),
    brand: input.brand.trim(),
    model: input.model.trim(),
    purchaseDate: input.purchaseDate.trim(),
  };

  const errors = {};

  if (values.name === '') {
    errors.name = 'Please give the appliance a name.';
  } else if (values.name.length > APPLIANCE_MAX_LENGTH.name) {
    errors.name = `The name must be ${APPLIANCE_MAX_LENGTH.name} characters or fewer.`;
  }

  for (const field of Object.keys(OPTIONAL_TEXT_LABELS)) {
    if (values[field].length > APPLIANCE_MAX_LENGTH[field]) {
      errors[field] = `${OPTIONAL_TEXT_LABELS[field]} must be ${APPLIANCE_MAX_LENGTH[field]} characters or fewer.`;
    }
  }

  if (values.purchaseDate !== '') {
    if (!isRealDate(values.purchaseDate)) {
      errors.purchaseDate = 'Please enter a valid date, like 17-11-2026.';
    } else if (values.purchaseDate > getTodayString()) {
      // "YYYY-MM-DD" strings compare correctly as plain text.
      errors.purchaseDate = 'The purchase date cannot be in the future.';
    } else if (values.purchaseDate < EARLIEST_DATE) {
      errors.purchaseDate = 'That date looks too far in the past.';
    }
  }

  return { isValid: Object.keys(errors).length === 0, errors, values };
}

// ---------- Maintenance tasks ----------

const TASK_MAX_LENGTH = { title: 80, description: 500 };

// applianceIds: the ids of the appliances that currently exist.
// input.completedAt is only given when editing a task that is already completed.
// Returns { isValid, errors, values }.
export function validateTask(input, applianceIds) {
  const values = {
    applianceId: input.applianceId,
    title: input.title.trim(),
    description: input.description.trim(),
    dueDate: input.dueDate.trim(),
  };

  const errors = {};

  if (!applianceIds.includes(values.applianceId)) {
    errors.applianceId = 'Please choose an appliance.';
  }

  if (values.title === '') {
    errors.title = 'Please give the task a title.';
  } else if (values.title.length > TASK_MAX_LENGTH.title) {
    errors.title = `The title must be ${TASK_MAX_LENGTH.title} characters or fewer.`;
  }

  if (values.description.length > TASK_MAX_LENGTH.description) {
    errors.description = `The description must be ${TASK_MAX_LENGTH.description} characters or fewer.`;
  }

  // Past due dates are allowed: a task you forgot to log simply shows up as overdue.
  if (values.dueDate === '') {
    errors.dueDate = 'Please enter a due date, like 17-11-2026.';
  } else if (!isRealDate(values.dueDate)) {
    errors.dueDate = 'Please enter a valid date, like 17-11-2026.';
  } else if (values.dueDate < EARLIEST_DATE) {
    errors.dueDate = 'That date looks too far in the past.';
  } else if (values.dueDate > LATEST_DATE) {
    errors.dueDate = 'That date is too far in the future.';
  }

  if (input.completedAt !== undefined) {
    values.completedAt = input.completedAt.trim();

    if (values.completedAt === '') {
      errors.completedAt = 'Please enter the completion date, or reopen the task instead.';
    } else if (!isRealDate(values.completedAt)) {
      errors.completedAt = 'Please enter a valid date, like 17-11-2026.';
    } else if (values.completedAt > getTodayString()) {
      errors.completedAt = 'The completion date cannot be in the future.';
    } else if (values.completedAt < EARLIEST_DATE) {
      errors.completedAt = 'That date looks too far in the past.';
    }
  }

  return { isValid: Object.keys(errors).length === 0, errors, values };
}
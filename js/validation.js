// Checks form input before it is saved.
// Dates arrive here in the stored "YYYY-MM-DD" format (see readDateInput).

import { getTodayString } from './utils.js';

const EARLIEST_DATE = '1900-01-01';
const LATEST_DATE = '2100-12-31';

// ---------- Shared ----------

// "2024-02-30" has the right shape but is not a real date, so we check both.
export function isRealDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const [year, month, day] = text.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

// ---------- Money ----------

const MAX_COST_CENTS = 100000000; // 1,000,000.00 euros

// Turns text like "12.50", "12,50" or "€ 12" into whole cents.
// Returns:
//   { valid: true, cents: 1250 }   for a money amount
//   { valid: true, cents: null }   for empty text (no cost recorded)
//   { valid: false }               for anything else
export function parseCost(text) {
  const cleaned = text.replace(/[€\s]/g, ''); // drop euro signs and spaces
  if (cleaned === '') return { valid: true, cents: null };

  // digits, then optionally a dot or comma and one or two more digits
  const match = cleaned.match(/^(\d+)(?:[.,](\d{1,2}))?$/);
  if (!match) return { valid: false };

  const euros = Number(match[1]);
  const cents = Number((match[2] ?? '').padEnd(2, '0')); // "5" -> "50"
  return { valid: true, cents: euros * 100 + cents };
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
    warrantyEnd: (input.warrantyEnd ?? '').trim(), // optional, may be in the past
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

  if (values.warrantyEnd !== '') {
    if (!isRealDate(values.warrantyEnd)) {
      errors.warrantyEnd = 'Please enter a valid date, like 17-11-2026.';
    } else if (values.warrantyEnd < EARLIEST_DATE || values.warrantyEnd > '2100-12-31') {
      errors.warrantyEnd = 'That year looks wrong. Please check it.';
    } else if (isRealDate(values.purchaseDate) && values.warrantyEnd < values.purchaseDate) {
      errors.warrantyEnd = 'The warranty cannot end before the purchase date.';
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
    repeatMonths: null, // does not repeat
  };

  const errors = {};

  if (!applianceIds.includes(values.applianceId)) {
    errors.applianceId = 'Please choose an appliance.';
  }

  const repeat = (input.repeatMonths ?? '').trim();
  if (repeat !== '') {
    const months = Number(repeat);
    if (/^\d+$/.test(repeat) && months >= 1 && months <= 120) {
      values.repeatMonths = months;
    } else {
      errors.repeatMonths = 'Enter a whole number of months from 1 to 120, or leave it empty.';
    }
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

// ---------- Repairs ----------

const REPAIR_MAX_LENGTH = { problem: 100, troubleshooting: 1000 };

// applianceIds: the ids of the appliances that currently exist.
// input.cost is the raw text from the cost box; values.cost is whole cents or null.
// Returns { isValid, errors, values }.
export function validateRepair(input, applianceIds) {
  const values = {
    applianceId: input.applianceId,
    problem: input.problem.trim(),
    troubleshooting: input.troubleshooting.trim(),
    repairDate: input.repairDate.trim(),
    cost: null,
  };

  const errors = {};

  if (!applianceIds.includes(values.applianceId)) {
    errors.applianceId = 'Please choose an appliance.';
  }

  if (values.problem === '') {
    errors.problem = 'Please describe the problem in a few words.';
  } else if (values.problem.length > REPAIR_MAX_LENGTH.problem) {
    errors.problem = `The problem must be ${REPAIR_MAX_LENGTH.problem} characters or fewer.`;
  }

  if (values.troubleshooting.length > REPAIR_MAX_LENGTH.troubleshooting) {
    errors.troubleshooting = `The notes must be ${REPAIR_MAX_LENGTH.troubleshooting} characters or fewer.`;
  }

  if (values.repairDate === '') {
    errors.repairDate = 'Please enter the repair date, like 17-11-2026.';
  } else if (!isRealDate(values.repairDate)) {
    errors.repairDate = 'Please enter a valid date, like 17-11-2026.';
  } else if (values.repairDate > getTodayString()) {
    errors.repairDate = 'The repair date cannot be in the future.';
  } else if (values.repairDate < EARLIEST_DATE) {
    errors.repairDate = 'That date looks too far in the past.';
  }

  // The cost is optional. Empty means "not recorded" (null); 0 means "free".
  const cost = parseCost(input.cost);
  if (!cost.valid) {
    errors.cost = 'Please enter the cost as a number like 12.50 (no negative values).';
  } else if (cost.cents !== null && cost.cents > MAX_COST_CENTS) {
    errors.cost = 'That cost looks too high.';
  } else {
    values.cost = cost.cents;
  }

  return { isValid: Object.keys(errors).length === 0, errors, values };
}
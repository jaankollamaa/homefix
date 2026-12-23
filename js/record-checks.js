// Checks saved records before the app uses them. These are pure functions: the
// input is not changed, and a cleaned-up copy is returned.
//
// - A record missing a value it cannot work without is left out ("removed").
// - A damaged optional value is emptied and the record is kept ("cleared").
// - A missing optional value is not damage: it is simply filled in as empty.

import { isRealDate } from './validation.js';

function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFilledText(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function isDate(value) {
  return typeof value === 'string' && isRealDate(value);
}

const isText = (value) => typeof value === 'string';

// Each optional field: [name, value used when empty, test for a good value].
const APPLIANCE_OPTIONAL = [
  ['category', '', isText],
  ['brand', '', isText],
  ['model', '', isText],
  ['purchaseDate', '', (v) => v === '' || isDate(v)],
  ['warrantyEnd', '', (v) => v === '' || isDate(v)],
  ['createdAt', '', isText],
];

const TASK_OPTIONAL = [
  ['description', '', isText],
  ['completedAt', null, (v) => v === null || isDate(v)],
  ['repeatMonths', null, (v) => v === null || (Number.isInteger(v) && v >= 1 && v <= 120)],
  ['createdAt', '', isText],
];

const REPAIR_OPTIONAL = [
  ['troubleshooting', '', isText],
  ['cost', null, (v) => v === null || (Number.isSafeInteger(v) && v >= 0)],
  ['createdAt', '', isText],
];

// Keeps the records that pass "isUsable" and repairs their optional values.
function checkList(records, isUsable, optionalFields, problems) {
  const kept = [];

  for (const record of records) {
    if (!isObject(record) || !isFilledText(record.id) || !isUsable(record)) {
      problems.removed++;
      continue;
    }

    const copy = { ...record };
    for (const [field, empty, isGood] of optionalFields) {
      if (copy[field] === undefined) {
        copy[field] = empty;
      } else if (!isGood(copy[field])) {
        copy[field] = empty;
        problems.cleared++;
      }
    }
    kept.push(copy);
  }

  return kept;
}

// "data" must have the three lists. Returns { data, problems }.
export function checkData(data) {
  const problems = { removed: 0, cleared: 0 };

  const appliances = checkList(
    data.appliances,
    (a) => isFilledText(a.name),
    APPLIANCE_OPTIONAL,
    problems
  );

  // Tasks and repairs must belong to an appliance that survived the check.
  const applianceIds = new Set(appliances.map((a) => a.id));

  const tasks = checkList(
    data.tasks,
    (t) => applianceIds.has(t.applianceId) && isFilledText(t.title) && isDate(t.dueDate),
    TASK_OPTIONAL,
    problems
  );

  const repairs = checkList(
    data.repairs,
    (r) => applianceIds.has(r.applianceId) && isFilledText(r.problem) && isDate(r.repairDate),
    REPAIR_OPTIONAL,
    problems
  );

  return { data: { ...data, appliances, tasks, repairs }, problems };
}

// The export file: all records as one piece of text, and reading it back.
// Pure functions. An imported file is accepted only if every record is intact.

import { checkData } from './record-checks.js';

const APP_NAME = 'HomeFix';
const LISTS = ['appliances', 'tasks', 'repairs'];

export function createBackupText(data) {
  const { appliances, tasks, repairs } = data;
  return JSON.stringify({ app: APP_NAME, version: 1, appliances, tasks, repairs }, null, 2);
}

// Returns { data } when the text is a usable export file, otherwise { error }.
export function readBackupText(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { error: 'That file is not a HomeFix export.' };
  }

  if (parsed?.app !== APP_NAME || !LISTS.every((name) => Array.isArray(parsed[name]))) {
    return { error: 'That file is not a HomeFix export.' };
  }
  if (parsed.version !== 1) {
    return { error: 'That file was made by a different version of HomeFix.' };
  }

  const { data, problems } = checkData(parsed);
  // Two records with the same id could not be edited or deleted separately.
  const repeated = LISTS.some(
    (name) => new Set(data[name].map((record) => record.id)).size !== data[name].length
  );

  if (problems.removed > 0 || problems.cleared > 0 || repeated) {
    return { error: 'That file is damaged, so nothing was imported.' };
  }

  const { appliances, tasks, repairs } = data;
  return { data: { version: 1, appliances, tasks, repairs } };
}

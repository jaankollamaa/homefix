// Storage layer: the only file that talks to LocalStorage.
// It loads and saves one data object, and checks it on the way in.

import { checkData } from './record-checks.js';

const STORAGE_KEY = 'homefix-data';
const BACKUP_KEY = 'homefix-data-corrupted-backup';
const DATA_VERSION = 1;

function createEmptyData() {
  return { version: DATA_VERSION, appliances: [], tasks: [], repairs: [] };
}

function hasValidShape(data) {
  return (
    typeof data === 'object' &&
    data !== null &&
    Array.isArray(data.appliances) &&
    Array.isArray(data.tasks) &&
    Array.isArray(data.repairs)
  );
}

// Turns the saved text into usable data.
// "damaged" means something in the text would be lost if it were overwritten.
function readText(rawText) {
  try {
    const parsed = JSON.parse(rawText); // throws an error if the text is not valid JSON
    if (hasValidShape(parsed)) {
      const { data, problems } = checkData(parsed);
      const damaged = problems.removed > 0 || problems.cleared > 0;
      return { data, problems, damaged, readable: true };
    }
  } catch {
    // Not valid JSON: handled below.
  }
  return { data: createEmptyData(), damaged: true, readable: false };
}

// Keeps a copy of damaged text before a save can overwrite it. Every different
// copy gets its own key, so a later problem never replaces an earlier backup.
// Returns true if a copy is safely stored.
function backUp(rawText) {
  try {
    for (let number = 1; ; number++) {
      const key = number === 1 ? BACKUP_KEY : `${BACKUP_KEY}-${number}`;
      const existing = localStorage.getItem(key);
      if (existing === rawText) return true; // already backed up
      if (existing === null) {
        localStorage.setItem(key, rawText);
        return true;
      }
    }
  } catch {
    return false;
  }
}

// ---------- Warning for the user ----------

// The latest problem found, as a sentence to show on screen. It is remembered
// until the page is reloaded, even after a save has replaced the damaged data.
let warning = null;
let warningListener = () => {};

// "listener" is called whenever a new problem is found.
export function onDataWarning(listener) {
  warningListener = listener;
}

export function getDataWarning() {
  return warning;
}

function warn(text) {
  if (warning === text) return;
  console.warn(`HomeFix: ${text}`);
  warning = text;
  warningListener();
}

function count(number, word) {
  return `${number} ${word}${number === 1 ? '' : 's'}`;
}

function describeDamage({ readable, problems }, backedUp) {
  let text = 'Your saved data could not be read.';
  if (readable) {
    const found = [];
    if (problems.removed) found.push(`${count(problems.removed, 'record')} left out`);
    if (problems.cleared) found.push(`${count(problems.cleared, 'value')} cleared`);
    text = `Some saved data was damaged: ${found.join(', ')}.`;
  }
  return backedUp
    ? `${text} A copy of the original data is kept in this browser.`
    : `${text} A backup copy could not be made, so changes cannot be saved.`;
}

// ---------- Loading and saving ----------

export function loadData() {
  let rawText;
  try {
    rawText = localStorage.getItem(STORAGE_KEY);
  } catch {
    warn('This browser is blocking storage, so your data cannot be loaded or saved.');
    return createEmptyData();
  }

  if (rawText === null) {
    return createEmptyData(); // first visit: nothing saved yet
  }

  const result = readText(rawText);
  if (result.damaged) {
    warn(describeDamage(result, backUp(rawText)));
  }
  return result.data;
}

// Returns true if the data was saved, false if something went wrong
// (for example storage is full or blocked by the browser).
export function saveData(data) {
  try {
    // Never overwrite damaged data that has no backup.
    const current = localStorage.getItem(STORAGE_KEY);
    if (current !== null && readText(current).damaged && !backUp(current)) {
      return false;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('HomeFix: could not save data.', error);
    return false;
  }
}

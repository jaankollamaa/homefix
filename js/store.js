// Data layer: the one place where data is added, changed and removed.
// Views never touch LocalStorage directly; they call these functions.

import { loadData, saveData } from './storage.js';
import { generateId } from './utils.js';
import { addMonths } from './status.js';

// Nothing is cached here: every read and every change starts from what is saved
// right now. Another open tab may have changed it, and saving an old copy would
// silently erase that tab's changes.

// Saves a new version of the data. If saving fails we throw an error, so the
// screen never shows something that was not really saved.
function commit(newData) {
  if (!saveData(newData)) {
    throw new Error(
      'Could not save your data. Your browser’s storage may be full or blocked.'
    );
  }
}

// Stops an edit of a record that no longer exists (deleted in another tab),
// which would otherwise look successful while saving nothing.
function requireExisting(records, id, name) {
  if (!records.some((record) => record.id === id)) {
    throw new Error(`That ${name} no longer exists. It may have been deleted in another tab.`);
  }
}

// ---------- Everything at once (export and import) ----------

export function getAllData() {
  return loadData();
}

// "data" must already be checked (see readBackupText in backup.js).
export function replaceAllData(data) {
  commit(data);
}

// ---------- Appliances ----------

// Returns the saved appliances. Treat the result as read-only.
export function getAppliances() {
  return loadData().appliances;
}

// "fields" must already be validated (see validation.js).
export function addAppliance(fields) {
  const data = loadData();
  const appliance = {
    id: generateId(),
    ...fields,
    createdAt: new Date().toISOString(),
  };
  commit({ ...data, appliances: [...data.appliances, appliance] });
  return appliance;
}

export function updateAppliance(id, fields) {
  const data = loadData();
  requireExisting(data.appliances, id, 'appliance');
  const appliances = data.appliances.map((appliance) =>
    appliance.id === id ? { ...appliance, ...fields } : appliance
  );
  commit({ ...data, appliances });
}

// Removes the appliance together with its maintenance tasks and repairs,
// so no record is left pointing at an appliance that no longer exists.
export function deleteAppliance(id) {
  const data = loadData();
  commit({
    ...data,
    appliances: data.appliances.filter((appliance) => appliance.id !== id),
    tasks: data.tasks.filter((task) => task.applianceId !== id),
    repairs: data.repairs.filter((repair) => repair.applianceId !== id),
  });
}

// A task or repair must always belong to an appliance that exists. The forms
// only offer existing appliances, but the data layer checks too, so the rule
// never depends on the screen (for example if another tab deleted the appliance).
function requireExistingAppliance(data, applianceId) {
  if (!data.appliances.some((appliance) => appliance.id === applianceId)) {
    throw new Error('That appliance no longer exists. Please choose another one.');
  }
}

// ---------- Maintenance tasks ----------

// Returns the saved tasks. Treat the result as read-only.
export function getTasks() {
  return loadData().tasks;
}

export function addTask(fields) {
  const data = loadData();
  requireExistingAppliance(data, fields.applianceId);
  const task = {
    id: generateId(),
    ...fields,
    completedAt: null, // a new task is never completed yet
    createdAt: new Date().toISOString(),
  };
  commit({ ...data, tasks: [...data.tasks, task] });
  return task;
}

export function updateTask(id, fields) {
  const data = loadData();
  requireExisting(data.tasks, id, 'task');
  if (fields.applianceId !== undefined) {
    requireExistingAppliance(data, fields.applianceId);
  }
  const tasks = data.tasks.map((task) =>
    task.id === id ? { ...task, ...fields } : task
  );
  commit({ ...data, tasks });
}

// completedAt is a "YYYY-MM-DD" date to complete the task, or null to reopen it.
export function setTaskCompleted(id, completedAt) {
  const data = loadData();
  requireExisting(data.tasks, id, 'task');
  const current = data.tasks.find((task) => task.id === id);
  const completed = { ...current, completedAt };

  // Completing a repeating task schedules the next one, counted from the day it
  // was done. It is not created twice: the finished task remembers its
  // successor, so reopening and completing it again adds nothing.
  let next = null;
  const hasNext = data.tasks.some((task) => task.id === current.nextTaskId);
  if (completedAt && current.repeatMonths && !hasNext) {
    const { nextTaskId, ...copied } = current;
    next = {
      ...copied,
      id: generateId(),
      dueDate: addMonths(completedAt, current.repeatMonths),
      completedAt: null,
      createdAt: new Date().toISOString(),
    };
    completed.nextTaskId = next.id;
  }

  const tasks = data.tasks.map((task) => (task.id === id ? completed : task));
  commit({ ...data, tasks: next ? [...tasks, next] : tasks });
  return next; // null if no new task was created
}

export function deleteTask(id) {
  const data = loadData();
  commit({ ...data, tasks: data.tasks.filter((task) => task.id !== id) });
}

// ---------- Repairs ----------

// Returns the saved repairs. Treat the result as read-only.
export function getRepairs() {
  return loadData().repairs;
}

// "fields" must already be validated (see validateRepair).
export function addRepair(fields) {
  const data = loadData();
  requireExistingAppliance(data, fields.applianceId);
  const repair = {
    id: generateId(),
    ...fields,
    createdAt: new Date().toISOString(),
  };
  commit({ ...data, repairs: [...data.repairs, repair] });
  return repair;
}

export function updateRepair(id, fields) {
  const data = loadData();
  requireExisting(data.repairs, id, 'repair');
  if (fields.applianceId !== undefined) {
    requireExistingAppliance(data, fields.applianceId);
  }
  const repairs = data.repairs.map((repair) =>
    repair.id === id ? { ...repair, ...fields } : repair
  );
  commit({ ...data, repairs });
}

export function deleteRepair(id) {
  const data = loadData();
  commit({ ...data, repairs: data.repairs.filter((repair) => repair.id !== id) });
}
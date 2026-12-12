// Data layer: the one place where data is added, changed and removed.
// Views never touch LocalStorage directly; they call these functions.

import { loadData, saveData } from './storage.js';
import { generateId } from './utils.js';

let data = loadData(); // loaded once, when the app starts

// Saves a new version of the data. If saving fails we throw an error and keep
// the old data, so the screen never shows something that was not really saved.
function commit(newData) {
  if (!saveData(newData)) {
    throw new Error(
      'Could not save your data. Your browser’s storage may be full or blocked.'
    );
  }
  data = newData;
}

// ---------- Appliances ----------

// Returns the saved appliances. Treat the result as read-only.
export function getAppliances() {
  return data.appliances;
}

// "fields" must already be validated (see validation.js).
export function addAppliance(fields) {
  const appliance = {
    id: generateId(),
    ...fields,
    createdAt: new Date().toISOString(),
  };
  commit({ ...data, appliances: [...data.appliances, appliance] });
  return appliance;
}

export function updateAppliance(id, fields) {
  const appliances = data.appliances.map((appliance) =>
    appliance.id === id ? { ...appliance, ...fields } : appliance
  );
  commit({ ...data, appliances });
}

// Removes the appliance together with its maintenance tasks and repairs,
// so no record is left pointing at an appliance that no longer exists.
export function deleteAppliance(id) {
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
function requireExistingAppliance(applianceId) {
  if (!data.appliances.some((appliance) => appliance.id === applianceId)) {
    throw new Error('That appliance no longer exists. Please choose another one.');
  }
}

// ---------- Maintenance tasks ----------

// Returns the saved tasks. Treat the result as read-only.
export function getTasks() {
  return data.tasks;
}

export function addTask(fields) {
  requireExistingAppliance(fields.applianceId);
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
  if (fields.applianceId !== undefined) {
    requireExistingAppliance(fields.applianceId);
  }
  const tasks = data.tasks.map((task) =>
    task.id === id ? { ...task, ...fields } : task
  );
  commit({ ...data, tasks });
}

// completedAt is a "YYYY-MM-DD" date to complete the task, or null to reopen it.
export function setTaskCompleted(id, completedAt) {
  const tasks = data.tasks.map((task) =>
    task.id === id ? { ...task, completedAt } : task
  );
  commit({ ...data, tasks });
}

export function deleteTask(id) {
  commit({ ...data, tasks: data.tasks.filter((task) => task.id !== id) });
}

// ---------- Repairs ----------

// Returns the saved repairs. Treat the result as read-only.
export function getRepairs() {
  return data.repairs;
}

// "fields" must already be validated (see validateRepair).
export function addRepair(fields) {
  requireExistingAppliance(fields.applianceId);
  const repair = {
    id: generateId(),
    ...fields,
    createdAt: new Date().toISOString(),
  };
  commit({ ...data, repairs: [...data.repairs, repair] });
  return repair;
}

export function updateRepair(id, fields) {
  if (fields.applianceId !== undefined) {
    requireExistingAppliance(fields.applianceId);
  }
  const repairs = data.repairs.map((repair) =>
    repair.id === id ? { ...repair, ...fields } : repair
  );
  commit({ ...data, repairs });
}

export function deleteRepair(id) {
  commit({ ...data, repairs: data.repairs.filter((repair) => repair.id !== id) });
}
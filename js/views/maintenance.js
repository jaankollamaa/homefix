import {
  getAppliances,
  getTasks,
  addTask,
  updateTask,
  setTaskCompleted,
  deleteTask,
} from '../store.js';
import { validateTask } from '../validation.js';
import { STATUS, groupTasksByStatus, describeDueDate, describeRepeat } from '../status.js';
import {
  createField,
  createTextInput,
  createDateInput,
  readDateInput,
  createMessage,
  clearErrors,
  showErrors,
  rememberValues,
  hasChanges,
  confirmDiscard,
  fillApplianceSelect,
  createApplianceFilter,
  createNoResults,
} from '../form-helpers.js';
import { ofAppliance } from '../filters.js';
import { openConfirmDialog } from '../dialog.js';
import { el, getTodayString, formatDate } from '../utils.js';

// ---------- View state ----------
let pageContainer = null;
let editingId = null; // id of the task being edited, or null when adding a new one
let formOpen = false;
let formNode = null; // the open form, kept so a redraw does not wipe what was typed
let message = null; // { type: 'success' | 'error', text }
let filterId = ''; // show only this appliance's tasks; empty shows all

// Maps validation error names to form field ids.
const FIELD_IDS = {
  applianceId: 'task-appliance',
  title: 'task-title',
  dueDate: 'task-due-date',
  description: 'task-description',
  completedAt: 'task-completed-at',
  repeatMonths: 'task-repeat',
};

const GROUP_ORDER = [STATUS.OVERDUE, STATUS.UPCOMING, STATUS.COMPLETED];
const GROUP_TITLES = {
  [STATUS.OVERDUE]: 'Overdue',
  [STATUS.UPCOMING]: 'Upcoming',
  [STATUS.COMPLETED]: 'Completed',
};

export function render(container) {
  pageContainer = container;
  editingId = null;
  formOpen = false;
  message = null;
  filterId = '';
  draw();
}

// Rebuilds the whole page from the current data and state.
function draw() {
  const hasAppliances = getAppliances().length > 0;
  const parts = [buildHeader(hasAppliances)];

  if (message) parts.push(createMessage(message));
  if (!formOpen) formNode = null;

  if (!hasAppliances) {
    parts.push(buildNoAppliancesCard());
  } else {
    if (formOpen) parts.push(currentForm());
    const results = el('div', 'results');
    const showResults = () => results.replaceChildren(...buildList());
    showResults();
    if (getTasks().length > 0) parts.push(buildFilter(showResults));
    parts.push(results);
  }

  pageContainer.replaceChildren(...parts);
}

function buildFilter(onChange) {
  const select = createApplianceFilter(getAppliances(), filterId);
  filterId = select.value; // the chosen appliance may have been deleted
  select.addEventListener('change', () => {
    filterId = select.value;
    onChange();
  });

  const bar = el('div', 'filter-bar');
  bar.append(createField('task-filter', 'Show appliance', select));
  return bar;
}

function currentForm() {
  if (!formNode) {
    formNode = buildForm();
    rememberValues(formNode);
  } else {
    // Appliances may have been added or removed in another tab since.
    fillApplianceSelect(formNode.querySelector('#task-appliance'), getAppliances());
  }
  return formNode;
}

function focusElement(selector) {
  const node = pageContainer.querySelector(selector);
  if (node) node.focus();
}

function openForm(id = null) {
  // Another tab may have deleted the record since this page was drawn.
  if (id !== null && !getTasks().some((record) => record.id === id)) {
    message = { type: 'error', text: 'That task no longer exists.' };
    draw();
    return;
  }

  if (formOpen) {
    // Already editing this record: keep what has been typed.
    if (id === editingId) {
      focusElement('#task-appliance');
      return;
    }
    if (hasChanges(formNode)) {
      const open = getTasks().find((record) => record.id === editingId);
      confirmDiscard(pageContainer, open?.title ?? 'New task', () => showForm(id));
      return;
    }
  }

  showForm(id);
}

function showForm(id) {
  editingId = id;
  formOpen = true;
  formNode = null; // build a fresh form
  message = null;
  draw();
  focusElement('#task-appliance');
}

function closeForm() {
  editingId = null;
  formOpen = false;
  draw();
  focusElement('#add-task-button');
}

// ---------- Header ----------

function buildHeader(hasAppliances) {
  const header = el('header', 'page-header page-header-row');

  const titleBlock = el('div');
  titleBlock.append(
    el('h1', '', 'Maintenance'),
    el('p', 'page-subtitle', 'Upcoming, overdue and completed tasks.')
  );
  header.append(titleBlock);

  // Without appliances there is nothing to attach a task to. While a form is
  // open the button is hidden: clicking it would rebuild the form and wipe
  // whatever has been typed so far.
  if (hasAppliances && !formOpen) {
    const addButton = el('button', 'btn btn-primary', 'Add task');
    addButton.type = 'button';
    addButton.id = 'add-task-button';
    addButton.addEventListener('click', () => openForm());
    header.append(addButton);
  }

  return header;
}

function buildNoAppliancesCard() {
  const card = el('section', 'card');
  const text = el('p', 'empty-state');

  const link = el('a', '', 'My Appliances');
  link.href = '#appliances';

  text.append(
    'You need at least one appliance before you can create maintenance tasks. Go to ',
    link,
    ' to add one.'
  );
  card.append(text);
  return card;
}

// ---------- Form ----------

function buildForm() {
  // When adding, editingId is null and nothing matches, so "existing" is null.
  const existing = getTasks().find((task) => task.id === editingId) ?? null;

  const form = el('form', 'card form-card');
  form.noValidate = true; // we show our own, clearer error messages
  form.setAttribute('aria-labelledby', 'task-form-title');

  const heading = el('h2', '', existing ? 'Edit task' : 'Add task');
  heading.id = 'task-form-title';

  // Inputs
  const applianceSelect = el('select');
  fillApplianceSelect(applianceSelect, getAppliances());
  applianceSelect.value = existing?.applianceId ?? '';

  const titleInput = createTextInput(existing?.title, 80);
  const dueInput = createDateInput(existing?.dueDate);

  const repeatInput = createTextInput(String(existing?.repeatMonths ?? ''), 3);
  repeatInput.inputMode = 'numeric';

  const descriptionInput = el('textarea');
  descriptionInput.rows = 3;
  descriptionInput.maxLength = 500;
  descriptionInput.value = existing?.description ?? '';

  // Only a task that is already completed has a completion date to correct.
  let completedInput = null;
  if (existing && existing.completedAt) {
    completedInput = createDateInput(existing.completedAt);
  }

  // Layout
  const descriptionField = createField('task-description', 'Description', descriptionInput);
  descriptionField.classList.add('field-wide');

  const grid = el('div', 'form-grid');
  grid.append(
    createField('task-appliance', 'Appliance *', applianceSelect),
    createField('task-title', 'Title *', titleInput),
    createField('task-due-date', 'Due date (dd-mm-yyyy) *', dueInput),
    createField('task-repeat', 'Repeat every (months)', repeatInput)
  );
  if (completedInput) {
    grid.append(
      createField('task-completed-at', 'Completed on (dd-mm-yyyy) *', completedInput)
    );
  }
  grid.append(descriptionField);

  const hint = el('p', 'form-hint', '* required. Leave “Repeat every” empty for a task you only do once.');

  const formError = el('p', 'message message-error');
  formError.setAttribute('role', 'alert');
  formError.hidden = true;

  const actions = el('div', 'form-actions');
  const saveButton = el('button', 'btn btn-primary', existing ? 'Save changes' : 'Save task');
  saveButton.type = 'submit';
  const cancelButton = el('button', 'btn btn-secondary', 'Cancel');
  cancelButton.type = 'button';
  cancelButton.addEventListener('click', closeForm);
  actions.append(saveButton, cancelButton);

  form.append(heading, grid, hint, formError, actions);

  form.addEventListener('submit', (event) => {
    event.preventDefault(); // stop the browser from reloading the page
    clearErrors(form);
    formError.hidden = true;

    const input = {
      applianceId: applianceSelect.value,
      title: titleInput.value,
      description: descriptionInput.value,
      dueDate: readDateInput(dueInput),
      repeatMonths: repeatInput.value,
    };
    if (completedInput) input.completedAt = readDateInput(completedInput);

    const result = validateTask(input, getAppliances().map((appliance) => appliance.id));

    if (!result.isValid) {
      showErrors(form, result.errors, FIELD_IDS);
      return;
    }

    try {
      if (existing) {
        updateTask(existing.id, result.values);
        message = { type: 'success', text: `Updated “${result.values.title}”.` };
      } else {
        addTask(result.values);
        message = { type: 'success', text: `Added “${result.values.title}”.` };
      }
    } catch (error) {
      // Keep the form open (and the typed input) so nothing is lost.
      formError.textContent = error.message;
      formError.hidden = false;
      return;
    }

    editingId = null;
    formOpen = false;
    filterId = ''; // so the saved record is not hidden by the filter
    draw();
    focusElement('#add-task-button');
  });

  return form;
}

// ---------- Task list ----------

// Returns an array of page elements: one window per non-empty group.
function buildList() {
  const tasks = getTasks();

  if (tasks.length === 0) {
    const card = el('section', 'card');
    card.append(
      el(
        'p',
        'empty-state',
        'No maintenance tasks yet. Choose “Add task” to schedule your first one.'
      )
    );
    return [card];
  }

  const shown = ofAppliance(tasks, filterId);
  if (shown.length === 0) return [createNoResults('No tasks for this appliance.')];

  const today = getTodayString(); // calculated on every redraw, so statuses are never stale
  const groups = groupTasksByStatus(shown, today);
  const applianceNames = new Map(getAppliances().map((a) => [a.id, a.name]));

  return GROUP_ORDER.filter((status) => groups[status].length > 0).map((status) =>
    buildGroup(status, groups[status], today, applianceNames)
  );
}

function buildGroup(status, tasks, today, applianceNames) {
  const card = el('section', `card task-group task-group-${status}`);
  card.append(el('h2', '', `${GROUP_TITLES[status]} (${tasks.length})`));

  const list = el('ul', 'task-list');
  tasks.forEach((task) => list.append(buildTask(task, status, today, applianceNames)));
  card.append(list);
  return card;
}

function buildTask(task, status, today, applianceNames) {
  const item = el('li', 'task');

  const head = el('div', 'task-head');
  head.append(
    el('span', `status-badge status-${status}`, GROUP_TITLES[status]),
    el('h3', 'task-title', task.title)
  );
  item.append(head);

  const applianceName = applianceNames.get(task.applianceId) ?? 'Unknown appliance';
  item.append(
    el(
      'p',
      status === STATUS.OVERDUE ? 'task-meta task-meta-overdue' : 'task-meta',
      [applianceName, describeDueDate(task, today), describeRepeat(task)].filter(Boolean).join(' · ')
    )
  );

  if (task.description) {
    item.append(el('p', 'task-description', task.description));
  }

  const actions = el('div', 'task-actions');

  if (status === STATUS.COMPLETED) {
    const reopenButton = el('button', 'btn btn-secondary', 'Reopen');
    reopenButton.type = 'button';
    reopenButton.setAttribute('aria-label', `Reopen ${task.title}`);
    reopenButton.addEventListener('click', () =>
      changeCompletion(task, null, `Reopened “${task.title}”.`)
    );
    actions.append(reopenButton);
  } else {
    const doneButton = el('button', 'btn btn-primary', 'Mark as done');
    doneButton.type = 'button';
    doneButton.setAttribute('aria-label', `Mark ${task.title} as done`);
    doneButton.addEventListener('click', () =>
      changeCompletion(task, getTodayString(), `Marked “${task.title}” as done.`)
    );
    actions.append(doneButton);
  }

  const editButton = el('button', 'btn btn-secondary', 'Edit');
  editButton.type = 'button';
  editButton.setAttribute('aria-label', `Edit ${task.title}`);
  editButton.addEventListener('click', () => openForm(task.id));

  const deleteButton = el('button', 'btn btn-outline-danger', 'Delete');
  deleteButton.type = 'button';
  deleteButton.setAttribute('aria-label', `Delete ${task.title}`);
  deleteButton.addEventListener('click', () => openDeleteDialog(task));

  actions.append(editButton, deleteButton);
  item.append(actions);
  return item;
}

// ---------- Actions ----------

// completedAt is today's date to complete a task, or null to reopen it.
function changeCompletion(task, completedAt, successText) {
  try {
    const next = setTaskCompleted(task.id, completedAt);
    const scheduled = next ? ` The next one is due ${formatDate(next.dueDate)}.` : '';
    message = { type: 'success', text: successText + scheduled };
  } catch (error) {
    message = { type: 'error', text: error.message };
  }

  // An open edit form for this task would now show outdated data.
  if (editingId === task.id) {
    editingId = null;
    formOpen = false;
  }

  draw();
  focusElement('#add-task-button');
}

function openDeleteDialog(task) {
  openConfirmDialog({
    container: pageContainer,
    title: 'Delete this task?',
    itemName: task.title,
    text: task.completedAt
      ? 'This also removes it from your maintenance history. It can’t be undone.'
      : 'This permanently removes the task and it can’t be undone.',
    cancelLabel: 'No, keep it',
    confirmLabel: 'Yes, delete it',
    onConfirm: () => {
      try {
        deleteTask(task.id);
        message = { type: 'success', text: `Deleted “${task.title}”.` };
        if (editingId === task.id) {
          editingId = null;
          formOpen = false;
        }
      } catch (error) {
        message = { type: 'error', text: error.message };
      }
      draw();
      focusElement('#add-task-button');
    },
  });
}
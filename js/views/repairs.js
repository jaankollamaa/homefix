import {
  getAppliances,
  getRepairs,
  addRepair,
  updateRepair,
  deleteRepair,
} from '../store.js';
import { validateRepair } from '../validation.js';
import {
  createField,
  createTextInput,
  createDateInput,
  readDateInput,
  createMessage,
  clearErrors,
  showErrors,
  fillApplianceSelect,
  createSearchInput,
  createApplianceFilter,
  createNoResults,
} from '../form-helpers.js';
import { matchesSearch, ofAppliance } from '../filters.js';
import { createFormController } from '../form-controller.js';
import { openConfirmDialog } from '../dialog.js';
import { el, formatDate, formatMoney, centsToInputText } from '../utils.js';

// ---------- View state ----------
let pageContainer = null;
let filterId = ''; // show only this appliance's repairs; empty shows all
let search = '';

const editor = createFormController({
  noun: 'repair',
  getRecords: getRepairs,
  getName: (record) => record.problem,
  firstField: '#repair-appliance',
  addButton: '#add-repair-button',
  container: () => pageContainer,
  draw: () => draw(),
  buildForm: (existing) => buildForm(existing),
  // Appliances may have been added or removed in another tab since.
  refreshForm: (form) => fillApplianceSelect(form.querySelector('#repair-appliance'), getAppliances()),
  onSaved: () => {
    filterId = ''; // so the saved record is not hidden by a filter or search
    search = '';
  },
});

// Maps validation error names to form field ids.
const FIELD_IDS = {
  applianceId: 'repair-appliance',
  problem: 'repair-problem',
  repairDate: 'repair-date',
  cost: 'repair-cost',
  troubleshooting: 'repair-notes',
};

export function render(container) {
  pageContainer = container;
  editor.reset();
  filterId = '';
  search = '';
  draw();
}

// Rebuilds the whole page from the current data and state.
function draw() {
  const hasAppliances = getAppliances().length > 0;
  const parts = [buildHeader(hasAppliances)];

  if (editor.message) parts.push(createMessage(editor.message));

  if (!hasAppliances) {
    parts.push(buildNoAppliancesCard());
  } else {
    if (editor.isOpen) parts.push(editor.form());
    // Typing in the search box redraws only the results, so the box keeps focus.
    const results = el('div', 'results');
    const showResults = () => results.replaceChildren(...buildList());
    showResults();
    if (getRepairs().length > 0) parts.push(buildFilters(showResults));
    parts.push(results);
  }

  pageContainer.replaceChildren(...parts);
}

function buildFilters(onChange) {
  const input = createSearchInput(search);
  input.addEventListener('input', () => {
    search = input.value;
    onChange();
  });

  const select = createApplianceFilter(getAppliances(), filterId);
  filterId = select.value; // the chosen appliance may have been deleted
  select.addEventListener('change', () => {
    filterId = select.value;
    onChange();
  });

  const bar = el('div', 'filter-bar');
  bar.append(
    createField('repair-search', 'Search problem and notes', input),
    createField('repair-filter', 'Show appliance', select)
  );
  return bar;
}

// ---------- Header ----------

function buildHeader(hasAppliances) {
  const header = el('header', 'page-header page-header-row');

  const titleBlock = el('div');
  titleBlock.append(
    el('h1', '', 'Repair History'),
    el('p', 'page-subtitle', 'Past problems, fixes and costs.')
  );
  header.append(titleBlock);

  // Without appliances there is nothing to attach a repair to. While a form is
  // open the button is hidden: clicking it would rebuild the form and wipe
  // whatever has been typed so far.
  if (hasAppliances && !editor.isOpen) {
    const addButton = el('button', 'btn btn-primary', 'Add repair');
    addButton.type = 'button';
    addButton.id = 'add-repair-button';
    addButton.addEventListener('click', () => editor.open());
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
    'You need at least one appliance before you can record a repair. Go to ',
    link,
    ' to add one.'
  );
  card.append(text);
  return card;
}

// ---------- Form ----------

// "existing" is the record being edited, or null when adding a new one.
function buildForm(existing) {
  const form = el('form', 'card form-card');
  form.noValidate = true; // we show our own, clearer error messages
  form.setAttribute('aria-labelledby', 'repair-form-title');

  const heading = el('h2', '', existing ? 'Edit repair' : 'Add repair');
  heading.id = 'repair-form-title';

  // Inputs
  const applianceSelect = el('select');
  fillApplianceSelect(applianceSelect, getAppliances());
  applianceSelect.value = existing?.applianceId ?? '';

  const problemInput = createTextInput(existing?.problem, 100);
  const dateInput = createDateInput(existing?.repairDate);

  // The cost is stored as cents; the box shows it as "12.50".
  // typeof === 'number' keeps a cost of 0 (free) different from "no cost" (null).
  const costInput = createTextInput(
    typeof existing?.cost === 'number' ? centsToInputText(existing.cost) : '',
    12
  );
  costInput.inputMode = 'decimal'; // number keyboard on phones
  costInput.placeholder = '0.00';

  const notesInput = el('textarea');
  notesInput.rows = 4;
  notesInput.maxLength = 1000;
  notesInput.value = existing?.troubleshooting ?? '';

  // Layout
  const notesField = createField(
    'repair-notes',
    'What was done (troubleshooting and repair)',
    notesInput
  );
  notesField.classList.add('field-wide');

  const grid = el('div', 'form-grid');
  grid.append(
    createField('repair-appliance', 'Appliance *', applianceSelect),
    createField('repair-problem', 'Problem *', problemInput),
    createField('repair-date', 'Repair date (dd-mm-yyyy) *', dateInput),
    createField('repair-cost', 'Cost in euros (optional)', costInput),
    notesField
  );

  const hint = el('p', 'form-hint', '* required. A repair that cost nothing can be entered as 0.');

  const formError = el('p', 'message message-error');
  formError.setAttribute('role', 'alert');
  formError.hidden = true;

  const actions = el('div', 'form-actions');
  const saveButton = el('button', 'btn btn-primary', existing ? 'Save changes' : 'Save repair');
  saveButton.type = 'submit';
  const cancelButton = el('button', 'btn btn-secondary', 'Cancel');
  cancelButton.type = 'button';
  cancelButton.addEventListener('click', editor.close);
  actions.append(saveButton, cancelButton);

  form.append(heading, grid, hint, formError, actions);

  form.addEventListener('submit', (event) => {
    event.preventDefault(); // stop the browser from reloading the page
    clearErrors(form);
    formError.hidden = true;

    const result = validateRepair(
      {
        applianceId: applianceSelect.value,
        problem: problemInput.value,
        troubleshooting: notesInput.value,
        repairDate: readDateInput(dateInput),
        cost: costInput.value,
      },
      getAppliances().map((appliance) => appliance.id)
    );

    if (!result.isValid) {
      showErrors(form, result.errors, FIELD_IDS);
      return;
    }

    editor.save(formError, () => {
      if (existing) {
        updateRepair(existing.id, result.values);
        return `Updated “${result.values.problem}”.`;
      }
      addRepair(result.values);
      return `Recorded “${result.values.problem}”.`;
    });
  });

  return form;
}

// ---------- Repair list ----------

// A "comparator" for sort(): a negative result puts a first, a positive one
// puts b first. Newest repair date first; the creation time breaks ties.
function byNewest(a, b) {
  if (a.repairDate !== b.repairDate) return a.repairDate < b.repairDate ? 1 : -1;
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
  return 0;
}

// Returns an array of page elements.
function buildList() {
  const repairs = [...getRepairs()].sort(byNewest);

  if (repairs.length === 0) {
    const card = el('section', 'card');
    card.append(
      el(
        'p',
        'empty-state',
        'No repairs recorded yet. Choose “Add repair” to log your first one.'
      )
    );
    return [card];
  }

  const shown = ofAppliance(repairs, filterId).filter((repair) =>
    matchesSearch(search, [repair.problem, repair.troubleshooting])
  );
  if (shown.length === 0) return [createNoResults('No repairs match your search.')];

  const applianceNames = new Map(getAppliances().map((a) => [a.id, a.name]));

  const list = el('section', 'repair-list');
  list.setAttribute('aria-label', 'Recorded repairs');
  shown.forEach((repair) => list.append(buildRepair(repair, applianceNames)));

  // The count and total cost describe what is shown.
  return [buildSummary(shown), list];
}

function buildStat(label, value) {
  const card = el('article', 'stat-card');
  card.append(el('p', 'stat-label', label), el('p', 'stat-value', value));
  return card;
}

// Adding whole cents is exact; "?? 0" treats a missing cost (null) as zero.
function buildSummary(repairs) {
  const totalCents = repairs.reduce((sum, repair) => sum + (repair.cost ?? 0), 0);

  const grid = el('section', 'stats-grid');
  grid.setAttribute('aria-label', 'Repair summary');
  grid.append(
    buildStat('Repairs', String(repairs.length)),
    buildStat('Total cost', formatMoney(totalCents))
  );
  return grid;
}

function buildRepair(repair, applianceNames) {
  const card = el('article', 'card repair-card');
  card.append(el('h2', '', repair.problem));

  const meta = el('div', 'repair-meta');
  meta.append(
    el('span', '', applianceNames.get(repair.applianceId) ?? 'Unknown appliance'),
    el('span', '', formatDate(repair.repairDate))
  );
  if (typeof repair.cost === 'number') {
    meta.append(el('span', 'repair-cost', formatMoney(repair.cost)));
  } else {
    meta.append(el('span', '', 'Cost not recorded'));
  }
  card.append(meta);

  if (repair.troubleshooting) {
    card.append(el('p', 'repair-notes', repair.troubleshooting));
  }

  const actions = el('div', 'card-actions');

  const editButton = el('button', 'btn btn-secondary', 'Edit');
  editButton.type = 'button';
  editButton.setAttribute('aria-label', `Edit ${repair.problem}`);
  editButton.addEventListener('click', () => editor.open(repair.id));

  const deleteButton = el('button', 'btn btn-outline-danger', 'Delete');
  deleteButton.type = 'button';
  deleteButton.setAttribute('aria-label', `Delete ${repair.problem}`);
  deleteButton.addEventListener('click', () => openDeleteDialog(repair));

  actions.append(editButton, deleteButton);
  card.append(actions);
  return card;
}

// ---------- Delete confirmation ----------

function openDeleteDialog(repair) {
  openConfirmDialog({
    container: pageContainer,
    title: 'Delete this repair record?',
    itemName: repair.problem,
    text: 'This permanently removes the record and its cost from your history. It can’t be undone.',
    cancelLabel: 'No, keep it',
    confirmLabel: 'Yes, delete it',
    onConfirm: () => {
      try {
        deleteRepair(repair.id);
        editor.say('success', `Deleted “${repair.problem}”.`);
        editor.closeIfEditing(repair.id);
      } catch (error) {
        editor.say('error', error.message);
      }
      draw();
      editor.focusAddButton();
    },
  });
}
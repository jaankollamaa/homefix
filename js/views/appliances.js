import { CATEGORIES, OTHER_CATEGORY_VALUE } from '../constants.js';
import {
  getAppliances,
  addAppliance,
  updateAppliance,
  deleteAppliance,
} from '../store.js';
import { validateAppliance } from '../validation.js';
import { el, formatDate, getTodayString } from '../utils.js';
import { getWarrantyStatus } from '../status.js';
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
  createSearchInput,
  createNoResults,
} from '../form-helpers.js';
import { matchesSearch } from '../filters.js';
import { openConfirmDialog } from '../dialog.js';

// ---------- View state ----------
let pageContainer = null;
let editingId = null; // id of the appliance being edited, or null when adding a new one
let formOpen = false;
let formNode = null; // the open form, kept so a redraw does not wipe what was typed
let message = null; // { type: 'success' | 'error', text } shown above the list
let search = '';

// Maps validation error names to form field ids.
const FIELD_IDS = {
  name: 'appliance-name',
  category: 'appliance-category',
  brand: 'appliance-brand',
  model: 'appliance-model',
  purchaseDate: 'appliance-purchase-date',
  warrantyEnd: 'appliance-warranty-end',
};

export function render(container) {
  pageContainer = container;
  editingId = null;
  formOpen = false;
  message = null;
  search = '';
  draw();
}

// Rebuilds the whole page from the current data and state.
function draw() {
  const parts = [buildHeader()];
  if (message) parts.push(createMessage(message));
  if (!formOpen) formNode = null;
  if (formOpen) parts.push(currentForm());

  // Typing in the search box redraws only the results, so the box keeps focus.
  const results = el('div', 'results');
  const showResults = () => results.replaceChildren(buildList());
  showResults();
  if (getAppliances().length > 0) parts.push(buildSearch(showResults));
  parts.push(results);

  pageContainer.replaceChildren(...parts);
}

function buildSearch(onChange) {
  const input = createSearchInput(search);
  input.addEventListener('input', () => {
    search = input.value;
    onChange();
  });

  const bar = el('div', 'filter-bar');
  bar.append(createField('appliance-search', 'Search by name, brand or model', input));
  return bar;
}

function currentForm() {
  if (!formNode) {
    formNode = buildForm();
    rememberValues(formNode);
  }
  return formNode;
}

function focusElement(selector) {
  const node = pageContainer.querySelector(selector);
  if (node) node.focus();
}

function openForm(id = null) {
  // Another tab may have deleted the record since this page was drawn.
  if (id !== null && !getAppliances().some((record) => record.id === id)) {
    message = { type: 'error', text: 'That appliance no longer exists.' };
    draw();
    return;
  }

  if (formOpen) {
    // Already editing this record: keep what has been typed.
    if (id === editingId) {
      focusElement('#appliance-name');
      return;
    }
    if (hasChanges(formNode)) {
      const open = getAppliances().find((record) => record.id === editingId);
      confirmDiscard(pageContainer, open?.name ?? 'New appliance', () => showForm(id));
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
  focusElement('#appliance-name');
}

function closeForm() {
  editingId = null;
  formOpen = false;
  draw();
  focusElement('#add-appliance-button');
}

// ---------- Header ----------

function buildHeader() {
  const header = el('header', 'page-header page-header-row');

  const titleBlock = el('div');
  titleBlock.append(
    el('h1', '', 'My Appliances'),
    el('p', 'page-subtitle', 'Everything you own, in one place.')
  );
  header.append(titleBlock);

  // While a form is open the button is hidden: clicking it would rebuild the
  // form and wipe whatever has been typed so far.
  if (!formOpen) {
    const addButton = el('button', 'btn btn-primary', 'Add appliance');
    addButton.type = 'button';
    addButton.id = 'add-appliance-button';
    addButton.addEventListener('click', () => openForm());
    header.append(addButton);
  }

  return header;
}

// ---------- Form ----------

function buildCategorySelect() {
  const select = el('select');
  select.append(new Option('Select a category (optional)', ''));
  CATEGORIES.forEach((category) => select.append(new Option(category, category)));
  select.append(new Option('Other (type your own)', OTHER_CATEGORY_VALUE));
  return select;
}

// The category is the dropdown value, or the typed text when "Other" is chosen.
function readCategory(select, customInput) {
  if (select.value !== OTHER_CATEGORY_VALUE) return select.value;
  return customInput.value.trim() || 'Other';
}

function buildForm() {
  // When adding, editingId is null and nothing matches, so "existing" is null.
  const existing = getAppliances().find((a) => a.id === editingId) ?? null;

  const form = el('form', 'card form-card');
  form.noValidate = true; // we show our own, clearer error messages
  form.setAttribute('aria-labelledby', 'form-title');

  const title = el('h2', '', existing ? 'Edit appliance' : 'Add appliance');
  title.id = 'form-title';

  // Inputs
  const nameInput = createTextInput(existing?.name, 60);
  const brandInput = createTextInput(existing?.brand, 60);
  const modelInput = createTextInput(existing?.model, 60);
  const dateInput = createDateInput(existing?.purchaseDate);
  const warrantyInput = createDateInput(existing?.warrantyEnd);

  // Category: dropdown plus a text box that appears for "Other"
  const categorySelect = buildCategorySelect();
  const customInput = createTextInput('', 40);
  customInput.id = 'appliance-category-custom';
  customInput.placeholder = 'e.g. Vinyl player';
  customInput.setAttribute('aria-label', 'Custom category');

  const savedCategory = existing?.category ?? '';
  if (savedCategory === '' || CATEGORIES.includes(savedCategory)) {
    categorySelect.value = savedCategory;
  } else {
    categorySelect.value = OTHER_CATEGORY_VALUE;
    customInput.value = savedCategory === 'Other' ? '' : savedCategory;
  }

  const syncCustomVisibility = () => {
    customInput.hidden = categorySelect.value !== OTHER_CATEGORY_VALUE;
  };
  categorySelect.addEventListener('change', () => {
    syncCustomVisibility();
    if (!customInput.hidden) customInput.focus();
  });
  syncCustomVisibility();

  // Layout
  const grid = el('div', 'form-grid');
  grid.append(
    createField('appliance-name', 'Name *', nameInput),
    createField('appliance-category', 'Category', categorySelect, customInput),
    createField('appliance-brand', 'Brand', brandInput),
    createField('appliance-model', 'Model', modelInput),
    createField('appliance-purchase-date', 'Purchase date (dd-mm-yyyy)', dateInput),
    createField('appliance-warranty-end', 'Warranty ends (dd-mm-yyyy)', warrantyInput)
  );

  const hint = el('p', 'form-hint', '* required. Everything else is optional.');

  const formError = el('p', 'message message-error');
  formError.setAttribute('role', 'alert');
  formError.hidden = true;

  const actions = el('div', 'form-actions');
  const saveButton = el(
    'button',
    'btn btn-primary',
    existing ? 'Save changes' : 'Save appliance'
  );
  saveButton.type = 'submit';
  const cancelButton = el('button', 'btn btn-secondary', 'Cancel');
  cancelButton.type = 'button';
  cancelButton.addEventListener('click', closeForm);
  actions.append(saveButton, cancelButton);

  form.append(title, grid, hint, formError, actions);

  form.addEventListener('submit', (event) => {
    event.preventDefault(); // stop the browser from reloading the page
    clearErrors(form);
    formError.hidden = true;

    const result = validateAppliance({
      name: nameInput.value,
      category: readCategory(categorySelect, customInput),
      brand: brandInput.value,
      model: modelInput.value,
      purchaseDate: readDateInput(dateInput),
      warrantyEnd: readDateInput(warrantyInput),
    });

    if (!result.isValid) {
      showErrors(form, result.errors, FIELD_IDS);
      return;
    }

    try {
      if (existing) {
        updateAppliance(existing.id, result.values);
        message = { type: 'success', text: `Updated “${result.values.name}”.` };
      } else {
        addAppliance(result.values);
        message = { type: 'success', text: `Added “${result.values.name}”.` };
      }
    } catch (error) {
      // Keep the form open (and the typed input) so nothing is lost.
      formError.textContent = error.message;
      formError.hidden = false;
      return;
    }

    editingId = null;
    formOpen = false;
    search = ''; // so the saved record is not hidden by an earlier search
    draw();
    focusElement('#add-appliance-button');
  });

  return form;
}

// ---------- Appliance list ----------

function buildList() {
  const appliances = [...getAppliances()].sort((a, b) => a.name.localeCompare(b.name));

  if (appliances.length === 0) {
    const card = el('section', 'card');
    card.append(
      el(
        'p',
        'empty-state',
        'No appliances registered yet. Choose “Add appliance” to register your first one.'
      )
    );
    return card;
  }

  const found = appliances.filter((a) => matchesSearch(search, [a.name, a.brand, a.model]));
  if (found.length === 0) return createNoResults('No appliances match your search.');

  const grid = el('section', 'appliance-grid');
  grid.setAttribute('aria-label', 'Registered appliances');
  found.forEach((appliance) => grid.append(buildCard(appliance)));
  return grid;
}

function buildCard(appliance) {
  const card = el('article', 'appliance-card');

  card.append(el('h2', 'appliance-name', appliance.name));
  if (appliance.category) {
    card.append(el('span', 'badge', appliance.category));
  }

  if (getWarrantyStatus(appliance, getTodayString()) === 'expired') {
    card.append(el('span', 'status-badge status-overdue warranty-badge', 'Warranty expired'));
  }

  // Only show details that were actually filled in.
  const details = [
    { label: 'Brand', value: appliance.brand },
    { label: 'Model', value: appliance.model },
    {
      label: 'Purchased',
      value: appliance.purchaseDate ? formatDate(appliance.purchaseDate) : '',
    },
    {
      label: 'Warranty until',
      value: appliance.warrantyEnd ? formatDate(appliance.warrantyEnd) : '',
    },
  ].filter((detail) => detail.value);

  if (details.length === 0) {
    card.append(el('p', 'empty-state', 'No further details.'));
  } else {
    const list = el('dl', 'details');
    details.forEach((detail) => {
      list.append(el('dt', '', detail.label), el('dd', '', detail.value));
    });
    card.append(list);
  }

  const actions = el('div', 'card-actions');

  const historyLink = el('a', 'btn btn-secondary', 'History');
  historyLink.href = `#appliance/${appliance.id}`;
  historyLink.setAttribute('aria-label', `History of ${appliance.name}`);

  const editButton = el('button', 'btn btn-secondary', 'Edit');
  editButton.type = 'button';
  editButton.setAttribute('aria-label', `Edit ${appliance.name}`);
  editButton.addEventListener('click', () => openForm(appliance.id));

  const deleteButton = el('button', 'btn btn-outline-danger', 'Delete');
  deleteButton.type = 'button';
  deleteButton.setAttribute('aria-label', `Delete ${appliance.name}`);
  deleteButton.addEventListener('click', () => openDeleteDialog(appliance));

  actions.append(historyLink, editButton, deleteButton);
  card.append(actions);
  return card;
}

// ---------- Delete confirmation ----------

function openDeleteDialog(appliance) {
  openConfirmDialog({
    container: pageContainer,
    title: 'Have you got rid of this appliance?',
    itemName: appliance.name,
    text: 'Only delete it once it is gone. This also permanently removes all of its maintenance tasks and repair history, and it can’t be undone.',
    cancelLabel: 'No, keep it',
    confirmLabel: 'Yes, delete it',
    typedPhrase: `Delete ${appliance.name}`, // the extra safety check
    onConfirm: () => {
      try {
        deleteAppliance(appliance.id);
        message = { type: 'success', text: `Deleted “${appliance.name}”.` };
        if (editingId === appliance.id) {
          editingId = null;
          formOpen = false;
        }
      } catch (error) {
        message = { type: 'error', text: error.message };
      }
      draw();
      focusElement('#add-appliance-button');
    },
  });
}
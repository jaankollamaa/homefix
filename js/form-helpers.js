// Small pieces shared by the appliance, maintenance and repair forms and pages.

import { el, formatDate, applianceLabel } from './utils.js';
import { openConfirmDialog } from './dialog.js';

// A label, an input and a hidden error line, grouped together.
// "extra" is an optional second control placed under the input.
export function createField(id, labelText, input, extra) {
  input.id = id;

  const wrapper = el('div', 'field');
  const label = el('label', '', labelText);
  label.htmlFor = id;

  const error = el('p', 'field-error');
  error.id = `${id}-error`;
  error.hidden = true;
  input.setAttribute('aria-describedby', error.id);

  wrapper.append(label, input);
  if (extra) wrapper.append(extra);
  wrapper.append(error);
  return wrapper;
}

export function createTextInput(value, maxLength) {
  const input = el('input');
  input.type = 'text';
  input.value = value ?? '';
  input.maxLength = maxLength;
  return input;
}

// A text box for a date, always shown as dd-mm-yyyy. (A browser's own date
// picker follows the browser's language, which code cannot control.)
// isoValue is the stored "YYYY-MM-DD" date, or empty/undefined for an empty box.
export function createDateInput(isoValue) {
  const input = el('input');
  input.type = 'text';
  input.inputMode = 'numeric'; // number keyboard on phones
  input.placeholder = 'dd-mm-yyyy';
  input.maxLength = 10;
  input.autocomplete = 'off';
  input.value = isoValue ? formatDate(isoValue) : '';
  return input;
}

// Converts what the user typed ("17-11-2026", "17.11.2026", "7-1-2026" or
// "17112026") into the stored "YYYY-MM-DD" format. Text that does not look
// like a date is returned unchanged, so validation reports it as invalid.
export function readDateInput(input) {
  const text = input.value.trim();
  const separated = text.match(/^(\d{1,2})[-./](\d{1,2})[-./](\d{4})$/);
  const compact = text.match(/^(\d{2})(\d{2})(\d{4})$/);
  const match = separated ?? compact;

  if (!match) return text;

  const [, day, month, year] = match;
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

// Fills (or refills) an appliance dropdown, sorted by name. The current choice
// stays selected if that appliance still exists.
export function fillApplianceSelect(select, appliances, emptyText = 'Select an appliance') {
  const chosen = select.value;
  const sorted = [...appliances].sort((a, b) => a.name.localeCompare(b.name));
  select.replaceChildren(
    new Option(emptyText, ''),
    ...sorted.map((appliance) => new Option(applianceLabel(appliance), appliance.id))
  );
  select.value = sorted.some((appliance) => appliance.id === chosen) ? chosen : '';
}

// ---------- Search and filters ----------

export function createSearchInput(value) {
  const input = el('input');
  input.type = 'search';
  input.value = value;
  input.autocomplete = 'off';
  return input;
}

export function createApplianceFilter(appliances, chosenId) {
  const select = el('select');
  fillApplianceSelect(select, appliances, 'All appliances');
  select.value = appliances.some((appliance) => appliance.id === chosenId) ? chosenId : '';
  return select;
}

export function createNoResults(text) {
  const card = el('section', 'card');
  const message = el('p', 'empty-state', text);
  message.setAttribute('role', 'status');
  card.append(message);
  return card;
}

// ---------- Unsaved changes ----------

function readValues(form) {
  const controls = form.querySelectorAll('input, select, textarea');
  return JSON.stringify([...controls].map((control) => control.value));
}

// Call once the form is filled in, before the user touches it.
export function rememberValues(form) {
  form.dataset.initialValues = readValues(form);
}

// True if anything differs from what the form opened with.
export function hasChanges(form) {
  return readValues(form) !== form.dataset.initialValues;
}

// Asks before typed input is thrown away. onDiscard runs only if the user agrees.
export function confirmDiscard(container, itemName, onDiscard) {
  openConfirmDialog({
    container,
    title: 'Discard your changes?',
    itemName,
    text: 'The open form has changes that are not saved.',
    cancelLabel: 'Keep editing',
    confirmLabel: 'Discard changes',
    onConfirm: onDiscard,
  });
}

// A success or error box shown above the page content.
// message = { type: 'success' | 'error', text }
export function createMessage(message) {
  const box = el('div', `message message-${message.type}`, message.text);
  box.setAttribute('role', message.type === 'error' ? 'alert' : 'status');
  return box;
}

export function clearErrors(form) {
  form.querySelectorAll('.field-error').forEach((error) => {
    error.hidden = true;
    error.textContent = '';
  });
  form.querySelectorAll('[aria-invalid]').forEach((input) => {
    input.removeAttribute('aria-invalid');
  });
}

// "fieldIds" maps an error name (like "title") to the id of its input.
export function showErrors(form, errors, fieldIds) {
  let firstInvalid = null;

  for (const [field, text] of Object.entries(errors)) {
    const input = form.querySelector(`#${fieldIds[field]}`);
    const error = form.querySelector(`#${fieldIds[field]}-error`);

    error.textContent = text;
    error.hidden = false;
    input.setAttribute('aria-invalid', 'true');

    if (!firstInvalid) firstInvalid = input;
  }

  if (firstInvalid) firstInvalid.focus();
}
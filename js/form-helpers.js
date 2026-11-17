// Small pieces shared by every form and page (appliances, maintenance, later repairs).

import { el, formatDate } from './utils.js';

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
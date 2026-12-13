// A reusable confirmation dialog, built on the browser's <dialog> element.

import { el, matchesConfirmation } from './utils.js';

// container:    where to put the dialog (any element on the page)
// title:        the question, shown at the top
// itemName:     the name of the thing being deleted (shown in bold)
// text:         an explanation of what will happen
// onConfirm:    called only if the user chooses the confirm button
// typedPhrase:  optional. If given, the user must type this phrase before the
//               confirm button works (an extra safety check for big deletions).
export function openConfirmDialog({
  container,
  title,
  itemName,
  text,
  cancelLabel,
  confirmLabel,
  onConfirm,
  typedPhrase,
}) {
  const dialog = el('dialog', 'confirm-dialog');
  dialog.setAttribute('aria-labelledby', 'confirm-title');

  const heading = el('h2', '', title);
  heading.id = 'confirm-title';

  const cancelButton = el('button', 'btn btn-secondary', cancelLabel);
  cancelButton.type = 'button';
  cancelButton.addEventListener('click', () => dialog.close());

  const confirmButton = el('button', 'btn btn-danger', confirmLabel);
  confirmButton.type = 'button';
  confirmButton.addEventListener('click', () => {
    dialog.close();
    onConfirm();
  });

  const parts = [heading, el('p', 'confirm-name', itemName), el('p', '', text)];

  // The optional "type this phrase" check.
  let phraseInput = null;
  if (typedPhrase) {
    confirmButton.disabled = true; // switched on only when the phrase matches

    const label = el('label', 'confirm-label');
    label.htmlFor = 'confirm-phrase';
    label.append('Type ', el('strong', '', typedPhrase), ' to confirm:');

    phraseInput = el('input', 'confirm-input');
    phraseInput.type = 'text';
    phraseInput.id = 'confirm-phrase';
    phraseInput.autocomplete = 'off';
    phraseInput.spellcheck = false;

    phraseInput.addEventListener('input', () => {
      confirmButton.disabled = !matchesConfirmation(phraseInput.value, typedPhrase);
    });

    // Pressing Enter in the box works as a click on the confirm button,
    // but only once the phrase matches.
    phraseInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !confirmButton.disabled) {
        confirmButton.click();
      }
    });

    const field = el('div', 'confirm-field');
    field.append(label, phraseInput);
    parts.push(field);
  }

  const actions = el('div', 'form-actions');
  actions.append(cancelButton, confirmButton);
  parts.push(actions);

  dialog.append(...parts);
  dialog.addEventListener('close', () => dialog.remove());

  container.append(dialog);
  dialog.showModal();

  // Start typing straight away. Pressing Enter on an empty box does nothing,
  // so this is safe.
  if (phraseInput) phraseInput.focus();
}
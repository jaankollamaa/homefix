// A reusable confirmation dialog, built on the browser's <dialog> element.

import { el } from './utils.js';

// container:  where to put the dialog (any element on the page)
// title:      the question, shown in the title bar
// itemName:   the name of the thing being deleted (shown in bold)
// text:       an explanation of what will happen
// onConfirm:  called only if the user chooses the confirm button
export function openConfirmDialog({
  container,
  title,
  itemName,
  text,
  cancelLabel,
  confirmLabel,
  onConfirm,
}) {
  const dialog = el('dialog', 'confirm-dialog');
  dialog.setAttribute('aria-labelledby', 'confirm-title');

  const heading = el('h2', '', title);
  heading.id = 'confirm-title';

  // The cancel button comes first, so it is the one focused by default.
  const cancelButton = el('button', 'btn btn-secondary', cancelLabel);
  cancelButton.type = 'button';
  cancelButton.addEventListener('click', () => dialog.close());

  const confirmButton = el('button', 'btn btn-danger', confirmLabel);
  confirmButton.type = 'button';
  confirmButton.addEventListener('click', () => {
    dialog.close();
    onConfirm();
  });

  const actions = el('div', 'form-actions');
  actions.append(cancelButton, confirmButton);

  dialog.append(heading, el('p', 'confirm-name', itemName), el('p', '', text), actions);
  dialog.addEventListener('close', () => dialog.remove());

  container.append(dialog);
  dialog.showModal();
}
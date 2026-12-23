// The "Your data" card on the dashboard: download an export, or import one.

import { getAllData, replaceAllData } from './store.js';
import { createBackupText, readBackupText } from './backup.js';
import { createMessage } from './form-helpers.js';
import { openConfirmDialog } from './dialog.js';
import { el, getTodayString } from './utils.js';

// onImported is called after the saved data has been replaced.
export function buildBackupSection(onImported) {
  const card = el('section', 'card dashboard-section');
  card.append(
    el('h2', '', 'Your data'),
    el(
      'p',
      'empty-state',
      'Your data is saved only in this browser. Export a copy to keep it safe or to move it to another device.'
    )
  );

  const exportButton = el('button', 'btn btn-secondary', 'Export data');
  exportButton.type = 'button';
  exportButton.addEventListener('click', downloadExport);

  // The browser's own file control is hidden and opened by a matching button.
  const fileInput = el('input');
  fileInput.type = 'file';
  fileInput.accept = '.json,application/json';
  fileInput.hidden = true;

  const importButton = el('button', 'btn btn-secondary', 'Import data');
  importButton.type = 'button';
  importButton.addEventListener('click', () => fileInput.click());

  const feedback = el('div');

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    fileInput.value = ''; // so choosing the same file again is noticed
    if (!file) return;

    feedback.replaceChildren();
    let result;
    try {
      result = readBackupText(await file.text());
    } catch {
      result = { error: 'That file could not be read.' };
    }
    if (!card.isConnected) return; // the page was left while reading

    if (result.error) {
      feedback.replaceChildren(createMessage({ type: 'error', text: result.error }));
      return;
    }
    confirmImport(card, file.name, result.data, feedback, onImported);
  });

  const actions = el('div', 'form-actions');
  actions.append(exportButton, importButton, fileInput);
  card.append(actions, feedback);
  return card;
}

function downloadExport() {
  const blob = new Blob([createBackupText(getAllData())], { type: 'application/json' });
  const link = el('a');
  link.href = URL.createObjectURL(blob);
  link.download = `homefix-export-${getTodayString()}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function count(number, word) {
  return `${number} ${word}${number === 1 ? '' : 's'}`;
}

function confirmImport(container, fileName, data, feedback, onImported) {
  openConfirmDialog({
    container,
    title: 'Replace your data?',
    itemName: fileName,
    text: `Everything saved now will be replaced by ${count(data.appliances.length, 'appliance')}, ${count(data.tasks.length, 'task')} and ${count(data.repairs.length, 'repair')} from this file. It can’t be undone.`,
    cancelLabel: 'No, keep my data',
    confirmLabel: 'Yes, replace it',
    onConfirm: () => {
      try {
        replaceAllData(data);
      } catch (error) {
        feedback.replaceChildren(createMessage({ type: 'error', text: error.message }));
        return;
      }
      onImported();
    },
  });
}

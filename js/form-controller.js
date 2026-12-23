// Opening, keeping and closing the add/edit form. The appliance, maintenance and
// repair pages all work the same way, so they share this.

import { rememberValues, hasChanges, confirmDiscard } from './form-helpers.js';

// options:
//   noun          "appliance", "task" or "repair"
//   getRecords    returns the saved records of this kind
//   getName       the record's name, shown when asking to discard changes
//   firstField    selector of the form's first input
//   addButton     selector of the page's "Add" button
//   container     returns the page element
//   draw          redraws the page
//   buildForm     builds the form; gets the record to edit, or null
//   refreshForm   optional: updates a form that is kept across a redraw
//   onSaved       optional: called after a successful save, before the redraw
export function createFormController(options) {
  let editingId = null; // id of the record being edited, or null when adding a new one
  let isOpen = false;
  let formNode = null; // the open form, kept so a redraw does not wipe what was typed
  let message = null; // { type: 'success' | 'error', text } shown above the list

  const findRecord = (id) => options.getRecords().find((record) => record.id === id) ?? null;

  function focus(selector) {
    const node = options.container().querySelector(selector);
    if (node) node.focus();
  }

  function closeWithoutDrawing() {
    editingId = null;
    isOpen = false;
    formNode = null;
  }

  function show(id) {
    editingId = id;
    isOpen = true;
    formNode = null; // build a fresh form
    message = null;
    options.draw();
    focus(options.firstField);
  }

  return {
    get isOpen() {
      return isOpen;
    },

    get message() {
      return message;
    },

    // Call when the page is opened.
    reset() {
      closeWithoutDrawing();
      message = null;
    },

    // The open form: built the first time, then reused.
    form() {
      if (!formNode) {
        formNode = options.buildForm(findRecord(editingId));
        rememberValues(formNode);
      } else {
        options.refreshForm?.(formNode);
      }
      return formNode;
    },

    // Opens the form for a record, or an empty one when no id is given.
    open(id = null) {
      // Another tab may have deleted the record since this page was drawn.
      if (id !== null && !findRecord(id)) {
        message = { type: 'error', text: `That ${options.noun} no longer exists.` };
        options.draw();
        return;
      }

      if (isOpen) {
        // Already editing this record: keep what has been typed.
        if (id === editingId) {
          focus(options.firstField);
          return;
        }
        if (hasChanges(formNode)) {
          const open = findRecord(editingId);
          const name = open ? options.getName(open) : `New ${options.noun}`;
          confirmDiscard(options.container(), name, () => show(id));
          return;
        }
      }

      show(id);
    },

    // The Cancel button.
    close() {
      closeWithoutDrawing();
      options.draw();
      focus(options.addButton);
    },

    // Runs "store", which saves and returns the success message. If it fails,
    // the form stays open with the typed input, so nothing is lost.
    save(errorBox, store) {
      try {
        message = { type: 'success', text: store() };
      } catch (error) {
        errorBox.textContent = error.message;
        errorBox.hidden = false;
        return;
      }
      closeWithoutDrawing();
      options.onSaved?.();
      options.draw();
      focus(options.addButton);
    },

    // For actions outside the form, such as deleting a record.
    say(type, text) {
      message = { type, text };
    },

    // An open form for a record that changed would now show outdated data.
    closeIfEditing(id) {
      if (editingId === id) closeWithoutDrawing();
    },

    focusAddButton() {
      focus(options.addButton);
    },
  };
}

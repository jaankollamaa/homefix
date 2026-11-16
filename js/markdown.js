// A tiny Markdown renderer that supports only what logs.md uses:
// headings (#, ##, ###), bullet lists (- item), **bold** and `code`.
// It builds elements with textContent, so text from the file is never
// treated as HTML (see the XSS rule in utils.js).

import { el } from './utils.js';

// Adds text to "parent", turning **bold** and `code` into elements.
function appendInline(parent, text) {
  // The brackets in the pattern keep the matched pieces in the result.
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/);

  for (const part of parts) {
    if (part === '') continue;

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      parent.append(el('strong', '', part.slice(2, -2)));
    } else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      parent.append(el('code', '', part.slice(1, -1)));
    } else {
      parent.append(part); // append() with a string adds plain text
    }
  }
}

// Returns a DocumentFragment (a bundle of elements) for the given Markdown text.
export function renderMarkdown(text) {
  const fragment = document.createDocumentFragment();
  let list = null; // the <ul> currently being filled, if any

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trimEnd();

    if (line.trim() === '') {
      list = null; // a blank line ends a list
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    const bullet = line.match(/^[-*]\s+(.*)$/);

    if (heading) {
      list = null;
      const node = el(`h${heading[1].length}`);
      appendInline(node, heading[2]);
      fragment.append(node);
    } else if (bullet) {
      if (!list) {
        list = el('ul');
        fragment.append(list);
      }
      const item = el('li');
      appendInline(item, bullet[1]);
      list.append(item);
    } else {
      list = null;
      const paragraph = el('p');
      appendInline(paragraph, line);
      fragment.append(paragraph);
    }
  }

  return fragment;
}
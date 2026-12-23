import { el } from '../utils.js';
import { renderMarkdown } from '../markdown.js';

// The diary is the log file in the repository root.
// The path is relative, so it also works on GitHub Pages (under /homefix/).
const DIARY_FILE = 'logs.md';

export function render(container) {
  const header = el('header', 'page-header');
  header.append(
    el('h1', '', 'Dev Diary'),
    el('p', 'page-subtitle', 'Progress notes from building HomeFix, newest first.')
  );

  // The content goes into its own section. If you leave the page before the
  // file has loaded, this section is simply thrown away, so a slow download
  // can never overwrite the page you navigated to.
  const body = el('section');
  body.append(el('p', 'empty-state', 'Loading the diary…'));

  container.append(header, body);
  loadDiary(body);
}

async function loadDiary(body) {
  try {
    const response = await fetch(DIARY_FILE, { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`Server answered with status ${response.status}`);
    }
    const text = await response.text();
    body.replaceChildren(...buildDiary(text));
  } catch (error) {
    console.error('HomeFix: could not load the diary.', error);
    body.replaceChildren(buildErrorCard());
  }
}

// Every entry in logs.md starts with a "## " heading.
// The lookahead (?=## ) splits the text before each one without removing it.
function buildDiary(text) {
  const entries = text
    .split(/^(?=## )/m)
    .filter((chunk) => chunk.startsWith('## '))
    .reverse(); // the file has the newest entry last, so we flip it

  if (entries.length === 0) {
    return [el('p', 'empty-state', 'No diary entries yet.')];
  }

  const cards = entries.map(buildEntry);
  cards[0].open = true; // the newest entry starts expanded

  return [buildToggleAll(cards), ...cards];
}

// <details> is the browser's own expandable box: clicking its <summary> (or
// pressing Enter or Space on it) shows and hides the rest.
function buildEntry(chunk) {
  const [firstLine, ...rest] = chunk.split('\n');

  const summary = el('summary');
  summary.append(el('h2', '', firstLine.replace(/^## /, '').trim()));

  const card = el('details', 'card diary-entry');
  card.append(summary, renderMarkdown(rest.join('\n')));
  return card;
}

// Expands every entry, or collapses them all if they are already expanded.
function buildToggleAll(cards) {
  const button = el('button', 'btn btn-secondary diary-toggle');
  button.type = 'button';

  const allOpen = () => cards.every((card) => card.open);
  const updateLabel = () => {
    button.textContent = allOpen() ? 'Collapse all' : 'Expand all';
  };

  button.addEventListener('click', () => {
    const open = !allOpen();
    cards.forEach((card) => (card.open = open));
    updateLabel();
  });
  // Entries can also be opened and closed one at a time.
  cards.forEach((card) => card.addEventListener('toggle', updateLabel));

  updateLabel();
  return button;
}

function buildErrorCard() {
  const card = el('div', 'card');
  card.append(
    el('p', '', 'The diary could not be loaded.'),
    el(
      'p',
      'empty-state',
      'Check that logs.md exists in the repository root. If you opened index.html by double-clicking it, browsers block loading files that way. Use Live Server or the published site instead.'
    )
  );
  return card;
}
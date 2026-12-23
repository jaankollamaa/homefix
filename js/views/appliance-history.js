// History page for one appliance: its details, tasks and repairs. Read-only;
// changes are made on the other pages.

import { getAppliances, getTasks, getRepairs } from '../store.js';
import { getApplianceHistory } from '../history.js';
import { STATUS, groupTasksByStatus, describeDueDate, describeRepeat, getWarrantyStatus } from '../status.js';
import { el, formatDate, formatMoney, getTodayString, applianceLabel } from '../utils.js';

const STATUS_TITLES = {
  [STATUS.OVERDUE]: 'Overdue',
  [STATUS.UPCOMING]: 'Upcoming',
  [STATUS.COMPLETED]: 'Completed',
};

export function render(container, applianceId) {
  const appliance = getAppliances().find((a) => a.id === applianceId);

  const back = el('p', 'back-link');
  back.append(buildLink('#appliances', '← Back to My Appliances'));

  const header = el('header', 'page-header');
  header.append(
    el('h1', '', appliance ? applianceLabel(appliance) : 'Appliance not found'),
    el('p', 'page-subtitle', appliance ? 'History of this appliance.' : 'It may have been deleted.')
  );

  if (!appliance) {
    container.append(back, header);
    return;
  }

  const history = getApplianceHistory(appliance.id, getTasks(), getRepairs());

  const stats = el('section', 'stats-grid');
  stats.setAttribute('aria-label', 'Summary');
  stats.append(
    buildStat('Tasks', history.tasks.length),
    buildStat('Repairs', history.repairs.length),
    buildStat('Total repair cost', formatMoney(history.totalCents))
  );

  container.append(
    back,
    header,
    stats,
    buildDetails(appliance),
    buildSection('Maintenance tasks', buildTaskItems(history.tasks), {
      text: 'No maintenance tasks for this appliance yet.',
      href: '#maintenance',
      linkText: 'Go to Maintenance',
    }),
    buildSection('Repairs', history.repairs.map(buildRepairItem), {
      text: 'No repairs recorded for this appliance yet.',
      href: '#repairs',
      linkText: 'Go to Repair History',
    })
  );
}

function buildLink(href, text) {
  const link = el('a', '', text);
  link.href = href;
  return link;
}

function buildStat(label, value) {
  const card = el('article', 'stat-card');
  card.append(el('p', 'stat-label', label), el('p', 'stat-value', String(value)));
  return card;
}

function buildDetails(appliance) {
  const card = el('section', 'card dashboard-section');
  card.append(el('h2', '', 'Details'));

  const list = el('dl', 'details');
  const rows = [
    ['Category', appliance.category],
    ['Brand', appliance.brand],
    ['Model', appliance.model],
    ['Purchased', appliance.purchaseDate ? formatDate(appliance.purchaseDate) : ''],
    ['Warranty until', appliance.warrantyEnd ? formatDate(appliance.warrantyEnd) : ''],
  ].filter(([, value]) => value);
  rows.forEach(([label, value]) => list.append(el('dt', '', label), el('dd', '', value)));

  card.append(rows.length ? list : el('p', 'empty-state', 'No further details.'));
  if (getWarrantyStatus(appliance, getTodayString()) === 'expired') {
    card.append(el('span', 'status-badge status-overdue warranty-badge', 'Warranty expired'));
  }
  return card;
}

// A card with a list (or an empty message) and a link to where changes are made.
function buildSection(title, items, { text, href, linkText }) {
  const card = el('section', 'card dashboard-section');
  card.append(el('h2', '', title));

  if (items.length === 0) {
    card.append(el('p', 'empty-state', text));
  } else {
    const list = el('ul', 'task-list');
    list.append(...items);
    card.append(list);
  }

  const linkLine = el('p', 'section-link');
  linkLine.append(buildLink(href, linkText));
  card.append(linkLine);
  return card;
}

function buildItem(status, badgeText, title, meta, notes) {
  const item = el('li', 'task');
  const head = el('div', 'task-head');
  head.append(el('span', `status-badge status-${status}`, badgeText), el('h3', 'task-title', title));
  item.append(head, el('p', status === STATUS.OVERDUE ? 'task-meta task-meta-overdue' : 'task-meta', meta));
  if (notes) item.append(el('p', 'task-description', notes));
  return item;
}

// Overdue first, then upcoming, then completed.
function buildTaskItems(tasks) {
  const today = getTodayString();
  const groups = groupTasksByStatus(tasks, today);
  return [STATUS.OVERDUE, STATUS.UPCOMING, STATUS.COMPLETED].flatMap((status) =>
    groups[status].map((task) =>
      buildItem(status, STATUS_TITLES[status], task.title, [describeDueDate(task, today), describeRepeat(task)].filter(Boolean).join(' · '), task.description)
    )
  );
}

function buildRepairItem(repair) {
  const cost = typeof repair.cost === 'number' ? formatMoney(repair.cost) : 'Cost not recorded';
  return buildItem(
    STATUS.COMPLETED,
    'Repair',
    repair.problem,
    `${formatDate(repair.repairDate)} · ${cost}`,
    repair.troubleshooting
  );
}

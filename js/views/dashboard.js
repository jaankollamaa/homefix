// Dashboard view: an overview calculated from the saved data every time it opens.

import { getAppliances, getTasks, getRepairs } from '../store.js';
import { getTasksNeedingAttention, getRecentActivity, getWarrantiesEndingSoon, UPCOMING_DAYS } from '../dashboard-stats.js';
import { STATUS, describeDueDate, daysBetween, WARRANTY_NOTICE_DAYS } from '../status.js';
import { buildBackupSection } from '../backup-section.js';
import { createMessage } from '../form-helpers.js';
import { el, applianceLabel, formatDate, formatMoney, getTodayString } from '../utils.js';

export function render(container) {
  const appliances = getAppliances();
  const tasks = getTasks();
  const today = getTodayString();
  const { overdue, upcoming } = getTasksNeedingAttention(tasks, today);
  const activity = getRecentActivity(tasks, getRepairs());
  const applianceNames = new Map(appliances.map((a) => [a.id, a.name]));
  const nameOf = (record) => applianceNames.get(record.applianceId) ?? 'Unknown appliance';

  const header = el('header', 'page-header');
  header.append(
    el('h1', '', 'Dashboard'),
    el('p', 'page-subtitle', 'An overview of your household.')
  );

  const stats = el('section', 'stats-grid');
  stats.setAttribute('aria-label', 'Summary');
  stats.append(
    buildStat('Appliances', appliances.length),
    buildStat(`Due in next ${UPCOMING_DAYS} days`, upcoming.length),
    buildStat('Overdue tasks', overdue.length)
  );

  // Overdue tasks come first.
  const attention = [
    ...overdue.map((task) => buildTask(task, STATUS.OVERDUE, nameOf(task), today)),
    ...upcoming.map((task) => buildTask(task, STATUS.UPCOMING, nameOf(task), today)),
  ];

  // Without appliances there can be no tasks or repairs, so both sections
  // point to the first step instead.
  const hasAppliances = appliances.length > 0;
  const firstStep = {
    text: 'Add your first appliance to get started.',
    href: '#appliances',
    linkText: 'Go to My Appliances',
  };

  container.append(
    header,
    stats,
    buildSection(
      'Needs attention',
      attention,
      hasAppliances
        ? {
            text: `Nothing is overdue or due in the next ${UPCOMING_DAYS} days.`,
            href: '#maintenance',
            linkText: 'Go to Maintenance',
          }
        : firstStep
    ),
    buildSection(
      'Warranties ending soon',
      getWarrantiesEndingSoon(appliances, today).map((a) => buildWarranty(a, today)),
      hasAppliances
        ? {
            text: `No warranty ends in the next ${WARRANTY_NOTICE_DAYS} days.`,
            href: '#appliances',
            linkText: 'Go to My Appliances',
          }
        : firstStep
    ),
    buildSection(
      'Recent activity',
      activity.map((item) => buildActivity(item, nameOf(item.record))),
      hasAppliances
        ? {
            text: 'No repairs or completed tasks yet.',
            href: '#repairs',
            linkText: 'Go to Repair History',
          }
        : firstStep
    ),
    buildBackupSection(() => {
      // Redraw the whole page so every number matches the imported data.
      container.replaceChildren();
      render(container);
      const done = createMessage({ type: 'success', text: 'Your data was imported.' });
      container.prepend(done);
      done.scrollIntoView({ block: 'nearest' });
    })
  );
}

function buildStat(label, value) {
  const card = el('article', 'stat-card');
  card.append(el('p', 'stat-label', label), el('p', 'stat-value', String(value)));
  return card;
}

// A card with a list of items (or an empty message) and a link to the full page.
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

  const link = el('a', '', linkText);
  link.href = href;
  const linkLine = el('p', 'section-link');
  linkLine.append(link);
  card.append(linkLine);
  return card;
}

function buildItem(badgeStatus, badgeText, title, meta, metaClass = 'task-meta') {
  const item = el('li', 'task');
  const head = el('div', 'task-head');
  head.append(
    el('span', `status-badge status-${badgeStatus}`, badgeText),
    el('h3', 'task-title', title)
  );
  item.append(head, el('p', metaClass, meta));
  return item;
}

function buildTask(task, status, applianceName, today) {
  const isOverdue = status === STATUS.OVERDUE;
  return buildItem(
    status,
    isOverdue ? 'Overdue' : 'Upcoming',
    task.title,
    `${applianceName} · ${describeDueDate(task, today)}`,
    isOverdue ? 'task-meta task-meta-overdue' : 'task-meta'
  );
}

function buildWarranty(appliance, today) {
  const days = daysBetween(today, appliance.warrantyEnd);
  const when = days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`;
  return buildItem(
    STATUS.UPCOMING,
    'Ending soon',
    applianceLabel(appliance),
    `Warranty ends ${formatDate(appliance.warrantyEnd)} · ${when}`
  );
}

function buildActivity({ type, date, record }, applianceName) {
  const details = [applianceName, formatDate(date)];
  if (type === 'repair' && typeof record.cost === 'number') {
    details.push(formatMoney(record.cost));
  }
  return buildItem(
    STATUS.COMPLETED,
    type === 'repair' ? 'Repair' : 'Task done',
    type === 'repair' ? record.problem : record.title,
    details.join(' · ')
  );
}

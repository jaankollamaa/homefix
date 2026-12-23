import { render as renderDashboard } from './views/dashboard.js';
import { render as renderAppliances } from './views/appliances.js';
import { render as renderMaintenance } from './views/maintenance.js';
import { render as renderRepairs } from './views/repairs.js';
import { render as renderHistory } from './views/appliance-history.js';
import { render as renderDiary } from './views/diary.js';
import { initThemeToggle } from './theme.js';
import { getDataWarning, onDataWarning } from './storage.js';

// Each route has a page title and a function that draws its content.
const routes = {
  dashboard: { title: 'Dashboard', render: renderDashboard },
  appliances: { title: 'My Appliances', render: renderAppliances },
  maintenance: { title: 'Maintenance', render: renderMaintenance },
  repairs: { title: 'Repair History', render: renderRepairs },
  diary: { title: 'Dev Diary', render: renderDiary },
  // Not in the menu: opened from an appliance card, as "#appliance/<id>".
  appliance: { title: 'Appliance History', render: renderHistory, menu: 'appliances' },
};

const DEFAULT_ROUTE = 'dashboard';

const content = document.getElementById('content');
const navLinks = document.querySelectorAll('.nav-link');
const dataWarning = document.getElementById('data-warning');

// Splits "#appliance/abc" into the page name "appliance" and the id "abc".
// Unknown or empty names fall back to the dashboard.
function readAddress() {
  const [name, id = ''] = window.location.hash.slice(1).split('/');
  return { name: Object.hasOwn(routes, name) ? name : DEFAULT_ROUTE, id };
}

function highlightActiveLink(activeName) {
  navLinks.forEach((link) => {
    if (link.dataset.route === activeName) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

// Shown above every page once a problem with the saved data has been found.
function showDataWarning() {
  const text = getDataWarning();
  dataWarning.hidden = text === null;
  dataWarning.textContent = text ?? '';
}

function showCurrentRoute() {
  const { name, id } = readAddress();
  const route = routes[name];

  document.title = `${route.title} – HomeFix`;
  highlightActiveLink(route.menu ?? name);

  content.replaceChildren(); // clear the previous page
  route.render(content, id);
  showDataWarning(); // keeps an earlier warning on screen
}

onDataWarning(showDataWarning); // a problem can also turn up between page changes
window.addEventListener('hashchange', showCurrentRoute);
showCurrentRoute(); // draw the right page when the app first loads
initThemeToggle();
// App shell: routing, view mounting, focus management, prefs, service worker. No business logic here.
import { startRouter, href } from './router.js';
import { mount, announce } from './dom.js';
import * as store from './store.js';
import { applyPrefs } from './util.js';
import * as home from './views/home.js';
import * as wizard from './views/wizard.js';
import * as plan from './views/plan.js';
import * as evidence from './views/evidence.js';
import * as report from './views/report.js';
import * as shield from './views/shield.js';
import * as helper from './views/helper.js';
import * as trust from './views/trust.js';

/**
 * Passed to every view's render().
 * @typedef {Object} ViewContext
 * @property {Record<string,string>} params   Route params (wizard: { step }).
 * @property {typeof store} store
 * @property {(name: string, params?: Record<string,string|number>) => void} navigate
 * @property {(message: string) => void} announce
 * @property {() => void} rerender            Re-render the current view (keeps focus where it is).
 */

/** @type {Record<string, { TITLE: string, render: (ctx: ViewContext) => HTMLElement }>} */
const VIEWS = { home, wizard, plan, evidence, report, shield, helper, trust };

const APP_NAME = 'FirstHour';

/** @param {string} name @param {Record<string,string|number>} [params] */
function navigate(name, params) {
  location.hash = href(name, params);
}

/** @param {{ name: string, params: Record<string,string> }} route @param {{ focus: boolean }} opts */
function show(route, { focus }) {
  const root = document.getElementById('view');
  if (!root) return;
  const view = VIEWS[route.name] ?? VIEWS.home;
  /** @type {ViewContext} */
  const ctx = { params: route.params, store, navigate, announce, rerender: () => show(route, { focus: false }) };
  let node;
  try {
    node = view.render(ctx);
  } catch (err) {
    console.error(err); // local console only; nothing is sent anywhere
    node = document.createElement('section');
    node.className = 'c-view c-error';
    const h1 = document.createElement('h1');
    h1.tabIndex = -1;
    h1.textContent = 'Something went wrong on this screen';
    const p = document.createElement('p');
    p.textContent = 'Your saved answers are still on this device. Go back to the start or reload the page.';
    node.append(h1, p);
  }
  mount(root, node);
  document.title = view === VIEWS.home ? `${APP_NAME}: the first hour after a scam` : `${view.TITLE} | ${APP_NAME}`;
  for (const a of document.querySelectorAll('[data-nav]')) {
    if (a.getAttribute('data-nav') === route.name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if (focus) {
    const h1 = root.querySelector('h1');
    if (h1 instanceof HTMLElement) h1.focus({ preventScroll: false });
    announce(view.TITLE);
  }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
    /* offline support is optional; the app works without it */
  });
}

function boot() {
  applyPrefs(store);
  let first = true;
  startRouter((route) => {
    show(route, { focus: !first });
    first = false;
  });
  registerServiceWorker();
}

boot();

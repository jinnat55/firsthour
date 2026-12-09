// View: trust and limits. Shows exactly what is stored, proves the no-network policy, and offers erase-all.
import { h } from '../dom.js';
import { href } from '../router.js';
import { SOURCES } from '../../engine/steps.js';
import { LIMITATION_LINE } from '../../engine/labels.js';
import { applyPrefs } from '../util.js';

export const TITLE = 'Privacy, limits and credits';

const KEY_MEANING = {
  'fh1:answers': 'Your answers to the four questions',
  'fh1:progress': 'Which steps you have ticked',
  'fh1:refs': 'Reference numbers you typed',
  'fh1:evidence': 'Blacked-out messages you chose to save',
  'fh1:prefs': 'Large text and contrast settings',
};

const LIMITS = [
  'FirstHour cannot recover money, contact anyone for you or guarantee any outcome.',
  'It is not legal or financial advice. Banks and agencies decide what is possible.',
  'Reporting routes cover 17 countries plus a generic fallback. Numbers and links were checked on the date shown and can change: always confirm on the official site.',
  'Some guidance comes from United States agencies. Where that applies and you are elsewhere, the plan says so.',
  'Redaction uses fixed patterns (card numbers that pass a checksum, IBANs, one-time codes near a keyword, emails, phone numbers). It can miss unusual formats, so read the blacked-out version before sharing.',
  'The recovery-scam check looks for common warning signs. It can say a message looks risky; it can never say a message is safe.',
  'Your data lives in this browser. If you clear site data or use private browsing, it is gone.',
  'Not tested with a full-time screen-reader user study. Built to WCAG AA contrast with keyboard and screen-reader basics.',
];

/**
 * @param {import('../app.js').ViewContext} ctx
 * @returns {HTMLElement}
 */
export function render(ctx) {
  const csp = document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '(not found)';
  const stored = ctx.store.describeStored();
  const offline = 'serviceWorker' in navigator && navigator.serviceWorker.controller
    ? 'Ready: this app is saved on your device and works with no connection.'
    : 'Not yet saved for offline use. Reload once while online, then it will work offline.';

  const dialog = h('dialog', { class: 'c-dialog', 'aria-labelledby': 'erase-title' },
    h('h2', { id: 'erase-title' }, 'Erase everything?'),
    h('p', {}, 'This deletes your answers, ticks, references and saved messages from this browser. It cannot be undone.'),
    h('div', { class: 'c-actions' },
      h('button', { type: 'button', class: 'c-btn c-btn--danger', on: { click: () => { ctx.store.eraseAll(); applyPrefs(ctx.store); dialog.close(); ctx.announce('Everything erased'); ctx.navigate('home'); } } }, 'Yes, erase everything'),
      h('button', { type: 'button', class: 'c-btn', autofocus: true, on: { click: () => dialog.close() } }, 'Cancel')));

  const eraseBtn = h('button', {
    type: 'button', class: 'c-btn c-btn--danger',
    on: { click: () => { if (typeof dialog.showModal === 'function') dialog.showModal(); else if (window.confirm('Erase everything stored by FirstHour on this device?')) { ctx.store.eraseAll(); applyPrefs(ctx.store); ctx.navigate('home'); } } },
  }, 'Erase everything');

  const sources = Object.values(SOURCES).map((s) => h('li', {},
    h('a', { href: s.url, target: '_blank', rel: 'noreferrer noopener' }, `${s.publisher}: ${s.title}`), h('span', { class: 'c-muted' }, ` (checked ${s.lastChecked})`)));

  return h('section', { class: 'c-view c-trust', 'aria-labelledby': 'view-title' },
    h('h1', { id: 'view-title', tabindex: '-1' }, TITLE),
    h('p', { class: 'c-lead' }, 'This is a tool for a bad day, so it asks for nothing and keeps nothing it does not need.'),
    h('div', { class: 'c-card c-card--raised' },
      h('h2', {}, 'What is stored on this device'),
      stored.length
        ? h('ul', { class: 'c-stored' }, stored.map((s) => h('li', {}, h('code', {}, s.key), ` · ${KEY_MEANING[s.key] || 'FirstHour data'} · ${s.bytes} characters`)))
        : h('p', {}, 'Nothing is stored right now.'),
      h('p', { class: 'c-muted' }, ctx.store.isPersistent() ? 'Saved in this browser, so you can come back later.' : 'Your browser blocks storage, so answers last only until you close this tab.'),
      h('p', { class: 'c-muted' }, 'Pasted text is processed in memory and never saved. Only a blacked-out version is kept, and only when you press Save.'),
      eraseBtn, dialog),
    h('div', { class: 'c-card' },
      h('h2', {}, 'How we keep it private'),
      h('ul', {},
        h('li', {}, 'No account, no analytics, no cookies, no AI model, no server.'),
        h('li', {}, 'The page forbids network requests from its own scripts. This is the exact policy the browser enforces:'),
        h('li', {}, 'The only network activity is your browser loading this app’s own files, and the offline cache that stores them.')),
      h('pre', { class: 'c-preview c-preview--small' }, csp),
      h('p', { class: 'c-muted' }, h('code', {}, "connect-src 'none'"), ' means the app’s code cannot send data out, even by mistake.'),
      h('p', {}, h('strong', {}, 'Offline: '), offline)),
    h('div', { class: 'c-card' },
      h('h2', {}, 'Honest limits'),
      h('ul', {}, LIMITS.map((l) => h('li', {}, l))),
      h('p', { class: 'c-muted' }, LIMITATION_LINE)),
    h('div', { class: 'c-card' },
      h('h2', {}, 'Sources'),
      h('ul', { class: 'c-sources' }, sources)),
    h('div', { class: 'c-card' },
      h('h2', {}, 'Credits'),
      h('p', {}, 'Built for SafeSpace Hacks. All example data is synthetic: the sample incident, phone numbers and messages are made up.'),
      h('p', {}, 'Built with AI assistance (Claude by Anthropic) for planning, code and tests. A human reviewed the result. The app itself contains no AI. Open source, MIT license.'),
      h('p', {}, h('a', { href: href('home') }, 'Back to start'))));
}

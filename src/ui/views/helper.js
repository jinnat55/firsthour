// View: helper mode for a relative; large text, high contrast and a printable action card.
import { h } from '../dom.js';
import { href } from '../router.js';
import { buildPlan } from '../../engine/plan.js';
import { getCountry } from '../../engine/countries.js';
import { hasAnswers, applyPrefs } from '../util.js';

export const TITLE = 'Helping someone else';

/**
 * @param {import('../app.js').ViewContext} ctx
 * @returns {HTMLElement}
 */
export function render(ctx) {
  const prefs = ctx.store.load('prefs', { helper: false, contrast: 'normal' });
  const setPref = (patch) => {
    const next = { ...ctx.store.load('prefs', { helper: false, contrast: 'normal' }), ...patch };
    ctx.store.save('prefs', next);
    applyPrefs(ctx.store);
  };

  const big = h('input', { type: 'checkbox', id: 'pref-helper', checked: !!prefs.helper, on: { change: (e) => { setPref({ helper: e.target.checked }); ctx.announce(e.target.checked ? 'Large text on' : 'Large text off'); } } });
  const contrast = h('input', { type: 'checkbox', id: 'pref-contrast', checked: prefs.contrast === 'high', on: { change: (e) => { setPref({ contrast: e.target.checked ? 'high' : 'normal' }); ctx.announce(e.target.checked ? 'High contrast on' : 'High contrast off'); } } });

  let card;
  if (hasAnswers(ctx.store)) {
    const answers = ctx.store.load('answers', null);
    const plan = buildPlan(answers, { now: new Date() });
    const route = getCountry(answers.country);
    const steps = plan.steps.filter((s) => s.tier === 'now' || s.tier === 'today');
    card = h('article', { class: 'c-card c-card--raised c-actioncard', 'aria-labelledby': 'ac-title' },
      h('h2', { id: 'ac-title' }, 'Action card'),
      h('p', { class: 'c-muted' }, `Printed ${new Date().toLocaleDateString()}. Tick each box as it is done.`),
      h('ol', { class: 'c-checklist' }, steps.map((s) => h('li', {},
        h('span', { class: 'c-box', 'aria-hidden': 'true' }),
        h('div', {}, h('strong', {}, s.title), s.script && h('p', { class: 'c-checklist__say' }, h('em', {}, 'Say: '), s.script))))),
      h('h3', {}, 'Who to contact'),
      h('ul', { class: 'c-lines' }, route.bodies.map((b) => h('li', {},
        h('strong', {}, b.name), b.phone ? ` · ${b.phone}` : '', h('span', { class: 'c-line' }, 'Reference: ______________________')))),
      h('p', { class: 'c-muted' }, 'Use the phone number on the back of the card, not one from a message. Nobody legitimate will ask for gift cards, crypto or remote access to your device.'),
      h('div', { class: 'c-actions' }, h('button', { type: 'button', class: 'c-btn c-btn--primary', on: { click: () => window.print() } }, 'Print this card')));
  } else {
    card = h('div', { class: 'c-card' },
      h('p', {}, 'Answer the four questions together and an action card appears here.'),
      h('a', { class: 'c-btn c-btn--primary', href: href('wizard', { step: 1 }) }, 'Start'));
  }

  return h('section', { class: 'c-view c-helper', 'aria-labelledby': 'view-title' },
    h('h1', { id: 'view-title', tabindex: '-1' }, TITLE),
    h('p', { class: 'c-lead' }, 'Sit with them, stay calm, and do not blame. Scammers are professionals. These settings make the screen easier to read.'),
    h('div', { class: 'c-card u-no-print' },
      h('h2', {}, 'Make it easier to read'),
      h('label', { class: 'c-choice', for: 'pref-helper' }, big, h('span', {}, 'Larger text and bigger buttons')),
      h('label', { class: 'c-choice', for: 'pref-contrast' }, contrast, h('span', {}, 'High contrast'))),
    card);
}

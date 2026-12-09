// View: wizard. Four short steps; answers are saved on every Next and never leave the device.
import { h } from '../dom.js';
import { href } from '../router.js';
import { ELAPSED, EVENTS } from '../../engine/types.js';
import { EVENT_LABELS, EVENT_HINTS, ELAPSED_LABELS } from '../../engine/labels.js';
import { listCountries } from '../../engine/countries.js';
import { validateAnswers } from '../../engine/plan.js';

export const TITLE = 'Tell us what happened';

const STEP_TITLES = ['Where are you?', 'When did it happen?', 'What happened?', 'Details (all optional)'];
const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NZD', 'INR', 'SGD', 'MYR', 'PHP', 'IDR', 'THB', 'HKD', 'TWD', 'JPY', 'ZAR', 'RON'];

/** Best-effort default currency per country so the user rarely has to touch it. */
const DEFAULT_CURRENCY = { US: 'USD', GB: 'GBP', CA: 'CAD', AU: 'AUD', NZ: 'NZD', IN: 'INR', SG: 'SGD', MY: 'MYR', PH: 'PHP', ID: 'IDR', TH: 'THB', HK: 'HKD', TW: 'TWD', JP: 'JPY', ZA: 'ZAR', ES: 'EUR', RO: 'RON' };

/** @param {string} raw */
function parseStep(raw) {
  const n = Number.parseInt(raw, 10);
  return n >= 1 && n <= 4 ? n : 1;
}

/**
 * @param {import('../app.js').ViewContext} ctx
 * @returns {HTMLElement}
 */
export function render(ctx) {
  const step = parseStep(ctx.params.step);
  const saved = ctx.store.load('answers', null) || {};
  /** @type {any} */
  const draft = {
    country: saved.country || '',
    elapsed: saved.elapsed || '',
    what: Array.isArray(saved.what) ? [...saved.what] : [],
    details: { ...(saved.details || {}) },
  };

  const errorBox = h('p', { class: 'c-error-text', id: 'wiz-error', role: 'alert', hidden: true });
  const fail = (msg, focusEl) => {
    errorBox.textContent = msg;
    errorBox.hidden = false;
    ctx.announce(msg);
    if (focusEl) focusEl.focus();
  };

  /** @type {HTMLElement} */
  let body;
  /** @type {() => string|null} read inputs into draft; return an error message or null */
  let collect;
  /** @type {HTMLElement|null} */
  let firstInput = null;

  if (step === 1) {
    const select = h('select', { class: 'c-select', id: 'f-country', 'aria-describedby': 'f-country-hint wiz-error' },
      h('option', { value: '' }, 'Choose your country'),
      listCountries().map((c) => h('option', { value: c.code, selected: draft.country === c.code }, c.code === 'XX' ? 'Other or not listed' : c.name)));
    firstInput = select;
    body = h('div', { class: 'c-field' },
      h('label', { class: 'c-label', for: 'f-country' }, 'Which country are you in right now?'),
      select,
      h('p', { class: 'c-hint', id: 'f-country-hint' }, 'This picks the right places to report. If yours is missing, choose “Other”: you still get the full plan.'));
    collect = () => {
      if (!select.value) return 'Please choose a country, or “Other or not listed”.';
      draft.country = select.value;
      return null;
    };
  } else if (step === 2) {
    const radios = ELAPSED.map((v) => h('label', { class: 'c-choice' },
      h('input', { type: 'radio', name: 'elapsed', value: v, checked: draft.elapsed === v, required: true }),
      h('span', {}, ELAPSED_LABELS[v])));
    body = h('fieldset', { class: 'c-fieldset', 'aria-describedby': 'wiz-error' },
      h('legend', { class: 'c-label' }, 'How long ago did the most recent thing happen?'),
      h('div', { class: 'c-choices' }, radios));
    firstInput = radios[0].querySelector('input');
    collect = () => {
      const picked = body.querySelector('input[name="elapsed"]:checked');
      if (!picked) return 'Please choose how long ago it happened. A guess is fine.';
      draft.elapsed = picked.value;
      return null;
    };
  } else if (step === 3) {
    const boxes = EVENTS.map((v) => h('label', { class: 'c-choice c-choice--tall' },
      h('input', { type: 'checkbox', name: 'what', value: v, checked: draft.what.includes(v) }),
      h('span', {}, h('span', { class: 'c-choice__title' }, EVENT_LABELS[v]), h('span', { class: 'c-hint c-choice__hint' }, EVENT_HINTS[v]))));
    body = h('fieldset', { class: 'c-fieldset', 'aria-describedby': 'wiz-error' },
      h('legend', { class: 'c-label' }, 'Tick everything that applies'),
      h('p', { class: 'c-hint' }, 'It is not your fault. Scammers are professionals. Choose all that fit; you can come back and change this.'),
      h('div', { class: 'c-choices c-choices--grid' }, boxes));
    firstInput = boxes[0].querySelector('input');
    collect = () => {
      const picked = [...body.querySelectorAll('input[name="what"]:checked')].map((i) => i.value);
      if (!picked.length) return 'Please tick at least one thing. If you are not sure, tick “I clicked a link or opened a file”.';
      draft.what = picked;
      return null;
    };
  } else {
    const amount = h('input', { class: 'c-input', id: 'f-amount', type: 'number', inputmode: 'decimal', min: '0', step: 'any', value: draft.details.amount ?? '', 'aria-describedby': 'f-amount-hint' });
    const defCur = draft.details.currency || DEFAULT_CURRENCY[draft.country] || 'USD';
    const currency = h('select', { class: 'c-select', id: 'f-currency', 'aria-label': 'Currency' },
      CURRENCIES.map((c) => h('option', { value: c, selected: c === defCur }, c)));
    const ids = h('textarea', { class: 'c-textarea c-textarea--short', id: 'f-ids', rows: 3, 'aria-describedby': 'f-ids-hint', spellcheck: 'false' }, (draft.details.scammerIds || []).join('\n'));
    const notes = h('textarea', { class: 'c-textarea c-textarea--short', id: 'f-notes', rows: 4, 'aria-describedby': 'f-notes-hint' }, draft.details.notes || '');
    firstInput = amount;
    body = h('div', { class: 'c-stack' },
      h('div', { class: 'c-field' },
        h('label', { class: 'c-label', for: 'f-amount' }, 'How much money was involved?'),
        h('div', { class: 'c-row' }, amount, currency),
        h('p', { class: 'c-hint', id: 'f-amount-hint' }, 'Optional. It is only used to fill in the words you say to your bank.')),
      h('div', { class: 'c-field' },
        h('label', { class: 'c-label', for: 'f-ids' }, 'Phone numbers, emails, websites or usernames the scammer used'),
        ids,
        h('p', { class: 'c-hint', id: 'f-ids-hint' }, 'Optional. One per line. They go into your evidence summary.')),
      h('div', { class: 'c-field' },
        h('label', { class: 'c-label', for: 'f-notes' }, 'Anything else you remember'),
        notes,
        h('p', { class: 'c-hint', id: 'f-notes-hint' }, 'Optional. Card numbers and codes you type here are blacked out in the summary.')));
    collect = () => {
      const raw = amount.value.trim();
      const details = { ...draft.details };
      if (raw === '') { delete details.amount; delete details.currency; } else {
        const n = Number(raw);
        if (!Number.isFinite(n) || n < 0) return 'The amount must be a number, 0 or more. You can also leave it empty.';
        details.amount = n;
        details.currency = currency.value;
      }
      const list = ids.value.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 20);
      if (list.length) details.scammerIds = list; else delete details.scammerIds;
      const note = notes.value.trim();
      if (note.length > 2000) return 'Notes can be up to 2000 characters. Please shorten them a little.';
      if (note) details.notes = note; else delete details.notes;
      draft.details = details;
      return null;
    };
  }

  const persist = () => ctx.store.save('answers', { ...saved, ...draft, createdAt: saved.createdAt || new Date().toISOString() });

  const next = (e) => {
    e.preventDefault();
    errorBox.hidden = true;
    const err = collect();
    if (err) { fail(err, firstInput); return; }
    if (step < 4) {
      persist();
      ctx.navigate('wizard', { step: step + 1 });
      return;
    }
    const final = { ...draft, createdAt: new Date().toISOString() };
    const result = validateAnswers(final);
    if (!result.ok) { fail(`Something is missing (${result.errors.join(', ')}). Please go back and check.`); return; }
    ctx.store.save('answers', final);
    ctx.navigate('plan');
  };

  const backHref = step === 1 ? href('home') : href('wizard', { step: step - 1 });
  const form = h('form', { class: 'c-card c-card--raised c-form', novalidate: true, on: { submit: next } },
    h('p', { class: 'c-step-count', id: 'wiz-count' }, `Step ${step} of 4`),
    h('progress', { class: 'c-progress', max: 4, value: step, 'aria-labelledby': 'wiz-count' }, `Step ${step} of 4`),
    h('h2', { class: 'c-form__title' }, STEP_TITLES[step - 1]),
    body,
    errorBox,
    h('div', { class: 'c-actions c-actions--split' },
      h('a', { class: 'c-btn', href: backHref }, 'Back'),
      h('button', { class: `c-btn c-btn--primary${step === 4 ? ' c-btn--urgent' : ''}`, type: 'submit' }, step === 4 ? 'Build my plan' : 'Next')));

  return h('section', { class: 'c-view c-wizard', 'aria-labelledby': 'view-title' },
    h('h1', { id: 'view-title', tabindex: '-1' }, TITLE),
    h('p', { class: 'c-muted' }, 'Nothing here is sent anywhere. Answer what you can; rough is fine.'),
    form);
}

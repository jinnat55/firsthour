// View: where to report. Bank first, then official bodies for the chosen country.
import { h } from '../dom.js';
import { href } from '../router.js';
import { getCountry, listCountries } from '../../engine/countries.js';

export const TITLE = 'Where to report';

const ROLE_LABEL = { bank: 'Bank or payment provider', police: 'Police', cyber: 'Cybercrime', consumer: 'Consumer protection', idtheft: 'Identity theft', telecom: 'Telecom' };

/**
 * @param {import('../app.js').ViewContext} ctx
 * @returns {HTMLElement}
 */
export function render(ctx) {
  const answers = ctx.store.load('answers', null);
  const stored = ctx.params.country;
  const code = (stored || (answers && answers.country) || 'XX').toUpperCase();
  const route = getCountry(code);
  const refs = ctx.store.load('refs', {});

  const select = h('select', {
    class: 'c-select', id: 'rep-country',
    on: { change: (e) => switchTo(e.target.value) },
  }, listCountries().map((c) => h('option', { value: c.code, selected: c.code === route.code }, c.code === 'XX' ? 'Other or not listed' : c.name)));

  function switchTo(next) {
    // Local view state only: answers are not changed.
    const root = document.getElementById('view');
    const fake = { ...ctx, params: { ...ctx.params, country: next } };
    const node = render(fake);
    root.replaceChildren(node);
    const sel = node.querySelector('#rep-country');
    if (sel) sel.focus();
    ctx.announce(`Showing routes for ${getCountry(next).name}`);
  }

  const cards = route.bodies.map((b, i) => {
    const id = `ref-${i}`;
    const refInput = h('input', {
      class: 'c-input', id, type: 'text', maxlength: 64, autocomplete: 'off', value: refs[b.name] || '',
      'aria-describedby': `${id}-hint`,
      on: { change: (e) => { const r = ctx.store.load('refs', {}); const v = e.target.value.trim().slice(0, 64); if (v) r[b.name] = v; else delete r[b.name]; ctx.store.save('refs', r); ctx.announce('Reference saved on this device'); } },
    });
    return h('li', { class: 'c-card c-body' },
      h('div', { class: 'c-body__head' },
        h('span', { class: 'c-order', 'aria-hidden': 'true' }, i + 1),
        h('div', {},
          h('h3', { class: 'c-body__name' }, b.name),
          h('span', { class: 'c-chip c-chip--role' }, ROLE_LABEL[b.role] || b.role))),
      h('div', { class: 'c-actions' },
        h('a', { class: 'c-btn c-btn--primary', href: b.url, target: '_blank', rel: 'noreferrer noopener', 'aria-label': `Open ${b.name} official site in a new tab` }, 'Open official site'),
        b.phone && h('a', { class: 'c-btn', href: `tel:${b.phone.replace(/[^\d+]/g, '')}` }, `Call ${b.phone}`)),
      h('div', { class: 'c-field' },
        h('label', { class: 'c-label', for: id }, 'Your reference or case number'),
        refInput,
        h('p', { class: 'c-hint', id: `${id}-hint` }, 'Optional. Saved on this device only and added to your evidence summary.')));
  });

  return h('section', { class: 'c-view c-report', 'aria-labelledby': 'view-title' },
    h('h1', { id: 'view-title', tabindex: '-1' }, TITLE),
    h('div', { class: 'c-card' },
      h('div', { class: 'c-field' },
        h('label', { class: 'c-label', for: 'rep-country' }, 'Country'),
        select,
        h('p', { class: 'c-hint' }, 'Changing this only changes what you see here, not your plan.'))),
    h('div', { class: 'c-banner c-banner--critical' }, h('p', { class: 'c-banner__head' }, route.bankFirstNote)),
    h('ol', { class: 'c-bodies' }, cards),
    h('p', { class: 'c-muted' }, 'Always check numbers and addresses on the official site. ',
      h('a', { href: route.source, target: '_blank', rel: 'noreferrer noopener' }, 'Source for this list'), ` (checked ${route.lastChecked}).`),
    !answers && h('p', {}, h('a', { href: href('wizard', { step: 1 }) }, 'Get your full plan')));
}

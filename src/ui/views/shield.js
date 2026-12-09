// View: recovery-scam shield. Never says "safe": the best answer is "no known warning signs, which is not proof".
import { h } from '../dom.js';
import { assessRecoveryOffer, ALWAYS_ADVICE } from '../../engine/recoveryScam.js';
import { SAMPLE_RECOVERY_MESSAGE } from '../../engine/sample.js';

export const TITLE = 'Recovery-scam shield';

const LEVEL = {
  high: { cls: 'high', head: 'High risk: this looks like a recovery scam', icon: '!' },
  medium: { cls: 'medium', head: 'Warning signs found', icon: '!' },
  unclear: { cls: 'unclear', head: 'No known warning signs found', icon: '?' },
};

/**
 * @param {import('../app.js').ViewContext} ctx
 * @returns {HTMLElement}
 */
export function render(ctx) {
  const input = h('textarea', { class: 'c-textarea', id: 'sh-input', rows: 8, spellcheck: 'false', 'aria-describedby': 'sh-hint' });
  const result = h('div', { class: 'c-result', id: 'sh-result', 'aria-live': 'polite' });

  function check() {
    const text = input.value;
    if (!text.trim()) { result.replaceChildren(h('p', { class: 'c-error-text' }, 'Paste the message or offer first.')); ctx.announce('Paste the message first'); return; }
    const r = assessRecoveryOffer(text);
    const meta = LEVEL[r.level] || LEVEL.unclear;
    const unclear = r.level === 'unclear';
    result.replaceChildren(...[
      h('div', { class: `c-verdict c-verdict--${meta.cls}` },
        h('span', { class: 'c-verdict__icon', 'aria-hidden': 'true' }, meta.icon),
        h('div', {},
          h('h2', { class: 'c-verdict__head' }, meta.head),
          unclear && h('p', {}, 'No known warning signs found. That does not mean it is safe.'))),
      r.matched.length > 0 && h('div', {},
        h('h3', {}, 'What we noticed'),
        h('ul', { class: 'c-signals' }, r.matched.map((m) => h('li', {},
          h('strong', {}, m.label), h('br'), h('span', { class: 'c-muted' }, 'In the text: '), h('q', {}, m.match))))),
      h('div', { class: 'c-card c-card--note' },
        h('h3', {}, 'What to do'),
        h('p', {}, ALWAYS_ADVICE),
        r.advice.length > ALWAYS_ADVICE.length && h('p', {}, r.advice.slice(ALWAYS_ADVICE.length).trim()))].filter(Boolean));
    ctx.announce(meta.head);
  }

  return h('section', { class: 'c-view c-shield', 'aria-labelledby': 'view-title' },
    h('h1', { id: 'view-title', tabindex: '-1' }, TITLE),
    h('p', { class: 'c-lead' }, 'After a scam, many people get a second message: “We can get your money back.” Most of these are the same scam again. Paste it here to check for the usual warning signs.'),
    h('div', { class: 'c-card c-card--raised' },
      h('label', { class: 'c-label', for: 'sh-input' }, 'Paste the message or offer'),
      input,
      h('p', { class: 'c-hint', id: 'sh-hint' }, 'Checked on this device with fixed rules, not AI. Nothing is stored.'),
      h('div', { class: 'c-actions' },
        h('button', { type: 'button', class: 'c-btn c-btn--primary', on: { click: check } }, 'Check this message'),
        h('button', { type: 'button', class: 'c-btn', on: { click: () => { input.value = SAMPLE_RECOVERY_MESSAGE; check(); } } }, 'Try a sample'))),
    result,
    h('p', { class: 'c-muted' }, 'This check finds common patterns. A message with no warning signs is still not proof that it is genuine. Only trust a contact you started yourself, using a number from your bank’s own website or card.'));
}

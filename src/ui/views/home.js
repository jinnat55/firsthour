// View: home. Hero with a glossy shield + hourglass, one promise, one primary action.
import { h } from '../dom.js';
import { svg, prefersReducedMotion, SAMPLE_ANSWERS } from '../util.js';
import { href } from '../router.js';
import { LIMITATION_LINE } from '../../engine/labels.js';

export const TITLE = 'FirstHour';

/** Glossy shield with an hourglass; decorative (aria-hidden). */
function heroArt() {
  const defs = svg('defs', {},
    svg('linearGradient', { id: 'hs-body', x1: 0, y1: 0, x2: 0, y2: 1 },
      svg('stop', { offset: 0, 'stop-color': '#5EEAD4' }), svg('stop', { offset: 1, 'stop-color': '#0F9D8F' })),
    svg('linearGradient', { id: 'hs-rim', x1: 0, y1: 0, x2: 1, y2: 1 },
      svg('stop', { offset: 0, 'stop-color': '#CFFBF3' }), svg('stop', { offset: 1, 'stop-color': '#0B5F58' })),
    svg('linearGradient', { id: 'hs-gloss', x1: 0, y1: 0, x2: 0, y2: 1 },
      svg('stop', { offset: 0, 'stop-color': '#FFFFFF', 'stop-opacity': 0.55 }), svg('stop', { offset: 1, 'stop-color': '#FFFFFF', 'stop-opacity': 0 })),
    svg('linearGradient', { id: 'hs-sand', x1: 0, y1: 0, x2: 0, y2: 1 },
      svg('stop', { offset: 0, 'stop-color': '#FCD581' }), svg('stop', { offset: 1, 'stop-color': '#F59E0B' })),
    svg('radialGradient', { id: 'hs-glow', cx: '50%', cy: '50%', r: '50%' },
      svg('stop', { offset: 0, 'stop-color': '#2BD4BD', 'stop-opacity': 0.45 }), svg('stop', { offset: 1, 'stop-color': '#2BD4BD', 'stop-opacity': 0 })),
    svg('filter', { id: 'hs-shadow', x: '-30%', y: '-30%', width: '160%', height: '170%' },
      svg('feDropShadow', { dx: 0, dy: 18, stdDeviation: 14, 'flood-color': '#000000', 'flood-opacity': 0.5 })),
    svg('clipPath', { id: 'hs-clip' }, svg('path', { d: 'M160 34 L270 74 V158 C270 232 224 282 160 308 C96 282 50 232 50 158 V74 Z' })));
  return svg('svg', { viewBox: '0 0 320 340', class: 'c-hero__svg', 'aria-hidden': 'true', focusable: 'false' },
    defs,
    svg('ellipse', { cx: 160, cy: 170, rx: 150, ry: 150, fill: 'url(#hs-glow)' }),
    svg('g', { filter: 'url(#hs-shadow)' },
      svg('path', { d: 'M160 24 L282 68 V158 C282 240 232 294 160 322 C88 294 38 240 38 158 V68 Z', fill: 'url(#hs-rim)' }),
      svg('path', { d: 'M160 34 L270 74 V158 C270 232 224 282 160 308 C96 282 50 232 50 158 V74 Z', fill: 'url(#hs-body)' })),
    svg('g', { 'clip-path': 'url(#hs-clip)' },
      svg('path', { d: 'M40 60 L280 60 L280 150 C220 120 120 120 40 160 Z', fill: 'url(#hs-gloss)' })),
    // hourglass
    svg('g', { transform: 'translate(160 172)' },
      svg('path', { d: 'M-38 -62 H38 M-38 62 H38', stroke: '#061224', 'stroke-width': 9, 'stroke-linecap': 'round' }),
      svg('path', { d: 'M-30 -58 H30 C30 -20 6 -8 0 0 C6 8 30 20 30 58 H-30 C-30 20 -6 8 0 0 C-6 -8 -30 -20 -30 -58 Z', fill: '#0A1B33', 'fill-opacity': 0.88, stroke: '#061224', 'stroke-width': 4, 'stroke-linejoin': 'round' }),
      svg('path', { d: 'M-18 -50 H18 C16 -26 4 -14 0 -6 C-4 -14 -16 -26 -18 -50 Z', fill: 'url(#hs-sand)', class: 'c-hero__sand-top' }),
      svg('path', { d: 'M0 -4 V30', stroke: '#FBBF4D', 'stroke-width': 2.5, 'stroke-linecap': 'round', class: 'c-hero__stream' }),
      svg('path', { d: 'M-24 56 C-18 34 -6 30 0 24 C6 30 18 34 24 56 Z', fill: 'url(#hs-sand)' }),
      svg('path', { d: 'M-22 -54 C-24 -30 -14 -20 -10 -12', stroke: '#FFFFFF', 'stroke-opacity': 0.5, 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' })));
}

/**
 * @param {import('../app.js').ViewContext} ctx
 * @returns {HTMLElement}
 */
export function render(ctx) {
  const art = h('div', { class: 'c-hero__art c-tilt' }, heroArt());
  const hero = h('div', { class: 'c-hero__visual' }, art);
  if (!prefersReducedMotion()) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      art.style.setProperty('--fh-tilt-y', `${(x * 14).toFixed(2)}deg`);
      art.style.setProperty('--fh-tilt-x', `${(-y * 14).toFixed(2)}deg`);
    });
    hero.addEventListener('pointerleave', () => {
      art.style.setProperty('--fh-tilt-x', '0deg');
      art.style.setProperty('--fh-tilt-y', '0deg');
    });
  }

  const trySample = h('button', {
    type: 'button',
    class: 'c-btn',
    on: {
      click: () => {
        ctx.store.save('answers', { ...SAMPLE_ANSWERS, createdAt: new Date().toISOString() });
        ctx.store.save('progress', {});
        ctx.navigate('plan');
      },
    },
  }, 'Try a sample incident');

  return h('section', { class: 'c-view c-hero', 'aria-labelledby': 'view-title' },
    h('div', { class: 'c-hero__copy' },
      h('p', { class: 'c-eyebrow' }, 'Private. Offline. No account.'),
      h('h1', { id: 'view-title', tabindex: '-1' }, 'The first hour after a scam decides a lot.'),
      h('p', { class: 'c-lead' }, 'Answer four short questions. Get an ordered plan: who to call first, the exact words to say, and what to save as proof. It runs on this device and sends nothing anywhere.'),
      h('div', { class: 'c-actions' },
        h('a', { class: 'c-btn c-btn--urgent c-btn--lg', href: href('wizard', { step: 1 }) }, 'I think I was scammed'),
        trySample),
      h('p', { class: 'c-hero__badge' },
        h('a', { href: href('trust') }, 'Nothing leaves this device. See how we prove it.')),
      h('ul', { class: 'c-pills', 'aria-label': 'What FirstHour gives you' },
        h('li', { class: 'c-pill' }, 'Ordered plan'),
        h('li', { class: 'c-pill' }, 'Words to say'),
        h('li', { class: 'c-pill' }, 'Private evidence redactor'),
        h('li', { class: 'c-pill' }, 'Recovery-scam check')),
      h('p', { class: 'c-muted c-limit' }, LIMITATION_LINE)),
    hero);
}

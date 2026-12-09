// View: plan. Built from saved answers every time; checkboxes persist in store 'progress'.
import { h } from '../dom.js';
import { href } from '../router.js';
import { buildPlan } from '../../engine/plan.js';
import { SOURCES } from '../../engine/steps.js';
import { TIERS } from '../../engine/types.js';
import { TIER_LABELS, CERTAINTY_LABELS, LIMITATION_LINE } from '../../engine/labels.js';
import { copyText, flashLabel, hasAnswers } from '../util.js';

export const TITLE = 'Your plan';

const URGENCY_COPY = {
  critical: ['Act now: minutes matter.', 'Banks can sometimes stop a payment only while it is fresh. Start with the first step below.'],
  high: ['Act today.', 'Some options have narrowed, but reporting now still matters. Work from the top.'],
  normal: ['You have time, so do this in order.', 'Nothing here is urgent to the minute. Still, finish the first steps today.'],
};

/** @param {string[]} ids @param {Record<string,boolean>} p */
function progressText(ids, p) {
  return `${ids.filter((id) => p[id]).length} of ${ids.length} steps done. Your ticks stay on this device.`;
}

/** @param {any} step @param {import('../app.js').ViewContext} ctx @param {Record<string,boolean>} progress */
function stepItem(step, ctx, progress) {
  const src = SOURCES[step.sourceKey];
  const checkId = `chk-${step.id}`;
  const li = h('li', { class: `c-step c-card${progress[step.id] ? ' is-done' : ''}`, id: `step-${step.id}` });
  const check = h('input', {
    type: 'checkbox', class: 'c-step__check', id: checkId, checked: !!progress[step.id],
    on: {
      change: (e) => {
        const p = ctx.store.load('progress', {});
        if (e.target.checked) p[step.id] = true; else delete p[step.id];
        ctx.store.save('progress', p);
        li.classList.toggle('is-done', e.target.checked);
        const note = document.getElementById('plan-progress');
        if (note && note.dataset.ids) note.textContent = progressText(note.dataset.ids.split(' '), p);
        ctx.announce(e.target.checked ? `Marked done: ${step.title}` : `Marked not done: ${step.title}`);
      },
    },
  });
  const head = h('div', { class: 'c-step__head' },
    check,
    h('label', { class: 'c-step__title', for: checkId }, step.title));
  const chips = h('div', { class: 'c-chips' },
    h('span', { class: `c-chip c-chip--${step.certainty}` }, CERTAINTY_LABELS[step.certainty]),
    src && h('a', { class: 'c-chip c-chip--source', href: src.url, target: '_blank', rel: 'noreferrer noopener', 'aria-label': `Source: ${src.title}, checked ${src.lastChecked}. Opens in a new tab.` },
      `${src.publisher} · checked ${src.lastChecked}`));
  let script = null;
  if (step.script) {
    const btn = h('button', { type: 'button', class: 'c-btn c-btn--small', 'aria-label': `Copy the words to say for: ${step.title}` }, 'Copy');
    btn.addEventListener('click', async () => {
      const ok = await copyText(step.script);
      flashLabel(btn, ok ? 'Copied' : 'Select and copy');
      ctx.announce(ok ? 'Copied to clipboard' : 'Could not copy. Select the text and copy it.');
    });
    script = h('div', { class: 'c-scriptbox' },
      h('p', { class: 'c-script__label' }, 'What to say'),
      h('blockquote', { class: 'c-script' }, step.script),
      btn);
  }
  li.append(...[head, h('p', { class: 'c-step__why' }, step.why), h('ul', { class: 'c-step__how' }, step.how.map((x) => h('li', {}, x))), script, chips].filter(Boolean));
  return li;
}

/**
 * @param {import('../app.js').ViewContext} ctx
 * @returns {HTMLElement}
 */
export function render(ctx) {
  const title = h('h1', { id: 'view-title', tabindex: '-1' }, TITLE);
  if (!hasAnswers(ctx.store)) {
    return h('section', { class: 'c-view', 'aria-labelledby': 'view-title' }, title,
      h('div', { class: 'c-card' },
        h('p', {}, 'You have not told us what happened yet. It takes about a minute.'),
        h('a', { class: 'c-btn c-btn--primary', href: href('wizard', { step: 1 }) }, 'Start')));
  }
  const answers = ctx.store.load('answers', null);
  let plan;
  try {
    plan = buildPlan(answers, { now: new Date() });
  } catch {
    return h('section', { class: 'c-view', 'aria-labelledby': 'view-title' }, title,
      h('div', { class: 'c-card c-card--warning' },
        h('p', {}, 'Your saved answers look incomplete. Please run through the questions again.'),
        h('a', { class: 'c-btn c-btn--primary', href: href('wizard', { step: 1 }) }, 'Start again')));
  }
  const progress = ctx.store.load('progress', {});
  const [uHead, uBody] = URGENCY_COPY[plan.urgency];

  const tiers = TIERS.map((tier) => {
    const items = plan.steps.filter((s) => s.tier === tier);
    if (!items.length) return null;
    return h('section', { class: `c-tier c-tier--${tier}`, 'aria-labelledby': `tier-${tier}` },
      h('h2', { class: 'c-tier__title', id: `tier-${tier}` }, TIER_LABELS[tier], h('span', { class: 'c-tier__count' }, ` (${items.length})`)),
      h('ol', { class: 'c-steps' }, items.map((s) => stepItem(s, ctx, progress))));
  });

  return h('section', { class: 'c-view c-plan', 'aria-labelledby': 'view-title' },
    title,
    h('div', { class: `c-banner c-banner--${plan.urgency}`, role: 'status' },
      h('div', {}, h('p', { class: 'c-banner__head' }, uHead), h('p', { class: 'c-muted' }, uBody))),
    h('p', { class: 'c-progress-note', id: 'plan-progress', 'data-ids': plan.steps.map((s) => s.id).join(' ') }, progressText(plan.steps.map((s) => s.id), progress)),
    tiers,
    h('section', { class: 'c-card', 'aria-labelledby': 'next-title' },
      h('h2', { id: 'next-title' }, 'Next'),
      h('div', { class: 'c-actions' },
        h('a', { class: 'c-btn c-btn--primary', href: href('report') }, 'Where to report'),
        h('a', { class: 'c-btn', href: href('evidence') }, 'Save evidence safely'),
        h('a', { class: 'c-btn', href: href('shield') }, 'Check a “recovery” offer'),
        h('a', { class: 'c-btn', href: href('helper') }, 'Helping someone else?'))),
    h('section', { class: 'c-card c-card--note', 'aria-labelledby': 'notes-title' },
      h('h2', { id: 'notes-title' }, 'Good to know'),
      h('ul', {}, plan.notes.map((n) => h('li', {}, n)), h('li', {}, LIMITATION_LINE)),
      h('p', { class: 'c-muted' }, `Plan generated ${new Date(plan.generatedAt).toLocaleString()}. `,
        h('a', { href: href('wizard', { step: 1 }) }, 'Change my answers'))));
}

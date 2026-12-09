// View: evidence redactor. Pasted text is processed in memory; only redacted text is saved, and only on request.
import { h } from '../dom.js';
import { href } from '../router.js';
import { findSensitive, applyRedactions } from '../../engine/redact.js';
import { buildEvidenceSummary } from '../../engine/evidence.js';
import { buildPlan } from '../../engine/plan.js';
import { buildIcs, defaultReminders } from '../../engine/ics.js';
import { SAMPLE_MESSAGE } from '../../engine/sample.js';
import { copyText, downloadText, flashLabel, hasAnswers } from '../util.js';

export const TITLE = 'Save evidence safely';

const TYPE_LABEL = { card: 'Card number', iban: 'Bank account (IBAN)', otp: 'One-time code', email: 'Email address', phone: 'Phone number' };
const MAX_SAVED = 10;

/**
 * @param {import('../app.js').ViewContext} ctx
 * @returns {HTMLElement}
 */
export function render(ctx) {
  const title = h('h1', { id: 'view-title', tabindex: '-1' }, TITLE);
  /** @type {any[]} */
  let findings = [];
  const input = h('textarea', { class: 'c-textarea', id: 'ev-input', rows: 8, spellcheck: 'false', 'aria-describedby': 'ev-hint' });
  const preview = h('pre', { class: 'c-preview', id: 'ev-preview' });
  const list = h('ul', { class: 'c-findings', 'aria-label': 'Sensitive items found' });
  const saveBtn = h('button', { type: 'button', class: 'c-btn c-btn--primary', disabled: true }, 'Save the redacted version');
  const savedBox = h('div', {});
  const saveNote = h('p', { class: 'c-error-text', hidden: true });

  const redacted = () => applyRedactions(input.value, findings);

  function paintFindings() {
    const items = findings.map((f, i) => {
      const id = `fd-${i}`;
      const masked = '••••';
      return h('li', { class: 'c-finding' },
        h('input', {
          type: 'checkbox', id, checked: f.redact,
          on: { change: (e) => { f.redact = e.target.checked; paintPreview(); } },
        }),
        h('label', { for: id }, h('strong', {}, TYPE_LABEL[f.type] || f.type), ' ', h('span', { class: 'c-muted' }, `(${masked}) will become `), h('code', {}, f.replacement)));
    });
    list.replaceChildren(...items);
    const empty = document.getElementById('ev-empty');
    if (empty) empty.hidden = input.value.length > 0;
  }
  function paintPreview() {
    preview.textContent = input.value ? redacted() : 'Your blacked-out text will appear here.';
    saveBtn.disabled = !input.value.trim();
  }
  input.addEventListener('input', () => {
    findings = findSensitive(input.value);
    paintFindings();
    paintPreview();
    ctx.announce(findings.length ? `${findings.length} sensitive items found and ready to black out` : 'No sensitive items found');
  });

  function paintSaved() {
    const saved = ctx.store.load('evidence', []);
    savedBox.replaceChildren(
      h('h3', {}, `Saved redacted messages (${saved.length} of ${MAX_SAVED})`),
      saved.length
        ? h('ol', { class: 'c-saved' }, saved.map((t, i) => h('li', {},
          h('pre', { class: 'c-preview c-preview--small' }, t.length > 240 ? `${t.slice(0, 240)}…` : t),
          h('button', {
            type: 'button', class: 'c-btn c-btn--small', 'aria-label': `Remove saved message ${i + 1}`,
            on: { click: () => { const s = ctx.store.load('evidence', []); s.splice(i, 1); saveNote.hidden = true; ctx.store.save('evidence', s); paintSaved(); paintSummary(); ctx.announce('Removed'); } },
          }, 'Remove'))))
        : h('p', { class: 'c-muted' }, 'Nothing saved yet.'));
  }

  saveBtn.addEventListener('click', () => {
    const text = redacted().trim().slice(0, 20000);
    if (!text) return;
    const saved = ctx.store.load('evidence', []);
    if (saved.length >= MAX_SAVED) { saveNote.textContent = `You can keep ${MAX_SAVED} messages. Remove one first.`; saveNote.hidden = false; ctx.announce(saveNote.textContent); return; }
    saved.push(text);
    ctx.store.save('evidence', saved);
    input.value = '';
    findings = [];
    paintFindings(); paintPreview(); paintSaved(); paintSummary();
    ctx.announce('Saved the blacked-out version. The original was not stored.');
  });

  // Summary + exports (need answers)
  const summaryOut = h('pre', { class: 'c-preview c-preview--summary', id: 'ev-summary', tabindex: '0', 'aria-label': 'Evidence summary' });
  const exportBox = h('div', { class: 'c-actions' });
  /** @type {null|(() => string)} */
  let makeSummary = null;
  let makeIcs = null;
  if (hasAnswers(ctx.store)) {
    const answers = ctx.store.load('answers', null);
    makeSummary = () => {
      const now = new Date();
      const plan = buildPlan(answers, { now });
      return buildEvidenceSummary({ answers, plan, redactedMessages: ctx.store.load('evidence', []), refs: ctx.store.load('refs', {}), done: ctx.store.load('progress', {}), now });
    };
    makeIcs = () => {
      const now = new Date();
      return buildIcs(defaultReminders(buildPlan(answers, { now }), now), { now });
    };
  }
  function paintSummary() {
    if (!makeSummary) { summaryOut.textContent = 'Answer the four questions first and your summary will appear here.'; return; }
    try { summaryOut.textContent = makeSummary(); } catch { summaryOut.textContent = 'Could not build the summary from the saved answers.'; }
  }
  if (makeSummary) {
    const copyBtn = h('button', { type: 'button', class: 'c-btn' }, 'Copy summary');
    copyBtn.addEventListener('click', async () => { const ok = await copyText(makeSummary()); flashLabel(copyBtn, ok ? 'Copied' : 'Select and copy'); ctx.announce(ok ? 'Summary copied' : 'Could not copy'); });
    exportBox.append(
      copyBtn,
      h('button', { type: 'button', class: 'c-btn', on: { click: () => downloadText('firsthour-summary.txt', makeSummary()) } }, 'Download .txt'),
      h('button', { type: 'button', class: 'c-btn', on: { click: () => window.print() } }, 'Print'),
      h('button', { type: 'button', class: 'c-btn', on: { click: () => downloadText('firsthour-reminders.ics', makeIcs(), 'text/calendar;charset=utf-8') } }, 'Add follow-up reminders (.ics)'));
  } else {
    exportBox.append(h('a', { class: 'c-btn c-btn--primary', href: href('wizard', { step: 1 }) }, 'Answer the questions'));
  }

  paintFindings(); paintPreview(); paintSaved(); paintSummary();

  return h('section', { class: 'c-view c-evidence', 'aria-labelledby': 'view-title' },
    title,
    h('p', { class: 'c-lead' }, 'Paste a scam message, then black out card numbers, codes, emails and phone numbers before you keep or share it. This all happens in your browser. The original is never saved.'),
    h('div', { class: 'c-card c-card--raised' },
      h('label', { class: 'c-label', for: 'ev-input' }, 'Paste the message or text'),
      input,
      h('p', { class: 'c-hint', id: 'ev-hint' }, 'Uncheck anything you want to keep visible, such as the scammer’s phone number.'),
      h('div', { class: 'c-actions' },
        h('button', { type: 'button', class: 'c-btn', on: { click: () => { input.value = SAMPLE_MESSAGE; input.dispatchEvent(new Event('input')); input.focus(); } } }, 'Try a sample message'))),
    h('div', { class: 'c-card' },
      h('h2', {}, 'What we found'),
      h('p', { class: 'c-muted', id: 'ev-empty' }, 'Paste something above to see what gets blacked out.'),
      list,
      h('h3', {}, 'Blacked-out version'),
      preview,
      saveBtn, saveNote),
    h('div', { class: 'c-card' }, savedBox),
    h('div', { class: 'c-card c-card--raised c-print-area' },
      h('h2', {}, 'Your evidence summary'),
      h('p', { class: 'c-muted' }, 'One page for your bank or the police. It includes only what you entered and the redacted messages you saved.'),
      summaryOut,
      exportBox));
}

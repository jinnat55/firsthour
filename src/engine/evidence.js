// Evidence summary: plain text the user copies, prints or gives to bank/police. PURE.
import { EVENT_LABELS, ELAPSED_LABELS, TIER_LABELS, LIMITATION_LINE } from './labels.js';
import { redact } from './redact.js';
/** @typedef {import('./types.js').IncidentAnswers} IncidentAnswers */
/** @typedef {import('./types.js').Plan} Plan */

/**
 * Build a plain-text summary. Messages must already be redacted by the caller; free-text notes are
 * redacted here as well. Section order: header, what happened, when, amount, scammer identifiers,
 * messages, reports made, steps, footer.
 * @param {{ answers: IncidentAnswers, plan: Plan, redactedMessages: string[], refs: Record<string,string>, done: Record<string,boolean>, now: Date }} input
 * @returns {string}
 */
export function buildEvidenceSummary({ answers, plan, redactedMessages, refs, done, now }) {
  const d = answers.details || {};
  const out = [];
  out.push('FIRSTHOUR INCIDENT SUMMARY');
  out.push(`Generated: ${now.toISOString()}`);
  out.push('Prepared privately on my own device.');
  out.push('');

  out.push('WHAT HAPPENED');
  for (const e of answers.what) out.push(`- ${EVENT_LABELS[e] || e}`);
  if (d.notes && d.notes.trim()) out.push(`Notes: ${redact(d.notes.trim()).text}`);
  out.push('');

  out.push('WHEN');
  out.push(`${ELAPSED_LABELS[answers.elapsed] || answers.elapsed} (recorded ${answers.createdAt || now.toISOString()})`);
  out.push(`Country: ${answers.country}`);
  out.push('');

  out.push('AMOUNT');
  out.push(typeof d.amount === 'number' ? `${d.currency ? `${d.currency.toUpperCase()} ` : ''}${d.amount}` : 'Not recorded');
  out.push('');

  out.push('SCAMMER IDENTIFIERS (phone numbers, accounts, links, wallets)');
  if (d.scammerIds && d.scammerIds.length) for (const id of d.scammerIds) out.push(`- ${id}`);
  else out.push('None recorded');
  out.push('');

  out.push('MESSAGES (codes, card numbers and similar are hidden)');
  if (redactedMessages.length) redactedMessages.forEach((m, i) => out.push(`${i + 1}. ${m.replace(/\s+/g, ' ').trim()}`));
  else out.push('None saved');
  out.push('');

  out.push('REPORTS MADE (who and reference number)');
  const made = Object.entries(refs || {}).filter(([, v]) => v && String(v).trim());
  if (made.length) for (const [body, ref] of made) out.push(`- ${body}: ${String(ref).trim()}`);
  else out.push('None recorded yet');
  out.push('');

  out.push('STEPS');
  for (const s of plan.steps) out.push(`${done && done[s.id] ? '[x]' : '[ ]'} ${TIER_LABELS[s.tier]}: ${s.title}`);
  out.push('');

  out.push(LIMITATION_LINE);
  return `${out.join('\n')}\n`;
}

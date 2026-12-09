// Plan engine: answers -> ordered, time-aware plan. PURE and deterministic (inject `now`).
import { TIERS, ELAPSED, EVENTS } from './types.js';
import { STEPS, SOURCES } from './steps.js';

/** @typedef {import('./types.js').IncidentAnswers} IncidentAnswers */
/** @typedef {import('./types.js').PlanStep} PlanStep */
/** @typedef {import('./types.js').AppliesWhen} AppliesWhen */
/** @typedef {import('./types.js').Plan} Plan */

const PAID = ['paid_card', 'paid_bank_transfer', 'paid_payment_app', 'paid_gift_card', 'paid_crypto', 'paid_cash_or_courier'];
const SHARED = ['shared_card_details', 'shared_otp', 'shared_password', 'shared_id_documents'];
const CRITICAL_EVENTS = ['paid_card', 'paid_bank_transfer', 'paid_payment_app', 'paid_crypto', 'shared_otp', 'shared_card_details', 'remote_access'];

/** Words used inside scripts, with their own article so the sentence reads naturally. */
const METHOD_WORDS = Object.freeze({
  paid_card: 'a card payment',
  paid_bank_transfer: 'a bank transfer',
  paid_payment_app: 'a payment-app transfer',
  paid_gift_card: 'a gift-card purchase',
  paid_crypto: 'a cryptocurrency transfer',
  paid_cash_or_courier: 'a cash or courier payment',
});

const TIME_WORDS = Object.freeze({
  under_1h: 'less than an hour ago',
  under_24h: 'in the last 24 hours',
  under_7d: 'in the last week',
  over_7d: 'more than a week ago',
});

/**
 * Validate wizard answers. Unknown country codes are allowed (engine falls back to 'XX').
 * @param {unknown} answers
 * @returns {{ ok: boolean, errors: string[] }}
 */
export function validateAnswers(answers) {
  /** @type {string[]} */
  const errors = [];
  if (!answers || typeof answers !== 'object') return { ok: false, errors: ['answers'] };
  const a = /** @type {Record<string, any>} */ (answers);
  if (typeof a.country !== 'string' || !/^[A-Z]{2}$/.test(a.country)) errors.push('country');
  if (!ELAPSED.includes(a.elapsed)) errors.push('elapsed');
  if (!Array.isArray(a.what) || a.what.length === 0) errors.push('what');
  else a.what.forEach((e, i) => { if (!EVENTS.includes(e)) errors.push(`what[${i}]`); });
  const d = a.details;
  if (d !== undefined && d !== null) {
    if (typeof d !== 'object') errors.push('details');
    else {
      if (d.amount !== undefined && !(typeof d.amount === 'number' && Number.isFinite(d.amount) && d.amount >= 0)) errors.push('details.amount');
      if (d.notes !== undefined && !(typeof d.notes === 'string' && d.notes.length <= 2000)) errors.push('details.notes');
    }
  }
  return { ok: errors.length === 0, errors };
}

/**
 * True when every present key of `when` matches `answers` (AND across keys, OR within a key).
 * @param {AppliesWhen} when
 * @param {IncidentAnswers} answers
 * @returns {boolean}
 */
export function matchesWhen(when, answers) {
  if (!when) return true;
  if (when.anyOf && !when.anyOf.some((e) => answers.what.includes(e))) return false;
  if (when.elapsed && !when.elapsed.includes(answers.elapsed)) return false;
  if (when.countries && !when.countries.includes(answers.country)) return false;
  return true;
}

/** @param {IncidentAnswers} answers */
function methodPhrase(answers) {
  const used = answers.what.filter((e) => e in METHOD_WORDS).map((e) => METHOD_WORDS[e]);
  if (used.length === 0) return 'a payment';
  if (used.length === 1) return used[0];
  return `${used[0]} and ${used[1]}`;
}

/** @param {IncidentAnswers} answers */
function amountPhrase(answers) {
  const d = answers.details || {};
  if (typeof d.amount !== 'number' || !Number.isFinite(d.amount)) return 'money';
  if (d.currency && /^[A-Za-z]{3}$/.test(d.currency)) {
    try {
      return new Intl.NumberFormat('en', { style: 'currency', currency: d.currency.toUpperCase(), minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(d.amount);
    } catch {
      /* unknown currency code: fall through to a plain number */
    }
  }
  return String(d.amount);
}

/**
 * Replace {amount} {method} {timeAgo} in a script. Unknown {tokens} are left untouched.
 * @param {string|null} script
 * @param {IncidentAnswers} answers
 * @returns {string|null}
 */
export function fillScript(script, answers) {
  if (script === null || script === undefined) return null;
  const values = {
    amount: amountPhrase(answers),
    method: methodPhrase(answers),
    timeAgo: TIME_WORDS[answers.elapsed] || 'recently',
  };
  return script.replace(/\{(amount|method|timeAgo)\}/g, (_, k) => values[k]);
}

/**
 * @param {IncidentAnswers} answers
 * @returns {'critical'|'high'|'normal'}
 */
export function computeUrgency(answers) {
  const what = answers.what;
  const recent = answers.elapsed === 'under_1h' || answers.elapsed === 'under_24h';
  if (recent && what.some((e) => CRITICAL_EVENTS.includes(e))) return 'critical';
  if (what.some((e) => PAID.includes(e) || SHARED.includes(e) || e === 'remote_access')) return 'high';
  return 'normal';
}

/**
 * Build the plan. Steps = catalogue filtered by matchesWhen, stable-sorted by tier (catalogue order kept
 * inside a tier), scripts filled, returned as new objects. Throws TypeError if answers are invalid.
 * @param {IncidentAnswers} answers
 * @param {{ steps?: readonly PlanStep[], now?: Date }} [opts]
 * @returns {Plan}
 */
export function buildPlan(answers, { steps = STEPS, now } = {}) {
  const check = validateAnswers(answers);
  if (!check.ok) throw new TypeError(`Invalid answers: ${check.errors.join(', ')}`);
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) throw new TypeError('buildPlan needs a valid `now` Date');

  const picked = steps
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => matchesWhen(s.appliesWhen, answers))
    .sort((a, b) => TIERS.indexOf(a.s.tier) - TIERS.indexOf(b.s.tier) || a.i - b.i)
    .map(({ s }) => ({
      ...s,
      how: [...s.how],
      appliesWhen: { ...s.appliesWhen },
      script: fillScript(s.script, answers),
    }));

  /** @type {string[]} */
  const notes = [];
  if (answers.country !== 'US' && picked.some((s) => SOURCES[s.sourceKey]?.usOnly)) {
    notes.push('Some steps cite US guidance (FTC, FBI IC3). Refund rules, time limits and phone numbers differ by country, so ask your bank what applies where you live.');
  }
  if (answers.elapsed === 'over_7d') {
    notes.push('Some options, such as a quick recall, may no longer be available after this long. It is still worth calling your bank and reporting, because a report can help protect you and others.');
  }
  if (picked.some((s) => s.certainty === 'time_sensitive') && (answers.elapsed === 'under_1h' || answers.elapsed === 'under_24h')) {
    notes.push('You are early. The first steps below are the ones that depend most on speed.');
  }
  notes.push('No step here can promise that money will come back. Outcomes depend on your bank, how you paid, and how quickly it is reported.');

  return {
    steps: picked,
    urgency: computeUrgency(answers),
    notes,
    generatedAt: now.toISOString(),
  };
}

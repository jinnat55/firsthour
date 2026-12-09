// FirstHour shared types and enums. Single source of truth for every enum value.
// PURE: no DOM, no storage, no network, no clock reads (inject `now`). Safe to import from Node tests.

/** Tiers, in display order. Plan steps are sorted by this order. */
export const TIERS = Object.freeze(['now', 'today', 'week', 'watch']);

/** Certainty labels. Never add a label that implies a guaranteed outcome. */
export const CERTAINTIES = Object.freeze(['time_sensitive', 'usually_helps', 'may_help']);

/** How long ago the incident happened (wizard step 2). */
export const ELAPSED = Object.freeze(['under_1h', 'under_24h', 'under_7d', 'over_7d']);

/** What happened (wizard step 3, multi-select). paid_* = money left; shared_* = data left. */
export const EVENTS = Object.freeze([
  'paid_card',
  'paid_bank_transfer',
  'paid_payment_app',
  'paid_gift_card',
  'paid_crypto',
  'paid_cash_or_courier',
  'shared_card_details',
  'shared_otp',
  'shared_password',
  'shared_id_documents',
  'remote_access',
  'clicked_link',
  'still_in_contact',
]);

/** Report body roles, in the default routing order (bank first). */
export const BODY_ROLES = Object.freeze(['bank', 'police', 'cyber', 'consumer', 'idtheft', 'telecom']);

/** Plan urgency levels. */
export const URGENCY = Object.freeze(['critical', 'high', 'normal']);

/**
 * Answers collected by the wizard. Persisted at storage key 'fh1:answers'.
 * @typedef {Object} IncidentAnswers
 * @property {string} country      ISO 3166-1 alpha-2 upper-case, or 'XX' for "other / not listed".
 * @property {Elapsed} elapsed     One value of ELAPSED.
 * @property {EventId[]} what      One or more values of EVENTS (deduplicated, order irrelevant).
 * @property {IncidentDetails} details  Optional free details; every field optional.
 * @property {string} createdAt    ISO 8601 timestamp set by the UI when the wizard finishes.
 */

/**
 * @typedef {Object} IncidentDetails
 * @property {number} [amount]        Non-negative number, no currency symbol.
 * @property {string} [currency]      ISO 4217 code, e.g. 'USD'.
 * @property {string[]} [scammerIds]  Phone numbers, emails, handles, URLs, wallet addresses (evidence; NOT redacted by default).
 * @property {string} [notes]         Free text, max 2000 chars.
 */

/** @typedef {'under_1h'|'under_24h'|'under_7d'|'over_7d'} Elapsed */
/** @typedef {'now'|'today'|'week'|'watch'} Tier */
/** @typedef {'time_sensitive'|'usually_helps'|'may_help'} Certainty */
/** @typedef {string} EventId  One value of EVENTS. */

/**
 * Condition for a step. All present keys must match (AND). Absent key = no constraint.
 * Empty object {} = always applies.
 * @typedef {Object} AppliesWhen
 * @property {EventId[]} [anyOf]      At least one of these events is in answers.what.
 * @property {Elapsed[]} [elapsed]    answers.elapsed is one of these.
 * @property {string[]}  [countries]  answers.country is one of these codes.
 */

/**
 * One step in the catalogue (src/engine/steps.js) and in a generated plan.
 * Text fields are plain text (never HTML). Placeholders allowed in `script` only: {amount} {method} {timeAgo}.
 * @typedef {Object} PlanStep
 * @property {string} id            snake_case, unique across the catalogue, stable (used as progress key).
 * @property {Tier} tier
 * @property {string} title         Imperative, <= 70 chars, e.g. "Call your bank now".
 * @property {string} why           One or two sentences, non-blaming tone.
 * @property {string[]} how         1-5 short concrete actions.
 * @property {string|null} script   Exact words to say/write, or null.
 * @property {Certainty} certainty
 * @property {string} sourceKey     Key in SOURCES (src/engine/steps.js).
 * @property {AppliesWhen} appliesWhen
 */

/**
 * Output of buildPlan(). Never persisted (always rebuilt from answers).
 * @typedef {Object} Plan
 * @property {PlanStep[]} steps     Filtered, tier-ordered, scripts filled.
 * @property {'critical'|'high'|'normal'} urgency
 * @property {string[]} notes       Caveats, e.g. "Recall rules shown are US-based; check with your bank."
 * @property {string} generatedAt   ISO timestamp from the injected `now`.
 */

/**
 * @typedef {Object} Source
 * @property {string} title
 * @property {string} publisher
 * @property {string} url           https only.
 * @property {string} lastChecked   'YYYY-MM-DD'.
 * @property {boolean} [usOnly]     True when the guidance describes US agencies, numbers or law.
 */

/**
 * Country reporting route (src/engine/countries.js).
 * @typedef {Object} CountryRoute
 * @property {string} code          ISO 3166-1 alpha-2, or 'XX' for the generic fallback.
 * @property {string} name          English short name.
 * @property {ReportBody[]} bodies  In the order the user should contact them.
 * @property {string} bankFirstNote One sentence: why/how to contact the bank or payment provider first.
 * @property {string} source        https URL of the page the routes were verified against.
 * @property {string} lastChecked   'YYYY-MM-DD'.
 */

/**
 * @typedef {Object} ReportBody
 * @property {string} name
 * @property {string} url           https only, official domain.
 * @property {string} [phone]       As printed by the official site, e.g. '159'.
 * @property {'bank'|'police'|'cyber'|'consumer'|'idtheft'|'telecom'} role
 */

/**
 * @typedef {Object} RedactionFinding
 * @property {string} id            `${type}-${start}` (stable for a given text).
 * @property {'otp'|'card'|'iban'|'email'|'phone'} type
 * @property {number} start         Inclusive UTF-16 index.
 * @property {number} end           Exclusive UTF-16 index.
 * @property {string} replacement   e.g. '[CODE]', '[CARD ****1234]', '[IBAN]', '[EMAIL]', '[PHONE]'.
 * @property {boolean} redact       Default true for otp/card/iban; true for email/phone but user may flip (scammer ids are evidence).
 */

/**
 * @typedef {Object} RecoverySignal
 * @property {string} id
 * @property {string} label         Plain-language explanation shown to the user.
 * @property {number} weight        1-5.
 * @property {RegExp} pattern       Case-insensitive, no catastrophic backtracking.
 */

/**
 * @typedef {Object} RecoveryAssessment
 * @property {'high'|'medium'|'unclear'} level   NEVER a "safe" level. 'unclear' = no known signals found.
 * @property {number} score         Sum of matched signal weights.
 * @property {{id:string,label:string,match:string}[]} matched
 * @property {string} advice        Always includes "Official agencies never charge a fee to recover money."
 */

/**
 * @typedef {Object} Reminder
 * @property {string} title
 * @property {string} description
 * @property {Date} start           UTC instant.
 * @property {number} durationMin
 */

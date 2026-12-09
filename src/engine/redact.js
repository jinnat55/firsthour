// Local redaction of pasted scam messages. PURE. Never logs or stores input.
/** @typedef {import('./types.js').RedactionFinding} RedactionFinding */

/** Order matters: earlier types win on overlap. */
export const REDACTION_TYPES = Object.freeze(['card', 'iban', 'otp', 'email', 'phone']);

const OTP_KEYWORD = /\b(?:code|otp|passcode|pin|verification|verify|one[- ]time|security code|token)\b/gi;
const OTP_WINDOW = 40;

/**
 * Luhn checksum on a digit string (spaces/dashes already removed).
 * @param {string} digits
 * @returns {boolean}
 */
export function luhnValid(digits) {
  if (typeof digits !== 'string' || !/^\d{12,19}$/.test(digits)) return false;
  let sum = 0;
  let dbl = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (dbl) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

/** @param {string} compact IBAN without spaces, upper-case */
function ibanValid(compact) {
  if (compact.length < 15 || compact.length > 34) return false;
  const rearranged = compact.slice(4) + compact.slice(0, 4);
  let rem = 0;
  for (const ch of rearranged) {
    const code = ch.charCodeAt(0);
    const chunk = code >= 65 ? String(code - 55) : ch;
    for (const c of chunk) rem = (rem * 10 + (c.charCodeAt(0) - 48)) % 97;
  }
  return rem === 1;
}

/** @param {number} aStart @param {number} aEnd @param {RedactionFinding[]} taken */
function overlaps(aStart, aEnd, taken) {
  return taken.some((f) => aStart < f.end && aEnd > f.start);
}

/** @param {RedactionFinding['type']} type @param {number} start @param {number} end @param {string} replacement */
function make(type, start, end, replacement) {
  return { id: `${type}-${start}`, type, start, end, replacement, redact: true };
}

/** @param {string} text @param {RedactionFinding[]} out */
function findCards(text, out) {
  const re = /(?<!\d)(?:\d[ -]?){11,18}\d(?!\d)/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const digits = m[0].replace(/[ -]/g, '');
    if (luhnValid(digits)) out.push(make('card', m.index, m.index + m[0].length, `[CARD ****${digits.slice(-4)}]`));
  }
}

/** @param {string} text @param {RedactionFinding[]} out */
function findIbans(text, out) {
  const re = /\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]){11,30}\b/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    let candidate = m[0];
    for (let guard = 0; guard < 24 && candidate.length >= 15; guard++) {
      if (ibanValid(candidate.replace(/ /g, ''))) {
        out.push(make('iban', m.index, m.index + candidate.length, '[IBAN]'));
        break;
      }
      candidate = candidate.slice(0, -1).trimEnd();
    }
  }
}

/** @param {string} text @param {RedactionFinding[]} out */
function findOtps(text, out) {
  const keywords = [];
  let k;
  OTP_KEYWORD.lastIndex = 0;
  while ((k = OTP_KEYWORD.exec(text)) !== null) keywords.push([k.index, k.index + k[0].length]);
  if (keywords.length === 0) return;
  const re = /(?<![\w.,+-])\d{4,8}(?!\w|[.,-]\d)/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const s = m.index;
    const e = s + m[0].length;
    const near = keywords.some(([ks, ke]) => (ke <= s && s - ke <= OTP_WINDOW) || (ks >= e && ks - e <= OTP_WINDOW));
    if (near) out.push(make('otp', s, e, '[CODE]'));
  }
}

/** Linear scan around each '@'; avoids a backtracking regex on long input. @param {string} text @param {RedactionFinding[]} out */
function findEmails(text, out) {
  const local = /[A-Za-z0-9._%+-]/;
  const domain = /[A-Za-z0-9.-]/;
  let at = text.indexOf('@');
  while (at !== -1) {
    let s = at;
    while (s > 0 && at - s < 64 && local.test(text[s - 1])) s--;
    let e = at + 1;
    while (e < text.length && e - at < 255 && domain.test(text[e])) e++;
    while (e > at + 1 && /[.-]/.test(text[e - 1])) e--;
    const dom = text.slice(at + 1, e);
    if (s < at && /^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(dom)) out.push(make('email', s, e, '[EMAIL]'));
    at = text.indexOf('@', Math.max(e, at + 1));
  }
}

/** @param {string} text @param {RedactionFinding[]} out */
function findPhones(text, out) {
  const re = /\+?\d[\d ().-]{5,}\d/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const raw = m[0];
    const digits = raw.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) continue;
    if (/^\d{4}[-./]\d{1,2}[-./]\d{1,2}$/.test(raw) || /^\d{1,2}[-./]\d{1,2}[-./]\d{2,4}$/.test(raw)) continue;
    out.push(make('phone', m.index, m.index + raw.length, '[PHONE]'));
  }
}

/**
 * Find sensitive spans. Non-overlapping, sorted by start. Each finding.redact = true.
 * @param {string} text
 * @returns {RedactionFinding[]}
 */
export function findSensitive(text) {
  if (typeof text !== 'string' || text.length === 0) return [];
  /** @type {RedactionFinding[]} */
  const accepted = [];
  const finders = { card: findCards, iban: findIbans, otp: findOtps, email: findEmails, phone: findPhones };
  for (const type of REDACTION_TYPES) {
    /** @type {RedactionFinding[]} */
    const found = [];
    finders[type](text, found);
    for (const f of found) if (!overlaps(f.start, f.end, accepted)) accepted.push(f);
  }
  return accepted.sort((a, b) => a.start - b.start);
}

/**
 * Apply findings whose redact === true, right-to-left so indices stay valid.
 * @param {string} text
 * @param {RedactionFinding[]} findings
 * @returns {string}
 */
export function applyRedactions(text, findings) {
  let out = text;
  const todo = findings.filter((f) => f.redact).sort((a, b) => b.start - a.start);
  for (const f of todo) out = out.slice(0, f.start) + f.replacement + out.slice(f.end);
  return out;
}

/**
 * @param {string} text
 * @returns {{ text: string, findings: RedactionFinding[] }}
 */
export function redact(text) {
  const findings = findSensitive(text);
  return { text: applyRedactions(text, findings), findings };
}

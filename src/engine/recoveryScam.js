// Recovery-scam shield: rule-based check of a message from someone offering to recover money.
// PURE. NEVER returns or implies "safe". Absence of signals = 'unclear'.
/** @typedef {import('./types.js').RecoverySignal} RecoverySignal */
/** @typedef {import('./types.js').RecoveryAssessment} RecoveryAssessment */

export const ALWAYS_ADVICE = 'Official agencies never charge a fee to recover money. Do not pay, share codes, or install apps.';

/** Thresholds on summed weights. */
export const LEVELS = Object.freeze({ high: 5, medium: 2 });

const MAX_INPUT = 20000;

/**
 * Patterns are bounded (no nested unbounded quantifiers) so they stay fast on long text.
 * @type {readonly RecoverySignal[]}
 */
export const RECOVERY_SIGNALS = Object.freeze([
  {
    id: 'upfront_fee',
    label: 'Asks you to pay a fee, tax or deposit before you get money back.',
    weight: 5,
    pattern: /\b(?:processing|release|recovery|legal|admin(?:istration)?|insurance|activation|upfront|advance|clearance)\s+(?:fee|charge|cost|payment|deposit|tax)s?\b|\b(?:pay|send|transfer|deposit)\b[^.!?\n]{0,40}\b(?:fee|tax|retainer|deposit|charges?)\b|\b(?:fee|retainer|deposit)\b[^.!?\n]{0,25}\b(?:first|upfront|in advance|before)\b/i,
  },
  {
    id: 'guaranteed_recovery',
    label: 'Promises a guaranteed or 100% recovery. No honest service can promise that.',
    weight: 4,
    pattern: /\bguarantee[sd]?\b|\b100\s?%\s*(?:recovery|success|refund|back|safe)|\bsuccess rate\b|\bwe (?:can|will) (?:get|recover|return|retrieve)\b[^.!?\n]{0,30}\b(?:back|funds|money)\b/i,
  },
  {
    id: 'claims_government',
    label: 'Says it is a government agency, police or an official recovery agent. Real agencies do not contact you like this.',
    weight: 3,
    pattern: /\b(?:FBI|IC3|FTC|CFPB|SEC|CFTC|Interpol|Europol|Secret Service|Department of Justice|DOJ|police|treasury|asset recovery|recovery agent|special agent|agent\s+[a-z]{3,}|financial (?:conduct|protection) (?:authority|bureau)|ombudsman)\b/i,
  },
  {
    id: 'claims_law_firm',
    label: 'Says it is a law firm or legal team that will recover your money.',
    weight: 3,
    pattern: /\b(?:law firm|attorney|lawyer|solicitor|barrister|legal team|legal department|court order|litigation)\b/i,
  },
  {
    id: 'crypto_tracing',
    label: 'Claims it can trace or hack back crypto or accounts.',
    weight: 2,
    pattern: /\b(?:trace[sd]?|tracking|blockchain|on-chain|ethical hack(?:er)?s?|crypto recovery|wallet recovery|recover (?:your )?(?:crypto|bitcoin|usdt|ethereum))\b/i,
  },
  {
    id: 'remote_access_request',
    label: 'Asks you to install an app, share your screen or give remote access.',
    weight: 5,
    pattern: /\b(?:anydesk|teamviewer|ultraviewer|quick ?support|remote (?:access|desktop|support|control|session)|screen[- ]?shar(?:e|ing)|install (?:this|the|our) (?:app|software|program|tool))\b/i,
  },
  {
    id: 'gift_card_or_crypto_payment',
    label: 'Asks you to pay with gift cards, crypto or a wire. Real services do not take these.',
    weight: 5,
    pattern: /\b(?:gift ?cards?|itunes|google play card|steam card|bitcoin|btc|usdt|tether|crypto(?:currency)?|western union|moneygram|zelle|cash app)\b[^.!?\n]{0,60}\b(?:pay|send|buy|purchase|transfer|deposit|fee)\b|\b(?:pay|send|buy|purchase|transfer|deposit)\b[^.!?\n]{0,60}\b(?:gift ?cards?|itunes|bitcoin|btc|usdt|crypto(?:currency)?|western union|moneygram)\b/i,
  },
  {
    id: 'asks_for_secrets',
    label: 'Asks you to send a code, password, ID or seed phrase.',
    weight: 4,
    pattern: /\b(?:send|share|give|provide|confirm|read|forward)\b[^.!?\n]{0,40}\b(?:otp|code|password|pin|passcode|login|ssn|social security|passport|selfie|seed phrase|recovery phrase|private key)\b/i,
  },
  {
    id: 'unsolicited_contact',
    label: 'Contacted you first and already knows about your loss.',
    weight: 2,
    pattern: /\bwe (?:have )?(?:found|traced|located|identified|noticed|contacted)\b|\bwe(?:'ve| have) been (?:assigned|appointed)\b|\byou (?:are|have been) (?:eligible|selected|entitled)\b|\bcompensation\b|\brefund (?:is|has been) (?:ready|approved)\b/i,
  },
  {
    id: 'urgency_pressure',
    label: 'Pushes you to act today or right now.',
    weight: 2,
    pattern: /\b(?:today|immediately|right now|urgent(?:ly)?|within \d{1,3} ?(?:hours?|hrs?|minutes?|days?)|last chance|deadline|expires?|act (?:now|fast|quickly))\b/i,
  },
  {
    id: 'secrecy_request',
    label: 'Asks you to keep it secret from your bank, family or police.',
    weight: 3,
    pattern: /\bconfidential(?:ly)?\b|\bkeep (?:this|it) (?:secret|private|between us|quiet)\b|\bdo not (?:tell|inform|contact|speak)\b|\bdon't (?:tell|inform|share)\b|\bnot (?:to )?(?:tell|inform) (?:your )?(?:bank|family|police)\b/i,
  },
]);

const LEVEL_ADVICE = Object.freeze({
  high: 'This message matches several well-known recovery-scam patterns. Do not reply or pay. Save a copy and report it.',
  medium: 'Some patterns match known recovery scams. Check the sender yourself through an official website or phone number you find independently, not through this message.',
  unclear: 'No known patterns were found. That does not mean the offer is genuine. Check any organisation yourself through details you find independently, and never pay a fee up front.',
});

/**
 * Assess a pasted message. Input trimmed and capped at 20 000 chars.
 * @param {string} text
 * @param {{ signals?: readonly RecoverySignal[] }} [opts]
 * @returns {RecoveryAssessment}
 */
export function assessRecoveryOffer(text, { signals = RECOVERY_SIGNALS } = {}) {
  const input = (typeof text === 'string' ? text : '').trim().slice(0, MAX_INPUT);
  const matched = [];
  let score = 0;
  if (input) {
    for (const s of signals) {
      const m = s.pattern.exec(input);
      if (m) {
        score += s.weight;
        matched.push({ id: s.id, label: s.label, match: m[0].replace(/\s+/g, ' ').slice(0, 120) });
      }
    }
  }
  const level = score >= LEVELS.high ? 'high' : score >= LEVELS.medium ? 'medium' : 'unclear';
  return { level, score, matched, advice: `${ALWAYS_ADVICE} ${LEVEL_ADVICE[level]}` };
}

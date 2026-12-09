// Synthetic demo incident ("Maria"). Synthetic data only, as the hackathon rules require.
/** @type {import('./types.js').IncidentAnswers} */
export const SAMPLE_ANSWERS = Object.freeze({
  country: 'US',
  elapsed: 'under_1h',
  what: Object.freeze(['paid_bank_transfer', 'shared_otp', 'clicked_link']),
  details: Object.freeze({ amount: 1800, currency: 'USD', scammerIds: Object.freeze(['+1 555 0100']), notes: 'Fake bank security text, then a call.' }),
  createdAt: '2026-12-09T09:00:00.000Z',
});

/** Synthetic scam message for the redaction demo (card number is a public Luhn test number). */
export const SAMPLE_MESSAGE =
  'BANK ALERT: unusual payment blocked. Your verification code is 482913. Confirm card 4111 1111 1111 1111 at secure-bank-check.example or call +1 555 0100.';

/** Synthetic recovery-scam message for the shield demo. */
export const SAMPLE_RECOVERY_MESSAGE =
  'This is Agent Daniels, FBI Asset Recovery. We traced your funds and guarantee 100% recovery. Pay a $300 processing fee in gift cards today and keep this confidential.';

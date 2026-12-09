// Plain-language labels shared by the wizard, the plan and the evidence summary. PURE data.

/** @type {Readonly<Record<string,string>>} */
export const EVENT_LABELS = Object.freeze({
  paid_card: 'I paid by card',
  paid_bank_transfer: 'I sent a bank transfer',
  paid_payment_app: 'I paid through a payment app (Zelle, Venmo, PayPal, UPI and similar)',
  paid_gift_card: 'I bought gift cards and gave away the codes',
  paid_crypto: 'I sent cryptocurrency',
  paid_cash_or_courier: 'I handed over cash or sent a parcel',
  shared_card_details: 'I shared my card details',
  shared_otp: 'I shared a one-time code (text, app or email)',
  shared_password: 'I shared a password or typed it into a fake page',
  shared_id_documents: 'I shared ID documents or ID numbers',
  remote_access: 'I let someone control my phone or computer',
  clicked_link: 'I clicked a link or opened a file',
  still_in_contact: 'The scammer is still in touch with me',
});

/** Short helper text under each choice. */
export const EVENT_HINTS = Object.freeze({
  paid_card: 'Credit or debit card, online or by phone.',
  paid_bank_transfer: 'Wire, account-to-account, faster payment, SEPA and similar.',
  paid_payment_app: 'Money sent from an app on your phone.',
  paid_gift_card: 'Including reading the numbers over the phone.',
  paid_crypto: 'Including a crypto ATM.',
  paid_cash_or_courier: 'Cash in person, in the post, or by courier.',
  shared_card_details: 'Number, expiry date or security code.',
  shared_otp: 'A code the bank or an app sent to you.',
  shared_password: 'Email, bank, social media or any other account.',
  shared_id_documents: 'Passport, licence, national ID, a photo of one.',
  remote_access: 'AnyDesk, TeamViewer or a similar app, or screen sharing.',
  clicked_link: 'Even if you are not sure anything happened.',
  still_in_contact: 'They are calling or messaging now.',
});

/** @type {Readonly<Record<string,string>>} */
export const ELAPSED_LABELS = Object.freeze({
  under_1h: 'Less than an hour ago',
  under_24h: 'Earlier today (within 24 hours)',
  under_7d: 'In the last few days (within a week)',
  over_7d: 'More than a week ago',
});

/** @type {Readonly<Record<string,string>>} */
export const TIER_LABELS = Object.freeze({
  now: 'Right now',
  today: 'Today',
  week: 'This week',
  watch: 'Watch for',
});

/** @type {Readonly<Record<string,string>>} */
export const CERTAINTY_LABELS = Object.freeze({
  time_sensitive: 'Time-sensitive',
  usually_helps: 'Usually helps',
  may_help: 'May help',
});

/** One-line honest limitation, reused wherever a summary leaves the app. */
export const LIMITATION_LINE =
  'FirstHour runs only on this device, does not send this anywhere, cannot recover money or guarantee any outcome, and is not legal or financial advice.';

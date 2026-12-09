// Step catalogue and source registry. DATA ONLY. Catalogue order inside a tier = display order.
// Every step id listed in REQUIRED_STEP_IDS must exist (see test/plan.test.js).
// Content rules: plain text, non-blaming, no guarantees, cite a SOURCES key, US-specific facts say so.

/** @typedef {import('./types.js').PlanStep} PlanStep */
/** @typedef {import('./types.js').Source} Source */

/** Step ids the catalogue must contain (by tier). */
export const REQUIRED_STEP_IDS = Object.freeze([
  // now
  'call_bank_now', 'request_recall', 'dispute_card', 'report_payment_app', 'contact_gift_card_issuer',
  'contact_crypto_platform', 'stop_contact', 'disconnect_remote', 'change_passwords', 'freeze_cards',
  // today
  'report_official', 'save_evidence', 'enable_2fa', 'check_accounts', 'protect_identity', 'scan_device',
  // week
  'follow_up_bank', 'tell_someone', 'review_statements',
  // watch
  'recovery_scam_warning', 'repeat_contact', 'bank_impersonation',
]);

const CHECKED = '2026-12-09';

/** @type {Record<string, Source>} */
export const SOURCES = Object.freeze({
  ftc_scammed: {
    title: 'What To Do if You Were Scammed',
    publisher: 'US Federal Trade Commission',
    url: 'https://consumer.ftc.gov/articles/what-do-if-you-were-scammed',
    lastChecked: CHECKED,
    usOnly: true,
  },
  ftc_recovery: {
    title: 'Refund and recovery scams',
    publisher: 'US Federal Trade Commission',
    url: 'https://consumer.ftc.gov/node/335176',
    lastChecked: CHECKED,
  },
  ftc_imposter_2025: {
    title: 'FTC data show people reported losing $3.5 billion to imposter scams in 2025',
    publisher: 'US Federal Trade Commission',
    url: 'https://www.ftc.gov/news-events/news/press-releases/2026/06/ftc-data-show-people-reported-losing-3-point-5-billion-imposter-scams-2025',
    lastChecked: CHECKED,
    usOnly: true,
  },
  ic3_home: {
    title: 'Internet Crime Complaint Center',
    publisher: 'FBI IC3',
    url: 'https://www.ic3.gov/',
    lastChecked: CHECKED,
    usOnly: true,
  },
  ic3_ffkc: {
    title: 'Domestic Financial Fraud Kill Chain',
    publisher: 'FBI IC3',
    url: 'https://www.ic3.gov/Outreach/Brochures/IC3-FFKC_Domestic.pdf',
    lastChecked: CHECKED,
    usOnly: true,
  },
  aarp_recovery: {
    title: 'Recovery scams: fraud victims hit again',
    publisher: 'AARP',
    url: 'https://www.aarp.org/money/scams-fraud/recovery-scams/',
    lastChecked: CHECKED,
  },
  aarp_shame: {
    title: 'Let’s stop blaming scam victims',
    publisher: 'AARP Fraud Watch Network',
    url: 'https://www.aarp.org/money/scams-fraud/victim-blaming/',
    lastChecked: CHECKED,
  },
  bitdefender_timeline: {
    title: 'Scam recovery timeline: the first 10 minutes, hour, day and week',
    publisher: 'Bitdefender',
    url: 'https://www.bitdefender.com/en-us/blog/hotforsecurity/scam-recovery-timeline',
    lastChecked: CHECKED,
  },
  bitdefender_transfer: {
    title: 'Sent money to a scammer by bank transfer?',
    publisher: 'Bitdefender',
    url: 'https://www.bitdefender.com/en-us/blog/hotforsecurity/sent-money-scammer-bank-transfer',
    lastChecked: CHECKED,
  },
  bitdefender_report: {
    title: 'Where to report a scam and what to do next in your country',
    publisher: 'Bitdefender',
    url: 'https://www.bitdefender.com/en-us/blog/hotforsecurity/where-to-report-a-scam',
    lastChecked: CHECKED,
  },
  cyber_gov_au: {
    title: 'Recover from scams',
    publisher: 'Australian Cyber Security Centre',
    url: 'https://www.cyber.gov.au/guidance/recover-from-scams',
    lastChecked: CHECKED,
  },
  findahelpline: {
    title: 'Find a Helpline',
    publisher: 'ThroughLine',
    url: 'https://www.findahelpline.com/',
    lastChecked: CHECKED,
  },
});

/** @type {PlanStep[]} */
const CATALOGUE = [
  // ───────────────────────── NOW ─────────────────────────
  {
    id: 'call_bank_now',
    tier: 'now',
    title: 'Call your bank now, using the number on your card',
    why: 'Banks can sometimes stop or recall a payment, but only if they hear about it quickly.',
    how: [
      'Use the number printed on your card or in your banking app, not one from a message or a caller.',
      'Say it is fraud and ask for the fraud team.',
      'Write down the date, time, the name of the person and any reference number.',
    ],
    script: 'I need to report fraud. I was scammed and made {method} of {amount} {timeAgo}. Please help me stop or recall it and secure my account.',
    certainty: 'time_sensitive',
    sourceKey: 'ftc_scammed',
    appliesWhen: { anyOf: ['paid_card', 'paid_bank_transfer', 'paid_payment_app', 'shared_card_details', 'shared_otp'] },
  },
  {
    id: 'request_recall',
    tier: 'now',
    title: 'Ask for an urgent recall and a hold on the receiving account',
    why: 'A transfer that is reported fast has a better chance of being traced before the money moves on. No bank can promise a result.',
    how: [
      'Ask the bank to start an urgent recall or reversal and to contact the receiving bank.',
      'Ask them to try to freeze the receiving account, and ask for a case number.',
      'In the US, also file at ic3.gov and ask whether the FBI Recovery Asset Team can be involved. Elsewhere, ask the bank for its own fraud recall process.',
    ],
    script: 'Please start an urgent recall of this payment and ask the receiving bank to freeze the account. Can you give me a case number and tell me what happens next?',
    certainty: 'time_sensitive',
    sourceKey: 'ic3_ffkc',
    appliesWhen: { anyOf: ['paid_bank_transfer', 'paid_payment_app'] },
  },
  {
    id: 'dispute_card',
    tier: 'now',
    title: 'Block the card and dispute the charge',
    why: 'Card issuers often have dispute processes for fraud, and a blocked card cannot be charged again.',
    how: [
      'Call the number on the back of the card, or use the issuer’s app.',
      'Ask them to block the card, issue a new one and open a dispute for the scam charge.',
      'Ask what time limit applies to disputes and note it down.',
    ],
    script: 'My card details were used in a scam. Please block the card, open a dispute for the charge of {amount}, and send me a replacement card.',
    certainty: 'time_sensitive',
    sourceKey: 'ftc_scammed',
    appliesWhen: { anyOf: ['paid_card', 'shared_card_details'] },
  },
  {
    id: 'report_payment_app',
    tier: 'now',
    title: 'Report the payment inside the payment app',
    why: 'Payment apps run their own dispute process, and starting it early matters.',
    how: [
      'Open the app, find the payment and use its report or help option, or its support chat.',
      'Say a scammer tricked you into sending the money and ask for a reversal and refund.',
      'Take a screenshot of the payment and keep any confirmation number.',
    ],
    script: 'I was tricked by a scammer into sending {amount} {timeAgo}. Please review this payment, try to reverse it, and tell me what you need from me.',
    certainty: 'time_sensitive',
    sourceKey: 'ftc_scammed',
    appliesWhen: { anyOf: ['paid_payment_app'] },
  },
  {
    id: 'contact_gift_card_issuer',
    tier: 'now',
    title: 'Contact the gift card company about the cards you bought',
    why: 'If a gift card has not been spent yet, the issuer may be able to freeze it.',
    how: [
      'Call the number on the back of the card, or find the issuer’s fraud line on their official site.',
      'Say a scammer got the card number and PIN, and ask for a refund.',
      'Keep the gift card itself and the store receipt.',
    ],
    script: 'I bought gift cards because a scammer told me to. They have the card number and PIN. Please freeze the balance and tell me how to ask for a refund.',
    certainty: 'time_sensitive',
    sourceKey: 'ftc_scammed',
    appliesWhen: { anyOf: ['paid_gift_card'] },
  },
  {
    id: 'contact_crypto_platform',
    tier: 'now',
    title: 'Tell the crypto exchange or ATM company it was fraud',
    why: 'Crypto payments are usually very hard to reverse, but the platform can flag the receiving address, and a report starts a record.',
    how: [
      'Contact the exchange or ATM operator you used, through its official app or site.',
      'Give the date, time, amount, your account details and the receiving wallet address.',
      'Do not trust anyone who offers to “trace” or recover it for a fee. See the Recovery-scam shield.',
    ],
    script: 'I sent {amount} in cryptocurrency {timeAgo} because of a scam. Please flag the receiving address, tell me what you can do, and give me a reference number.',
    certainty: 'may_help',
    sourceKey: 'ftc_scammed',
    appliesWhen: { anyOf: ['paid_crypto'] },
  },
  {
    id: 'contact_courier_or_post',
    tier: 'now',
    title: 'Contact the post office or courier, or the police if you gave cash',
    why: 'A parcel that has not been delivered yet can sometimes be stopped. Cash handed over in person is rarely recoverable, but police should know.',
    how: [
      'For a parcel, contact the postal service or the courier at once with the tracking number.',
      'The FTC lists the US Postal Inspection Service for cash sent by US mail (1-877-876-2455).',
      'If you gave cash to a person, report it to the police as soon as you can and note what they looked like and said.',
    ],
    script: null,
    certainty: 'time_sensitive',
    sourceKey: 'ftc_scammed',
    appliesWhen: { anyOf: ['paid_cash_or_courier'] },
  },
  {
    id: 'stop_contact',
    tier: 'now',
    title: 'Stop replying and do not send anything more',
    why: 'Scammers often come back with a new reason to pay. Every extra payment makes recovery harder.',
    how: [
      'Hang up or close the chat. Do not call back any number from a message or a caller.',
      'Take screenshots first, then block the number or account.',
      'If someone is pressuring you right now, that pressure is part of the scam. It is safe to say “I will call you back” and then not do it.',
    ],
    script: null,
    certainty: 'usually_helps',
    sourceKey: 'bitdefender_timeline',
    appliesWhen: {},
  },
  {
    id: 'disconnect_remote',
    tier: 'now',
    title: 'Disconnect the device and remove remote-access software',
    why: 'If someone had remote access, they may still be able to see your screen or use your accounts.',
    how: [
      'Turn off Wi-Fi or unplug the network cable. If you are unsure, shut the device down.',
      'Close and uninstall any remote-access app you were told to install.',
      'Change your passwords from a different device you trust, not from the affected one.',
    ],
    script: null,
    certainty: 'time_sensitive',
    sourceKey: 'ftc_scammed',
    appliesWhen: { anyOf: ['remote_access'] },
  },
  {
    id: 'change_passwords',
    tier: 'now',
    title: 'Change the passwords the scammer may know',
    why: 'A shared password or one-time code can let someone into your accounts, and people often reuse passwords.',
    how: [
      'Start with your email and banking, from a device you trust.',
      'Use a new, long password for each account. Change any other account that uses the same password.',
      'If you are locked out, use the service’s official account-recovery page, not a link from a message.',
    ],
    script: null,
    certainty: 'time_sensitive',
    sourceKey: 'ftc_scammed',
    appliesWhen: { anyOf: ['shared_password', 'remote_access', 'shared_otp'] },
  },
  {
    id: 'freeze_cards',
    tier: 'now',
    title: 'Lock or freeze your cards and payment apps',
    why: 'A card or app lock can stop new charges while you sort out the rest. Most banking apps can do this in seconds.',
    how: [
      'Open your banking or card app and look for “lock card”, “freeze” or similar.',
      'Do the same in any payment app you use.',
      'Ask the bank about new card numbers and extra verification on your account.',
    ],
    script: null,
    certainty: 'usually_helps',
    sourceKey: 'bitdefender_timeline',
    appliesWhen: { anyOf: ['shared_card_details', 'shared_otp', 'remote_access', 'paid_payment_app'] },
  },
  {
    id: 'protect_identity',
    tier: 'now',
    title: 'Protect your identity after sharing ID documents',
    why: 'ID details can be used to open accounts or take out loans in your name, sometimes weeks later.',
    how: [
      'Ask the body that issued the ID (passport office, ID agency) what to do if a copy is in the wrong hands.',
      'In the US, report at IdentityTheft.gov for a personal recovery plan. In Australia and New Zealand, IDCARE can help you build a plan.',
      'Ask your bank to add extra checks, and look at your credit report where you can get it for free.',
    ],
    script: null,
    certainty: 'usually_helps',
    sourceKey: 'ftc_scammed',
    appliesWhen: { anyOf: ['shared_id_documents'] },
  },
  {
    id: 'close_link_page',
    tier: 'now',
    title: 'Close the page and do not open anything it gave you',
    why: 'Clicking a link does not always cause harm. What matters is whether you typed anything or downloaded something.',
    how: [
      'Close the tab. Do not open any file or app it offered.',
      'If you typed a password, card number or code, go back and tick that on the first screen: it changes your plan.',
      'If something was downloaded or installed, delete it and scan the device today.',
    ],
    script: null,
    certainty: 'usually_helps',
    sourceKey: 'bitdefender_report',
    appliesWhen: { anyOf: ['clicked_link'] },
  },

  // ───────────────────────── TODAY ─────────────────────────
  {
    id: 'report_official',
    tier: 'today',
    title: 'Report it to the official bodies for your country, bank first',
    why: 'Reports help police and agencies spot patterns, and some banks need a report number. Reporting also helps people who come after you.',
    how: [
      'Open the Report page for the exact bodies, phone numbers and links for your country.',
      'Contact your bank or payment provider first, then police or your national fraud service.',
      'Write each reference number in the Report page so it ends up in your summary.',
    ],
    script: null,
    certainty: 'usually_helps',
    sourceKey: 'bitdefender_report',
    appliesWhen: {},
  },
  {
    id: 'save_evidence',
    tier: 'today',
    title: 'Save the evidence before it disappears',
    why: 'Chats get deleted and phone numbers stop working. Banks and police ask for details.',
    how: [
      'Keep messages, emails, call logs, receipts, transaction IDs and screenshots. Do not delete the chat.',
      'Use the Evidence page to hide codes and card numbers before you share anything.',
      'Write the scammer’s phone numbers, handles, websites and wallet addresses in your details.',
    ],
    script: null,
    certainty: 'usually_helps',
    sourceKey: 'bitdefender_report',
    appliesWhen: {},
  },
  {
    id: 'enable_2fa',
    tier: 'today',
    title: 'Turn on two-step verification for your key accounts',
    why: 'Even if someone has your password, a second step can keep them out.',
    how: [
      'Begin with email, then banking, social media and shopping accounts.',
      'Prefer an authenticator app or a security key over text-message codes when you can.',
      'Never read a code out to anyone who contacts you.',
    ],
    script: null,
    certainty: 'usually_helps',
    sourceKey: 'ftc_scammed',
    appliesWhen: { anyOf: ['shared_password', 'shared_otp', 'remote_access', 'clicked_link'] },
  },
  {
    id: 'check_accounts',
    tier: 'today',
    title: 'Check your bank, card and email accounts for anything unfamiliar',
    why: 'Scammers sometimes try small test payments first, or change settings so they can come back.',
    how: [
      'Look for payments you do not recognise and for new payees or devices.',
      'Check your email for forwarding rules and for password-reset emails you did not ask for.',
      'Tell the bank straight away about anything unfamiliar.',
    ],
    script: null,
    certainty: 'usually_helps',
    sourceKey: 'bitdefender_timeline',
    appliesWhen: {
      anyOf: [
        'paid_card', 'paid_bank_transfer', 'paid_payment_app', 'paid_gift_card', 'paid_crypto', 'paid_cash_or_courier',
        'shared_card_details', 'shared_otp', 'shared_password', 'shared_id_documents', 'remote_access',
      ],
    },
  },
  {
    id: 'scan_device',
    tier: 'today',
    title: 'Update your security software and scan the device',
    why: 'A scan can find software that was installed while you were being scammed.',
    how: [
      'Update the system and your security software, then run a full scan.',
      'Remove anything it flags.',
      'If you are not sure, ask the device maker’s support or a trusted, knowledgeable friend. Do not use a number from a pop-up.',
    ],
    script: null,
    certainty: 'usually_helps',
    sourceKey: 'ftc_scammed',
    appliesWhen: { anyOf: ['remote_access', 'clicked_link'] },
  },

  // ───────────────────────── THIS WEEK ─────────────────────────
  {
    id: 'follow_up_bank',
    tier: 'week',
    title: 'Follow up with your bank and keep every reference number',
    why: 'Cases move slowly, and a note of who said what makes follow-up much easier.',
    how: [
      'Call back after a day or two and ask about the recall or dispute, quoting your case number.',
      'Ask for important answers in writing or by secure message.',
      'Ask what extra protection they can put on your accounts.',
    ],
    script: 'I am following up on my fraud report. Can you tell me the status of the recall or dispute, and what I should do next?',
    certainty: 'usually_helps',
    sourceKey: 'bitdefender_transfer',
    appliesWhen: { anyOf: ['paid_card', 'paid_bank_transfer', 'paid_payment_app', 'paid_gift_card', 'paid_crypto', 'shared_card_details'] },
  },
  {
    id: 'tell_someone',
    tier: 'week',
    title: 'Tell one person you trust',
    why: 'Scams work on careful, smart people. Shame keeps people silent, and support makes the next steps easier.',
    how: [
      'Pick someone who will not blame you, and tell them what happened.',
      'Ask them to sit with you while you make the calls.',
      'If you feel overwhelmed, free emotional-support lines exist in many countries. Find one at findahelpline.com.',
    ],
    script: null,
    certainty: 'may_help',
    sourceKey: 'aarp_shame',
    appliesWhen: {},
  },
  {
    id: 'review_statements',
    tier: 'week',
    title: 'Check your statements again each week for a month',
    why: 'Misuse of stolen details can show up days or weeks later.',
    how: [
      'Look through bank, card and payment-app activity once a week.',
      'Turn on payment alerts in your banking app.',
      'Report anything unfamiliar the same day.',
    ],
    script: null,
    certainty: 'usually_helps',
    sourceKey: 'bitdefender_timeline',
    appliesWhen: {
      anyOf: [
        'paid_card', 'paid_bank_transfer', 'paid_payment_app', 'shared_card_details', 'shared_otp',
        'shared_password', 'shared_id_documents', 'remote_access',
      ],
    },
  },

  // ───────────────────────── WATCH FOR ─────────────────────────
  {
    id: 'recovery_scam_warning',
    tier: 'watch',
    title: 'Anyone offering to get your money back for a fee is a scammer',
    why: 'People who lose money are often targeted again by fake “recovery” services, lawyers or agents.',
    how: [
      'Official agencies never charge a fee to recover money.',
      'Do not pay, share codes or install apps for anyone who contacts you about recovery.',
      'Use the Recovery-scam shield in this app to check a message.',
    ],
    script: null,
    certainty: 'usually_helps',
    sourceKey: 'ic3_home',
    appliesWhen: {},
  },
  {
    id: 'repeat_contact',
    tier: 'watch',
    title: 'Expect more calls and messages, and do not answer them',
    why: 'Scam groups share and sell lists of people who have responded. More contact is common and does not mean you did something wrong again.',
    how: [
      'Let unknown numbers go to voicemail for a while.',
      'Hang up on anyone who knows what happened to you and offers help you did not ask for.',
      'Do not confirm your name, bank or details to a caller. Call the real organisation yourself.',
    ],
    script: null,
    certainty: 'usually_helps',
    sourceKey: 'ftc_recovery',
    appliesWhen: {},
  },
  {
    id: 'bank_impersonation',
    tier: 'watch',
    title: 'Be careful with “bank” or “police” calls and texts',
    why: 'Fake security alerts that pretend to be your bank are among the costliest scams reported to the US FTC.',
    how: [
      'Your real bank will not ask you to move money to a “safe account” or read out a code.',
      'If a call or text says it is your bank or the police, hang up and call the number on your card.',
      'Check any link by typing the bank’s address yourself, not by tapping.',
    ],
    script: null,
    certainty: 'usually_helps',
    sourceKey: 'ftc_imposter_2025',
    appliesWhen: { anyOf: ['paid_bank_transfer', 'shared_otp', 'shared_card_details', 'clicked_link', 'still_in_contact'] },
  },
];

/** @param {any} o */
function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o)) deepFreeze(v);
  }
  return o;
}

/** @type {readonly PlanStep[]} */
export const STEPS = deepFreeze(CATALOGUE);

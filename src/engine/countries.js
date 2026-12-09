// Country reporting routes. DATA + trivial lookups. Every entry carries an official https
// source and a lastChecked date. Unverified countries are NOT shipped (dropped rather than guessed).
// Verified 2026-12-09 against the sources named in each entry (agency pages, GSMA APAC reporting-bodies
// list of Nov 2026, and the Bitdefender global reporting directory). Phone numbers are as printed there.
/** @typedef {import('./types.js').CountryRoute} CountryRoute */

const D = '2026-12-09';
const GSMA = 'https://www.gsma.com/solutions-and-impact/technologies/security/scams/wp-content/uploads/2026/11/APAC-reporting-bodies-1.pdf';
const BITDEFENDER = 'https://www.bitdefender.com/en-us/blog/hotforsecurity/where-to-report-a-scam';

/** Countries shipped, in the order checked. 'XX' generic fallback is mandatory and always last. */
export const TARGET_CODES = Object.freeze([
  'US', 'GB', 'CA', 'AU', 'NZ', 'IN', 'SG', 'MY', 'PH', 'ID', 'TH', 'HK', 'TW', 'JP', 'ZA', 'ES', 'RO',
]);

const BANK = 'Your bank, card issuer or payment app';
const BANK_NOTE = 'Contact your bank or payment provider first, using the number on your card or in its app, then report to the bodies below.';

/** @type {readonly CountryRoute[]} */
export const COUNTRIES = Object.freeze([
  {
    code: 'US',
    name: 'United States',
    bodies: [
      { name: BANK, url: 'https://consumer.ftc.gov/articles/what-do-if-you-were-scammed', role: 'bank' },
      { name: 'FBI Internet Crime Complaint Center (IC3)', url: 'https://www.ic3.gov/', role: 'cyber' },
      { name: 'Federal Trade Commission (ReportFraud)', url: 'https://reportfraud.ftc.gov/', role: 'consumer' },
      { name: 'IdentityTheft.gov (if ID details were used)', url: 'https://www.identitytheft.gov/', role: 'idtheft' },
    ],
    bankFirstNote: 'Call your bank or card issuer first, using the number on your card; fast reports give the best chance to stop a transfer.',
    source: 'https://consumer.ftc.gov/articles/what-do-if-you-were-scammed',
    lastChecked: D,
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    bodies: [
      { name: `${BANK} (dial 159 to reach many UK banks)`, url: 'https://www.stopscamsuk.org.uk/159', phone: '159', role: 'bank' },
      { name: 'Report Fraud (England, Wales and Northern Ireland)', url: 'https://www.reportfraud.police.uk/', role: 'police' },
      { name: 'Police Scotland (Scotland, non-emergency)', url: 'https://www.scotland.police.uk/', phone: '101', role: 'police' },
    ],
    bankFirstNote: 'Dial 159 or use the number on your card to reach your bank; 159 covers most, but not all, UK banks.',
    source: 'https://www.stopscamsuk.org.uk/159',
    lastChecked: D,
  },
  {
    code: 'CA',
    name: 'Canada',
    bodies: [
      { name: BANK, url: 'https://www.antifraudcentre-centreantifraude.ca/report-signalez-eng.htm', role: 'bank' },
      { name: 'Your local police', url: 'https://www.antifraudcentre-centreantifraude.ca/report-signalez-eng.htm', role: 'police' },
      { name: 'Canadian Anti-Fraud Centre (online or phone)', url: 'https://reportcyberandfraud.canada.ca/', phone: '1-888-495-8501', role: 'consumer' },
    ],
    bankFirstNote: 'Contact your bank first; the Anti-Fraud Centre advises victims to contact local police as soon as possible and also report to the Centre.',
    source: 'https://www.antifraudcentre-centreantifraude.ca/report-signalez-eng.htm',
    lastChecked: D,
  },
  {
    code: 'AU',
    name: 'Australia',
    bodies: [
      { name: BANK, url: 'https://www.cyber.gov.au/guidance/recover-from-scams', role: 'bank' },
      { name: 'ReportCyber (Australian Cyber Security Centre)', url: 'https://www.cyber.gov.au/submit-a-report', role: 'cyber' },
      { name: 'Scamwatch (National Anti-Scam Centre)', url: 'https://www.scamwatch.gov.au/report-a-scam', role: 'consumer' },
      { name: 'IDCARE (if personal details were shared)', url: 'https://www.idcare.org/', role: 'idtheft' },
    ],
    bankFirstNote: 'Contact your financial institution immediately to secure your accounts, then report to ReportCyber and Scamwatch.',
    source: 'https://www.cyber.gov.au/guidance/recover-from-scams',
    lastChecked: D,
  },
  {
    code: 'NZ',
    name: 'New Zealand',
    bodies: [
      { name: BANK, url: 'https://www.ncsc.govt.nz/report/business-and-individuals', role: 'bank' },
      { name: 'NZ Police (if you lost money)', url: 'https://105.police.govt.nz/', phone: '105', role: 'police' },
      { name: 'NCSC NZ (report online)', url: 'https://www.ncsc.govt.nz/report/business-and-individuals', role: 'cyber' },
    ],
    bankFirstNote: BANK_NOTE,
    source: GSMA,
    lastChecked: D,
  },
  {
    code: 'IN',
    name: 'India',
    bodies: [
      { name: BANK, url: 'https://cybercrime.gov.in/', role: 'bank' },
      { name: 'National Cyber Crime Reporting Portal (call 1930 for financial fraud)', url: 'https://cybercrime.gov.in/', phone: '1930', role: 'cyber' },
    ],
    bankFirstNote: 'Call 1930 and tell your bank at once; early reports give the best chance of tracing the money trail.',
    source: GSMA,
    lastChecked: D,
  },
  {
    code: 'SG',
    name: 'Singapore',
    bodies: [
      { name: BANK, url: 'https://www.scamshield.gov.sg/i-have-been-scammed/', role: 'bank' },
      { name: 'ScamShield helpline (24/7)', url: 'https://www.scamshield.gov.sg/', phone: '1799', role: 'consumer' },
      { name: 'Singapore Police: lodge a report', url: 'https://www.police.gov.sg/e-services/lodge-police-report/', role: 'police' },
    ],
    bankFirstNote: 'Follow the steps on the ScamShield “I’ve been scammed” page immediately and contact your bank at once.',
    source: 'https://www.scamshield.gov.sg/',
    lastChecked: D,
  },
  {
    code: 'MY',
    name: 'Malaysia',
    bodies: [
      { name: BANK, url: 'https://www.malaysia.gov.my/en/topics/nsrc-997-hotline', role: 'bank' },
      { name: 'National Scam Response Centre (24 hours)', url: 'https://www.malaysia.gov.my/en/topics/nsrc-997-hotline', phone: '997', role: 'police' },
    ],
    bankFirstNote: 'Call 997 straight away, and tell your bank at once.',
    source: GSMA,
    lastChecked: D,
  },
  {
    code: 'PH',
    name: 'Philippines',
    bodies: [
      { name: BANK, url: 'https://cicc.gov.ph/', role: 'bank' },
      { name: 'CICC Inter-Agency Response Center', url: 'https://cicc.gov.ph/', phone: '1326', role: 'cyber' },
    ],
    bankFirstNote: BANK_NOTE,
    source: GSMA,
    lastChecked: D,
  },
  {
    code: 'ID',
    name: 'Indonesia',
    bodies: [
      { name: BANK, url: 'https://iasc.ojk.go.id/', role: 'bank' },
      { name: 'Indonesia Anti-Scam Centre (OJK, report online)', url: 'https://iasc.ojk.go.id/', role: 'consumer' },
    ],
    bankFirstNote: BANK_NOTE,
    source: GSMA,
    lastChecked: D,
  },
  {
    code: 'TH',
    name: 'Thailand',
    bodies: [
      { name: BANK, url: 'https://www.mdes.go.th/AOC1441/En', role: 'bank' },
      { name: 'Anti Online Scam Operation Center', url: 'https://www.mdes.go.th/AOC1441/En', phone: '1441', role: 'police' },
    ],
    bankFirstNote: BANK_NOTE,
    source: GSMA,
    lastChecked: D,
  },
  {
    code: 'HK',
    name: 'Hong Kong',
    bodies: [
      { name: BANK, url: 'https://cyberdefender.hk/', role: 'bank' },
      { name: 'Anti-Scam Helpline and Police e-Report Centre', url: 'https://cyberdefender.hk/', phone: '18222', role: 'police' },
    ],
    bankFirstNote: BANK_NOTE,
    source: GSMA,
    lastChecked: D,
  },
  {
    code: 'TW',
    name: 'Taiwan',
    bodies: [
      { name: BANK, url: 'https://165.npa.gov.tw/', role: 'bank' },
      { name: '165 Anti-Fraud Hotline', url: 'https://165.npa.gov.tw/', phone: '165', role: 'police' },
    ],
    bankFirstNote: BANK_NOTE,
    source: GSMA,
    lastChecked: D,
  },
  {
    code: 'JP',
    name: 'Japan',
    bodies: [
      { name: BANK, url: 'https://www.npa.go.jp/', role: 'bank' },
      { name: 'Police consultation line (#9110)', url: 'https://www.npa.go.jp/', phone: '#9110', role: 'police' },
    ],
    bankFirstNote: BANK_NOTE,
    source: GSMA,
    lastChecked: D,
  },
  {
    code: 'ZA',
    name: 'South Africa',
    bodies: [
      { name: BANK, url: 'https://www.saps.gov.za/services/report_crime.php', role: 'bank' },
      { name: 'South African Police Service (nearest station)', url: 'https://www.saps.gov.za/services/report_crime.php', role: 'police' },
    ],
    bankFirstNote: BANK_NOTE,
    source: BITDEFENDER,
    lastChecked: D,
  },
  {
    code: 'ES',
    name: 'Spain',
    bodies: [
      { name: BANK, url: 'https://www.incibe.es/ciudadania/ayuda/reporte-de-fraude', role: 'bank' },
      { name: 'INCIBE (advice and technical reports)', url: 'https://www.incibe.es/ciudadania/ayuda/reporte-de-fraude', phone: '017', role: 'cyber' },
    ],
    bankFirstNote: `${BANK_NOTE} For a crime report, go to the police.`,
    source: BITDEFENDER,
    lastChecked: D,
  },
  {
    code: 'RO',
    name: 'Romania',
    bodies: [
      { name: BANK, url: 'https://pnrisc.dnsc.ro/', role: 'bank' },
      { name: 'DNSC (cyber incidents)', url: 'https://pnrisc.dnsc.ro/', role: 'cyber' },
    ],
    bankFirstNote: `${BANK_NOTE} For a crime report, go to the police.`,
    source: BITDEFENDER,
    lastChecked: D,
  },
  {
    code: 'XX',
    name: 'Other country / not listed',
    bodies: [
      { name: BANK, url: BITDEFENDER, role: 'bank' },
      { name: 'Your national police or cybercrime unit', url: BITDEFENDER, role: 'police' },
      { name: 'econsumer.gov (cross-border consumer fraud; no refunds)', url: 'https://www.econsumer.gov/', role: 'consumer' },
      { name: 'EU residents: Europol directory of national police channels', url: 'https://www.europol.europa.eu/report-a-crime', role: 'police' },
    ],
    bankFirstNote: 'FirstHour has no verified routes for your country yet. Contact your bank first, then your national police or cybercrime service.',
    source: BITDEFENDER,
    lastChecked: D,
  },
]);

/**
 * Look up a route; unknown or missing codes return the 'XX' fallback.
 * @param {string} code
 * @returns {CountryRoute|undefined}
 */
export function getCountry(code) {
  const upper = String(code || '').toUpperCase();
  return COUNTRIES.find((c) => c.code === upper) ?? COUNTRIES.find((c) => c.code === 'XX');
}

/**
 * Routes for a picker: sorted by name with 'XX' last.
 * @returns {CountryRoute[]}
 */
export function listCountries() {
  return [...COUNTRIES].sort((a, b) =>
    a.code === 'XX' ? 1 : b.code === 'XX' ? -1 : a.name.localeCompare(b.name, 'en'));
}

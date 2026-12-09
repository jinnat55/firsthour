# FirstHour: Research and Decision Brief

Hackathon: SafeSpace Hacks (Devpost, HackathonForAll). Brief written 2026-12-09.
Tags: **V** = verified from a source I opened, **I** = inferred, **U** = unverified.

## 1. Win map (official rules, V)
Source: safespace-hacks.devpost.com (page header + /rules).

| Item | Detail |
|---|---|
| Deadline | Dec 9, 2026 5:00 PM EST = Dec 10, 2026 04:00 Asia/Dhaka (page header). The older schedule text (Nov 22) conflicts; the header governs. |
| Eligibility | Students, above age of majority, companies excluded, one entry per project |
| Must have | Working prototype tied to security or safety; named user, situation, practical improvement; demo link / build / recorded walkthrough with setup steps; screenshots; source link; credits for libraries, assets, **AI assistance**, pre-existing work; one example of the safer outcome and one limitation; synthetic data only |
| Judging (1-5 each, equal weight) | Safety Benefit, Practical Functionality, Trust & Responsible Design, Clarity & UX. Ties: Safety Benefit, then Practical Functionality |
| Not rewarded | Complexity alone ("no bonus"), size of claims |
| Rewarded | Honest limitations, explained uncertainty, safeguards, privacy, accessibility, error handling |
| Prizes | $280 cash first place; places 2-6 honorary |
| Competition | 620-672 participants; gallery not yet published (V) |

Implication: the rubric rewards a small, honest, private, well-explained tool over a big AI claim. Two of four criteria (Trust, Clarity) are won by restraint.

## 2. Problem evidence
| # | Finding | Tag | Source |
|---|---|---|---|
| 1 | US consumers reported losing $3.5B to imposter scams in 2025; government imposter reports +40%; costliest start with a fake bank security alert | V | ftc.gov press release, Jun 2026 |
| 2 | After a scam, people are targeted again by "recovery" scammers who buy lists of victims | V | consumer.ftc.gov/node/335176; AARP recovery-scams; CFTC |
| 3 | IC3 states it never contacts you for info or money and does not work with law firms or crypto services to recover funds | V | ic3.gov |
| 4 | Speed matters: FBI Recovery Asset Team froze about $679M in 2025 (58%) on eligible transfers; best chance when reported fast (US wires; not a global guarantee) | V (secondary press on FBI data) | KSL, IBTimes; IC3 FFKC brochure |
| 5 | Victims do not know where to report; "no single clearinghouse"; confusing channels | V | AARP where-to-report; arXiv 2408.08131; GAO-25-107088 |
| 6 | UK: 63% of victims report to their bank, other routes underused | V | Which? |
| 7 | A plain wizard made people calmer and more confident than text-heavy scam pages | V | USAGov usability test, 2023 |
| 8 | Shame and victim-blaming suppress reporting; tone matters | V | AARP/FINRA Foundation; F-Secure citing Dutch police study |
| 9 | Recovery rules differ by payment method (card, bank transfer, app, gift card, crypto, cash) | V | consumer.ftc.gov/articles/what-do-if-you-were-scammed |
| 10 | Voice clones and AI make scams harder to spot (detection ~51% in a UK study) | V (secondary) | AARP Bulletin Mar-Apr 2026 |

Global lens: US evidence is used because it is best documented; the product is built country-aware (22 reporting routes) and states plainly where rules are US-specific.

## 3. Prior-art sweep
| Product | What it does | Gap vs. FirstHour |
|---|---|---|
| ScamPause (pages.dev) | Static what-to-do page | No questions, no timers, no export, no offline, US-only (V) |
| Bitdefender timeline, FTC page, Aura, SF Treasurer | Excellent static articles | Not interactive, not personalised, not private-by-design |
| CBuddy (Devpost, Bolt hackathon) | Incident response assistant | Australia only, backend and external APIs, no offline (V) |
| Rebound Scam Assistant | Detect plus action plan plus report | US-oriented, server-side analysis, optional data kept (V) |
| CYBE, SOFAR, Scammune, STING | AI voice agents / multi-agent responders | Depend on cloud AI; Malaysia/India/US-specific; send data off device |
| Scam detectors (NordVPN, Malwarebytes, isthissafe.ai, ScamSentinel, dozens on Devpost) | "Is this a scam?" | Saturated. Dropped. |
| Family code word apps (Trust Onion, TrustWord, StaySafeOnline) | Voice-clone defence | Already shipped as apps. Dropped. |

Why judges have not seen this: the entry pile will be detectors with an LLM API. FirstHour is deliberately the opposite: deterministic, no AI call, no server, provable zero network egress, global reporting routes, and a plan keyed to the *exact payment method and elapsed time*.

## 4. Three structurally different concepts, attacked
Scores 1-5 per official criterion (Safety / Function / Trust / Clarity).

| Concept | Idea | S | F | T | C | Strongest reason it loses |
|---|---|---|---|---|---|---|
| A. **FirstHour** | Local-first triage for the hour after a scam: answers -> time-aware plan, bank scripts, redacted evidence pack, country routes, recovery-scam shield, helper mode | 5 | 4 | 5 | 4 | Content accuracy across countries; mitigated by sourced data, last-checked dates, explicit "verify" notes |
| B. LinkLens | Offline URL/QR anatomy explainer | 3 | 4 | 3 | 4 | Heuristics cannot say "safe"; risk of false reassurance (violates Trust criterion) |
| C. SafeWord drill | Family code-word setup and practice | 4 | 3 | 4 | 4 | Two apps already ship it; hard to prove outcome in a demo |

Decision: **A, FirstHour.** I would change my mind if: official sources for the core plan turned out contradictory (they do not), or the build could not reach 4 on Function by the internal deadline.

One-sentence why local-first matters: a person in panic pastes the most sensitive material they own (bank details, codes, scam chats) into a tool, so a tool that cannot physically send it anywhere (CSP `connect-src 'none'`) is the safest design, not just a nice one.

## 5. Product definition
- **User:** anyone who just clicked, paid, or shared something (and the relative helping them). Calm, non-technical, possibly older, possibly on a slow connection.
- **Situation:** the hour after realising "I think I've been scammed."
- **Improvement:** from "panic and ten conflicting web pages" to a short, ordered, evidence-backed plan, with the exact words to say to the bank, in under 2 minutes, offline, with nothing leaving the device.
- **Honest limits (shown in-app):** cannot recover money or guarantee any outcome; not legal or financial advice; recall success varies by country, payment method, and speed; contact numbers must be re-checked on official sites; no AI.

### Core workflow (the demo path)
1. Where (country) -> 2. How long ago -> 3. What happened (multi-select) -> 4. Optional details (amount, scammer identifiers) -> 5. Plan.
2. Plan = ordered steps in tiers: **Right now**, **Today**, **This week**, **Watch for**. Each step shows why, the exact script, a certainty label (Time-sensitive / Usually helps / May help), a source chip, and a checkbox (saved only in the browser).
3. Evidence pack: redact pasted scam messages locally (OTP codes, card numbers via Luhn, IBAN, emails, phone numbers), build a summary to copy/print, and an .ics file with follow-up reminders.
4. Report routes: country-specific official bodies in the right order (bank first), reference-number fields.
5. Recovery-scam shield: rule-based check for "someone says they can get my money back."
6. Helper mode: large text, one-page printable action card.
7. Trust panel: what is stored, one-click erase, verifiable "this page cannot send data" (strict CSP), works offline, sources and last-checked dates, limitations.

### Safer-outcome example (for Devpost and demo)
Synthetic persona "Maria": fake bank text, sent a transfer 40 minutes ago, shared a one-time code. FirstHour tells her in the first screen to call the bank using the number on her card, request an urgent recall, then lock the account and change the credentials, and warns that anyone offering to "recover" money for a fee is a scammer.

## 6. Build plan
- **Stack:** static PWA, vanilla ES modules, no framework, no CDN, no external fonts. Pure `engine/` (plan rules, redaction, recovery-scam scoring, ICS builder) with Node unit tests. Service worker for offline. Strict CSP meta tag.
- **Design:** calm navy/teal with amber urgency; layered, soft 3D look (depth shadows, glass cards, glossy shield + hourglass SVG with pointer tilt); respects `prefers-reduced-motion`; large touch targets; print stylesheet; WCAG AA contrast; full keyboard use.
- **Wow feature:** the time-aware plan plus verifiable zero-egress privacy proof.
- **Cut list (drop in this order if time runs short):** .ics export, helper-mode print card, extra countries (keep 12), service worker polish.
- **Internal deadline:** Dec 9 22:00 Dhaka (6h before the official 04:00 Dec 10).
- **Submission checklist:** public repo with LICENSE (MIT), README with setup, hosted GitHub Pages URL, 2-3 min demo video with voiceover, 5+ screenshots, credits (AI assistance disclosed: built with Claude), one safer outcome and one limitation on the page, synthetic data only, links valid through judging.

## 7. Demo script (about 2:30, voiceover)
1. 0:00 Hook: "You just paid a stranger. What now?" (problem, user)
2. 0:15 Open FirstHour, privacy badge; sample incident (Maria)
3. 0:35 Answer the 4 questions
4. 1:00 The plan: bank script, recall, "don't pay recovery fees"
5. 1:30 Evidence pack: redaction of OTP and card number live
6. 1:50 Report routes (switch country to show routing)
7. 2:05 Recovery-scam shield flags a fake "FBI recovery agent"
8. 2:15 Trust panel: offline, zero network, erase everything, limitation stated
9. 2:30 Close

## 8. Sources
- safespace-hacks.devpost.com, /rules
- ftc.gov press release 2026/06 imposter scams 2025
- consumer.ftc.gov/articles/what-do-if-you-were-scammed ; consumer.ftc.gov/node/335176
- ic3.gov ; ic3.gov/Outreach/Brochures/IC3-FFKC_Domestic.pdf
- aarp.org recovery scams ; where-to-report-scams ; victim-blaming
- which.co.uk (data sharing and victims) ; GAO-25-107088 ; arXiv 2408.08131
- usa.gov blog, scams wizard usability test (2023)
- GSMA APAC reporting bodies (Nov 2026) ; Bitdefender global reporting directory ; stopscamsuk.org.uk/159
- Competitor pages: devpost.com/software/cbuddy, hellojacana.substack.com (Rebound), scampause.pages.dev

## 9. STRUCTURE (architect, 2026-12-09)
Skeleton exists in the repo. Status: shell boots in Chromium with 0 CSP/console errors; 10 guardrail tests green; 62 tests fail by design until Sonnet builds the engine and the country data.

### 9.1 File tree
```
index.html              CSP meta, landmarks, skip link, noscript fallback, #view mount, #announcer
manifest.webmanifest    relative start_url/scope (works under a GitHub Pages subpath)
sw.js                   offline cache 'fh1-v1'; ASSETS must list every shipped file
assets/icon.svg         shield + hourglass mark (also the PWA icon)
src/engine/             PURE, Node-testable, no DOM/storage/network/clock
  types.js              enums (TIERS, CERTAINTIES, ELAPSED, EVENTS, BODY_ROLES, URGENCY) + JSDoc typedefs
  steps.js              STEPS catalogue, SOURCES registry, REQUIRED_STEP_IDS
  plan.js               validateAnswers, matchesWhen, fillScript, computeUrgency, buildPlan
  redact.js             luhnValid, findSensitive, applyRedactions, redact
  recoveryScam.js       RECOVERY_SIGNALS, LEVELS, ALWAYS_ADVICE, assessRecoveryOffer
  ics.js                escapeIcsText, foldLine, toIcsUtc, defaultReminders, buildIcs
  evidence.js           buildEvidenceSummary
  countries.js          COUNTRIES, TARGET_CODES, getCountry, listCountries
  sample.js             SAMPLE_ANSWERS (Maria), SAMPLE_MESSAGE, SAMPLE_RECOVERY_MESSAGE (synthetic)
src/ui/
  app.js                boot, route -> view, focus + title + aria-current, prefs, SW registration
  router.js             hash router (implemented)
  store.js              'fh1:' localStorage with memory fallback (implemented)
  dom.js                h(), mount(), announce() (implemented; the only way to build DOM)
  views/{home,wizard,plan,evidence,report,shield,helper,trust}.js   placeholders, TODO(sonnet) spec inside each
styles/tokens.css base.css components.css print.css
test/*.test.js          node --test; _todo.js helper
scripts/serve.mjs       dependency-free static server, 127.0.0.1, same CSP as header
package.json LICENSE .gitignore
```

### 9.2 Module responsibilities
- **engine/** decides everything (what steps, what order, what is sensitive, how risky an offer looks). Deterministic: `now` is always a parameter.
- **ui/views** only collect input, call the engine, render results, and persist via `store`. No rules in views.
- **app.js** owns routing, focus, titles, prefs on `<html>`, error boundary per view.

### 9.3 Schemas (full JSDoc in src/engine/types.js)
- **IncidentAnswers** `{ country:'US'|..|'XX', elapsed: under_1h|under_24h|under_7d|over_7d, what: EventId[], details:{amount?,currency?,scammerIds?,notes?}, createdAt: ISO }`
- **EVENTS** paid_card, paid_bank_transfer, paid_payment_app, paid_gift_card, paid_crypto, paid_cash_or_courier, shared_card_details, shared_otp, shared_password, shared_id_documents, remote_access, clicked_link, still_in_contact
- **PlanStep** `{ id (snake_case, stable), tier: now|today|week|watch, title (<=70), why, how: string[1..5], script: string|null ({amount} {method} {timeAgo}), certainty: time_sensitive|usually_helps|may_help, sourceKey, appliesWhen:{anyOf?,elapsed?,countries?} }` AND across keys, OR within; `{}` = always.
- **Plan** `{ steps, urgency: critical|high|normal, notes: string[], generatedAt }` never stored, always rebuilt.
- **CountryRoute** `{ code, name, bodies:[{name,url(https),phone?,role: bank|police|cyber|consumer|idtheft|telecom}], bankFirstNote, source(https), lastChecked:'YYYY-MM-DD' }` bodies[0].role must be 'bank'; 'XX' fallback last.
- **RedactionFinding** `{ id, type: card|iban|otp|email|phone, start, end, replacement, redact }`
- **RecoveryAssessment** `{ level: high|medium|unclear, score, matched:[{id,label,match}], advice }` (never "safe").
- **Reminder** `{ title, description, start: Date, durationMin }`

### 9.4 Engine signatures
```
validateAnswers(answers) -> {ok, errors[]}
matchesWhen(when, answers) -> boolean
fillScript(script, answers) -> string|null
computeUrgency(answers) -> 'critical'|'high'|'normal'
buildPlan(answers, {steps=STEPS, now}) -> Plan          // throws TypeError if invalid
luhnValid(digits) -> boolean
findSensitive(text) -> RedactionFinding[]               // precedence card > iban > otp > email > phone
applyRedactions(text, findings) -> string
redact(text) -> {text, findings}
assessRecoveryOffer(text, {signals}) -> RecoveryAssessment
escapeIcsText(s), foldLine(line), toIcsUtc(d) -> string
defaultReminders(plan, now) -> Reminder[]               // +1, +3, +7, +30 days
buildIcs(reminders, {now}) -> string                    // CRLF, folded, VALARM -PT15M
buildEvidenceSummary({answers, plan, redactedMessages, refs, done, now}) -> string
getCountry(code) -> CountryRoute (XX fallback); listCountries() -> CountryRoute[]
```

### 9.5 Storage (localStorage, namespace `fh1:`)
| Key | Value |
|---|---|
| fh1:answers | IncidentAnswers |
| fh1:progress | {stepId: boolean} |
| fh1:refs | {bodyName: reference (<=64 chars)} |
| fh1:evidence | string[] redacted messages only (max 10) |
| fh1:prefs | {helper: boolean, contrast: 'normal'|'high'} |
Raw pasted text is never stored. `eraseAll()` removes every `fh1:` key. Memory fallback when storage is blocked; Trust view shows `isPersistent()`.

### 9.6 Screen flow (hash router; only `#/...` hashes are routes)
`#/` home -> `#/start/1` country -> `/2` elapsed -> `/3` what -> `/4` details -> `#/plan` -> `#/evidence`, `#/report`, `#/shield`, `#/helper`, `#/trust`. "Try a sample" loads SAMPLE_ANSWERS and jumps to `#/plan`. Unknown route -> home. On every route change: render, set `document.title`, focus the view `<h1 tabindex=-1>`, announce title, set `aria-current` in nav.

### 9.7 Naming rules
- Files camelCase `.js`; named exports only; constants UPPER_SNAKE; enum values and step ids snake_case.
- CSS: tokens `--fh-*`; components `.c-block__el--mod`; state `.is-*`; utilities `.u-*`. Components use tokens only, never raw colours.
- Views: `export const TITLE` + `export function render(ctx)` returning `<section class="c-view">` whose first child is `<h1 id="view-title" tabindex="-1">`.
- All paths relative (no leading `/`), so GitHub Pages subpaths work.

### 9.8 Accessibility rules
- WCAG 2.2 AA minimum; contrast pairs documented in tokens.css (all text pairs >= 5.85:1).
- One `<h1>` per view; logical h2/h3; landmarks header/nav/main/footer; skip link works.
- Every input has a visible `<label>`; groups use `<fieldset><legend>`; errors linked via `aria-describedby` and announced.
- Touch targets >= 48px (56px in helper mode); full keyboard use; visible focus ring never removed.
- Status never conveyed by colour alone (chips carry text: "Time-sensitive", "Usually helps", "May help").
- Motion: tilt and transitions off under `prefers-reduced-motion`; supports `prefers-contrast: more`, `forced-colors`, helper mode scale 1.25.
- Plain language, non-blaming tone ("This happens to careful people"), reading level about grade 7.

### 9.9 Sonnet must not change
1. The CSP string (index.html meta, serve.mjs header, static test). No inline scripts, `style=` attributes or `on*=` handlers (CSSOM `el.style.setProperty` is allowed).
2. Zero network: no fetch/XHR/WebSocket/beacon/analytics/CDN/webfonts; external links are plain `<a rel="noreferrer">` only.
3. No `innerHTML`/`eval`; build DOM with `h()` only.
4. Engine purity and the signatures, enums and schemas above; `now` always injected.
5. Storage namespace `fh1:` and its keys; never persist raw pasted text.
6. Tier order now > today > week > watch; recovery shield never outputs "safe"; no step promises recovery.
7. Honest limitations visible on home, plan footer and trust view; AI-assistance credit in trust view.
8. Every country route and source needs an https official URL and a real lastChecked date; drop a country rather than guess.
9. Test names may be added, never deleted or weakened; the static guardrail tests must stay green.
10. sw.js ASSETS updated whenever a shipped file is added; bump CACHE on release.
11. LICENSE (MIT 2026, FirstHour contributors).

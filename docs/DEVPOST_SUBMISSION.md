# Devpost submission text: FirstHour (SafeSpace Hacks)

Copy each section into the matching Devpost field. Replace the two URLs if your repository name differs.

## Project name
FirstHour

## Elevator pitch (tagline)
A private, offline plan for the first hour after a scam: who to call, what to say, what to save, with nothing leaving your device.

## Links
- Working demo: https://jinnat55.github.io/firsthour/
- Source code: https://github.com/jinnat55/firsthour
- Demo video: (paste your YouTube link here)

## Inspiration / the problem
When someone realises they have been scammed, the next hour matters most: a bank can sometimes stop or recall a payment, but only if it hears quickly. In that hour people panic, search the web, share more details, and often meet a second scam: a "recovery agent" who promises to get the money back for a fee. Existing advice is spread across long government pages written for after the shock, and no tool turns it into the first five concrete actions.

## What it does
FirstHour asks four short questions and builds an ordered plan from them:
- **Right now / Today / This week / Watch for** steps, each with a plain reason, concrete actions, a certainty label and a dated link to the official source.
- **Words to say** to the bank, filled in with the amount and timing, copyable in one tap.
- **Evidence redactor:** paste a scam message and card numbers, codes, emails and phone numbers are blacked out on the device; export a one-page summary and calendar reminders.
- **Report routes** for 17 countries plus a fallback, bank first.
- **Recovery-scam shield:** flags a fake "recovery" offer and quotes exactly what looked wrong. It never says a message is safe.
- **Helper mode:** large text, high contrast and a printable action card for a relative helping someone.

## How we built it
Static progressive web app in vanilla JavaScript modules: no framework, no CDN, no web fonts, no build step, no dependencies. A pure, deterministic decision engine (`src/engine`) produces the plan from answers. A strict Content-Security-Policy with `connect-src 'none'` stops the app's own code from making any network request, and a test suite fails the build if network APIs, `innerHTML`, `eval`, inline scripts or external URLs appear. A service worker caches only the app's own files so it works offline. 71 automated tests cover the engine and the privacy guardrails. Design: deep navy and teal with amber reserved for urgency, WCAG AA contrast, large touch targets, reduced-motion support, a print stylesheet.

## Safer-outcome example
Maria sends a $1,800 bank transfer to a fake "bank security agent" and reads out a one-time code. Within the first hour FirstHour tells her to call her bank using the number on her card, gives her the exact sentence to say (with the amount and "less than an hour ago" filled in) and asks the bank for an urgent recall. It tells her to stop replying, change passwords and freeze cards, and warns her in advance that someone will probably offer to recover the money for a fee, which the shield then flags when the message arrives. The tool cannot promise the money returns, but it puts her fastest, most useful actions in the right order while the window is still open.

## Safety, trust and responsible design
- **Privacy by construction:** no account, no analytics, no AI model, no server. The Privacy screen shows what is stored, the enforced policy, and a one-tap erase-everything.
- **Honest claims:** no step promises recovery; the shield never says "safe"; certainty labels distinguish Time-sensitive, Usually helps and May help.
- **Non-blaming tone:** wording avoids shaming and says plainly that scammers are professionals.
- **Sources:** every step cites an official source with the date it was checked.
- **Synthetic data only:** all example people, numbers, cards and messages in the app, video and screenshots are made up.

## Limitation (one clear one)
FirstHour cannot recover money or guarantee any outcome and is not legal or financial advice. Its redaction and scam-signal checks use fixed patterns, so they can miss unusual formats, and a message with no warning signs is still not proof it is genuine. Reporting routes cover 17 countries and were checked on 2026-12-09; they can change, so users are told to confirm on the official site.

## Challenges
Keeping every claim honest (no promise of recovery, no "safe" verdict), making redaction reliable without regex backtracking on large pastes, covering reporting routes without guessing (countries we could not verify were dropped, not guessed), and proving "nothing leaves your device" with enforceable tests rather than a promise.

## What we learned
The most useful safety feature is order: the same facts become far more helpful when presented as the right first five actions. And privacy claims are strongest when the platform enforces them (a CSP) and tests guard them.

## What's next
Verified routes for more countries, translations (starting with the most common languages of scam victims), an optional sync-free "share with a helper" QR card, and a user study with screen-reader users and older adults.

## Built with
JavaScript (ES modules), HTML, CSS, Service Worker / PWA, Node test runner, GitHub Pages.

## Credits and AI assistance
Built with AI assistance: Claude (Anthropic) helped with research, planning, code, tests and generated the narration voice for the demo video (Kokoro text-to-speech). The application itself contains no AI model. A human directed and reviewed the work. Guidance sources: FTC, FBI IC3, AARP Fraud Watch Network, Bitdefender reporting directory, Australian Cyber Security Centre, Find A Helpline and the agencies linked from each country entry (full list in the app's Privacy screen and `docs/RESEARCH_AND_DECISION.md`).

## How to run it (setup steps for judges)
1. Open the live demo link. Nothing to install.
2. Click **Try a sample incident** to see a full plan, or **I think I was scammed** to answer the four questions.
3. Open **Evidence**, press **Try a sample message** and watch the card number, code and phone number get blacked out.
4. Open **Shield** and press **Try a sample** to see a fake recovery offer flagged.
5. Open **Privacy** to see what is stored, the enforced policy and the erase button.
To run locally: clone the repo, `npm run serve`, open http://127.0.0.1:5173 (Node 20+). Run the tests with `npm test`.

## Screenshots (upload in this order)
1. docs/screenshots/01-home.png
2. docs/screenshots/02-plan-right-now.png
3. docs/screenshots/03-evidence-redaction.png
4. docs/screenshots/04-report-united-kingdom.png
5. docs/screenshots/05-recovery-scam-shield.png
6. docs/screenshots/06-privacy-and-limits.png
7. docs/screenshots/07-helper-large-text-phone.png

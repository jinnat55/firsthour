# FirstHour

**A private, offline plan for the first hour after a scam.** Four questions, then an ordered plan: who to call first, the exact words to say, what to save as proof, where to report, and a warning about the "recovery scam" that often follows. No account, no AI, no server. Nothing you type leaves your device.

Built for **SafeSpace Hacks** (student hackathon). All example data is synthetic.

![Plan screen](docs/screenshots/02-plan-right-now.png)

## Try it

- **Live demo:** `https://jinnat55.github.io/firsthour/` (GitHub Pages; works offline after the first load)
- **Demo video:** see `docs/media/FirstHour-demo.mp4` (about 2 min 12 s, narrated, captions burned in; subtitles in `docs/media/FirstHour-demo.en.srt`)
- Click **"Try a sample incident"** on the home page to see a full plan without typing anything.

## Run it locally (no install)

Requires Node 20 or newer (only for the tiny dev server and the tests; the app itself has no dependencies).

```bash
git clone https://github.com/jinnat55/firsthour.git
cd firsthour
npm run serve        # http://127.0.0.1:5173
npm test             # 71 tests, Node's built-in runner
```

Or open any static file server at the repository root. There is no build step and no `npm install`.

## What it does

| Screen | What you get |
| --- | --- |
| **Wizard** | Four short questions (country, when, what happened, optional details). Saved only in your browser. |
| **Plan** | Steps in four tiers: Right now, Today, This week, Watch for. Each has a plain-language reason, concrete actions, **words to say** with your amount and timing filled in, a certainty label (Time-sensitive / Usually helps / May help) and a link to the official source with the date it was checked. |
| **Evidence** | Paste a scam message. Card numbers (Luhn-checked), IBANs, one-time codes, emails and phone numbers are blacked out on your device. Only the redacted text can be saved. Export a one-page summary (copy, `.txt`, print) and follow-up reminders (`.ics`). |
| **Report** | Bank first, then official bodies for 17 countries plus a generic fallback, with a field for your reference numbers. |
| **Shield** | Checks a "we can recover your money" message against 11 known recovery-scam signals and quotes the exact words that triggered each. It never says "safe". |
| **Helper** | Large text, high contrast and a printable action card for someone helping a relative. |
| **Privacy** | Exactly what is stored, the enforced Content-Security-Policy, offline status, an erase-everything button, sources, honest limits and credits. |

## Why you can trust it (and how to check)

- `connect-src 'none'` in the page's Content-Security-Policy: the app's own code cannot make network requests. The Privacy screen prints the exact policy.
- A test suite fails the build if shipped code contains `fetch`, `XMLHttpRequest`, `WebSocket`, `innerHTML`, `eval`, inline scripts or styles, external URLs or web fonts.
- The decision engine (`src/engine/`) is pure and deterministic: same answers, same plan, no clock, no DOM, no storage.
- Raw pasted text is never stored. Only the redacted version, and only when you press Save.
- No step promises that money will come back. Recovery depends on the bank, the payment method and speed.

## Project layout

```
index.html            app shell + CSP meta
sw.js                 offline cache (same-origin GET only)
src/engine/           pure logic: steps, plan, redact, recovery-scam signals, ics, evidence, countries
src/ui/               hash router, store (localStorage namespace fh1:), DOM helper, 8 views
styles/               design tokens, base, components, print
test/                 71 tests (engine behaviour + privacy guardrails)
docs/                 research and decision record, screenshots, demo video
```

## Limitations (honest ones)

- It cannot recover money, contact anyone for you, or guarantee any outcome. It is not legal or financial advice.
- Reporting routes cover 17 countries; links and numbers were checked on 2026-12-09 and can change. Some guidance comes from US agencies, and the plan says so when you are elsewhere.
- Redaction uses fixed patterns and can miss unusual formats. Read the blacked-out text before sharing it.
- The recovery-scam check finds common patterns. "No warning signs found" is not proof that a message is genuine.
- Data lives in one browser. Clearing site data or using private browsing removes it.
- Accessibility: built to WCAG AA contrast with keyboard and screen-reader basics; not tested in a user study with screen-reader users.

## Credits

Built with AI assistance (Claude, by Anthropic) for research, planning, code, tests and the demo video narration (a text-to-speech voice). A human directed and reviewed the work. Sources for every piece of guidance are listed in the app (Privacy screen) and in `docs/RESEARCH_AND_DECISION.md`.

License: MIT.

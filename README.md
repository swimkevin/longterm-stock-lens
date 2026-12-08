# Long-Term Lens

**Spot what's next — and keep score of your own calls.**

[![CI](https://github.com/swimkevin/longterm-stock-lens/actions/workflows/test.yml/badge.svg)](https://github.com/swimkevin/longterm-stock-lens/actions/workflows/test.yml)
![vanilla JS](https://img.shields.io/badge/vanilla-JS-yellow)
![dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)
![tests](https://img.shields.io/badge/tests-929%20assertions-brightgreen)

**Live demo → https://swimkevin.github.io/longterm-stock-lens/**

Built and improved daily by an autonomous loop with test gates — [how the loop works](docs/loop-playbook.md) · [loop log](docs/loop-log.md) · [director reviews](docs/loop-review-2026-10-25.md)

## Why this exists

I watched Bitcoin at ~$5,000 and thought "this will be huge" — then bought nothing. I watched AI coming for years, used it every day, and still couldn't have told you *what* to invest in. Twice I saw the wave early. Twice I did nothing with it.

The miss wasn't information. I had the information. The miss was trust — I didn't know how much to trust my own gut, because I'd never kept score of it. Every "I knew it" after the fact was free; every call I'd actually made had evaporated, unrecorded, untestable. You can't calibrate judgment you never wrote down.

So this is the tool that writes it down. Not a screener, not a tip sheet — a sealed record of what *I* thought, how sure I was, and what happened next. The next time I see the wave early, I'll have years of evidence about whether my early calls are worth acting on. That's the whole bet: **judgment is a skill, and skills improve with a scoreboard.**

> **Educational only — not financial advice.** This app helps you organize and test your own thinking. It never tells you what to buy.

![Mobile — Ideas on a fresh profile, 390px](docs/screenshots/mobile.png)
![Desktop — the Scorecard, broken down by how sure you were, 1440px (sample data, entered through the real UI)](docs/screenshots/desktop.png)

Screenshots are real renders of the app (Chromium, not a phone — real-device captures welcome). The desktop shot uses sample data so the Scorecard has something to show; the mobile shot is a fresh profile.

## What it does

A calm place for your ideas about the next big thing — AI, AI infrastructure, crypto, whatever's coming — in **five tabs: Profile · Ideas · Check-ins · Scorecard · Learn.** New visitors land on Profile first (your investor profile frames everything else); after that, the app opens on Ideas. Built around one loop:

1. **Spot it** — log a trend you're watching, or just name a company.
2. **Find companies** — each trend carries a ready-made prompt that maps it into categories and names the public companies in each (analysis only, never "buy this"). One tap turns a candidate into an idea, still linked to its trend.
3. **Write what you think** — two sentences: what happens, and what would change your mind. Optionally note the **price when you spotted it**. The first save **locks it all in** — timestamped, never editable again.
4. **Say how sure you are** — one tap, 1–5.
5. **Get a second opinion** — the app builds one prompt from everything you wrote; paste it into any AI for the numbers, the case for, the case against. It analyzes; it never says "buy."
6. **Check in** — any time you like (the date is just a nudge). The app shows you your own locked-in words — and the price then vs. now — and asks one question: *did it play out the way you said?*

Trends and ideas share the Ideas tab on purpose — a trend is just an idea before it has a company. Missed a wave? It goes in the same place, under **Missed waves**, with the lesson it taught you: your pattern library for the next one. The Learn tab carries the 13 micro-lessons plus the account basics — including the **2026 Roth IRA income window** ($153k–$168k single) and how pre-tax 401(k) contributions can legitimately bring you under it — plus **five timeless principles** (circle of competence, margin of safety, Mr. Market, temperament, patience) drawn from Buffett, Munger, and Graham, each tied to something the app asks you to do. A verified wisdom quote — pinned to its primary source, never a meme attribution — opens your Ideas page every day.

## The interesting part: the Scorecard

Ask a chat AI "was I right about Nvidia?" and it will happily reconstruct a story. It can't tell you what you *actually* wrote that day, how sure you were, or whether your 5-out-of-5 calls beat your 2-out-of-5s across two years of decisions. That takes a sealed, longitudinal record of your own judgment — which is exactly what this app keeps.

The **Scorecard** turns that record into hit rates by how sure you were, with honest presentation: every rate carries its count ("100% — 1 of 1"), small samples are labeled as hints rather than verdicts, and a plain-language read names your pattern. No AI can generate this data. It exists only if you kept the record.

## Engineering notes

- **Zero runtime dependencies, no build step.** One IIFE, vanilla JS + CSS custom properties. The whole app is `index.html` + `app.js` + `styles.css`, deployable to any static host. (Why not TypeScript or a framework? Answered in [docs/adr/0002](docs/adr/0002-vanilla-js-zero-dependencies.md).)
- **Structure follows the funnel.** No dropdown menus, no buried pages: five always-visible tabs, trends merged into Ideas, accounts merged into Learn. A boot-time version check reloads the app once when a newer build exists, so a phone can never run a half-stale mix of old script and new page.
- **Local-first by design.** All data lives in `localStorage` (schema-versioned, with migrations from v1 journal formats forward). No accounts, no server, nothing to leak. Export to JSON/Markdown is built in.
- **Pure logic, tested in isolation.** Scoring, check-in scheduling, the scorecard math, sealing, and prompt building are pure functions exposed on `globalThis.LongTermLens`; rendering is a separate layer on top.
- **929 assertions, click-through included.** The jsdom suite boots the real page and *clicks through* the actual flows — adding ideas, locking in a thesis, checking in, XSS probes (all user text renders via `textContent` only), legacy-data migration, exports. Every fix ships with a regression test; CI runs the suite on every push. Owner-level rules (no SEC links, local-only dates, sealed theses stay sealed, zero code comments in shipped source) are enforced by tests, not by memory. A held-out golden suite (`tests/golden.js`, owned by fresh-eyes audits — the loop runs it but never edits it) re-proves the core loop end to end, and seeded property tests (`tests/properties.js`) pin invariants over the pure functions. Every regression test is verified to fail on the unfixed code before it ships.
- **Design system, not vibes.** Token-based theming (light/dark), one accent color, one primary action per view, hairline surfaces. The UI benchmark is Claude/Linear restraint: nothing on screen that doesn't earn its place.
- **Accessibility basics done properly:** focus rings, aria labels/pressed states, generous touch targets, `prefers-reduced-motion`, keyboard shortcut (⌘K jumps to quick-add).

Decisions with their accepted costs: [docs/adr/](docs/adr/) · Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · [docs/TESTING.md](docs/TESTING.md) · [docs/ROADMAP.md](docs/ROADMAP.md) · [CHANGELOG.md](CHANGELOG.md)

## Run it locally

```bash
git clone https://github.com/swimkevin/longterm-stock-lens.git
cd longterm-stock-lens
python3 -m http.server 8000   # or any static server
# → http://localhost:8000

npm install   # dev-only: jsdom for the test suite
npm test      # 929 assertions (smoke 761 + edge probes 125 + golden 30 + properties 13), via tests/run.js
npm run browser-pass   # 12 real-Chromium click-through checks, 0 console errors (needs a local Chromium; see docs/TESTING.md)
```

## Project layout

```
index.html        screens + static copy
app.js            data model, pure logic, rendering (one IIFE)
styles.css        design tokens + components
tests/run.js      test runner: runs smoke + edge probes + golden + properties, pins README badge counts
tests/smoke.js    jsdom assertion suite (click-through, not element-existence)
tests/edge-probe.js  adversarial edge cases
tests/golden.js   held-out proof set (audit-owned, loop runs but never edits)
tests/properties.js  seeded property tests over the pure functions
tests/browser-pass.js  real-Chromium CDP pass (12 checks) against the deployed bundle
docs/             architecture, testing, roadmap, ADRs
```

## The hardest lesson: deleting

v1.x of this app had a research checklist, a weighted 0–100 scorecard, conviction labels, assumptions, and notes — nine sections per idea. Thorough, and nobody would ever use it. v2.0 deleted three scoring systems for a single 1–5 tap, and usage friction collapsed. The codebase still carries that discipline: dead code and stale layers get removed every few releases (the latest pass cut the entire legacy scoring engine, moving its one live job — migrating old data — into the loader where it belongs).

Every field is a tax on every future idea. The feature set stays small on purpose.

## How this repo is verified

Four suites, one command (`npm test`), all green before any push, plus CI on every push and a live check after deploy:

- **Smoke** (761) — click-through flows on the real page.
- **Edge probes** (125) — hostile inputs, legacy migration, quota failures.
- **Golden** (30) — a held-out end-to-end pass over the core loop, owned by fresh-eyes audit runs; the daily loop runs it but never edits it, so a fix can't certify itself.
- **Properties** (13) — seeded, deterministic invariants over the pure functions (idempotence, bounded rates, round-trips).
- **Negative controls** — every regression test is run against the unfixed code first and must fail there, or it doesn't ship.
- **Three gates** — local suite green → CI green on the pushed SHA → live bundle byte-identical and verified on the deployed URL. The loop that runs this daily, its rules, and its log live in [docs/loop-playbook.md](docs/loop-playbook.md) and [docs/loop-log.md](docs/loop-log.md).

## Roadmap

Honest version: the Scorecard gets more valuable with every real check-in, and that takes calendar time, not code. Next up is in [docs/ROADMAP.md](docs/ROADMAP.md) — deeper calibration stats once real check-ins earn them. What it will *not* add: cloud sync (local-first is the point), live prices, or stock recommendations. Those are deliberate trade-offs, not gaps.

Known limitations, awaiting the owner's call (not oversights): check-ins can't be backdated (no date input on the form); sealing an idea with an invalid spot price saves silently with no warning; the browser back button exits the site instead of returning to the Ideas list.

---

Built by Kevin Song. Educational project — not financial advice, not a recommendation service, no real-time prices, ever.

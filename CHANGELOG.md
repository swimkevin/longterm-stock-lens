# Changelog — Long-Term Lens

## [4.6.7] — 2026-12-08

### Code-point-safe note caps + adversarial-audit fixes, round 11

The three remaining UTF-16 `.slice` caps — the check-in note in `applyReview` (1000), the loaded check-in note in `normalizeIdea` (1000), and the loaded price-log note in `normalizeIdea` (80) — split an emoji straddling the cut into a lone surrogate, the same class v4.5.6 fixed for the import caps. All three sites now use the code-point-safe `capStr`, so a note ending in 📈 keeps the emoji intact. This release also resumes the loop after the Dec 4 execution-risk block: Kevin's fresh go-ahead (Dec 8, "Yes, resume the Lens loop") unblocked a half-applied bump stranded in the working tree for four days; the resume finished the docs half, re-ran the suite and the negative control, and shipped.

Fresh-eyes audit round 11 (overdue from ~Dec 6, run as part of this resume) reproduced 6 findings, all fixed here. (1) Schema-3 load and the v2 migration fabricated phantom "Untitled idea" rows from junk entries (`null`, numbers, strings) — the same class v4.6.6 fixed for the v1 path only. Non-object entries are now filtered on every load path (schema-3, v2 migration, bare-array), and dropped junk stashes the raw store as a corrupt backup and raises the discarded-data notice. (2) The detail check-in draft was a single slot, so opening a second idea's detail form destroyed the first draft; it is now a per-idea map, mirroring the Check-ins screen. (3) A sealed record was deleted wholesale when its date was bad or missing; the belief and falsify are now kept and the date defaults to the created date — only a missing/blank belief deletes the record. (4) Non-string user fields stringified to "[object Object]" (object names, notes, and a string thesis spread into char indices); objects now default to empty while numbers still coerce, and the markdown export guards object assumption/note text. (5) A garbage v2 `quizProfile` (e.g. the string "garbage-string") fabricated a Capital-preservation band on Profile; the v2 migration now runs the same quizProfile validation as the schema-3 load path. (6) The import skipped-report undercounted dropped data — a non-array check-in/price list or a non-string date reported 0 skipped, and a sealed record with a blank belief was dropped but uncounted; all four are now counted. 27 new assertions (929 green: smoke 761 + edge 125 + golden 30 + properties 13, including 6 audit-suggested golden tests added by the audit run); negative control verified — the new pins fail on the unfixed code. Deferred triage: check-ins can't be backdated stays escalated to Kevin; conviction-editable-after-sealing, browser-back nav, trend delete/rename, no idea-count cap, due-badge aria-label, aria-pressed toggles, corrupt-backup write, import 1000 cap, category allocation guidance, cloud backup, benchmark data, and real-device README screenshots stay re-deferred with reasons.

## [4.6.6] — 2026-12-02

### Adversarial-audit fixes, round 10: v1 migration null entries, cleared discover draft, date-change focus

A fresh-eyes adversarial audit (due this run by the ~4-run cadence) reproduced 3 low findings, all fixed here. (1) One null entry in a legacy v1 store (`{entries: [...]}`) made `migrateStore` throw on `e.createdAt`, and the load catch then blanked the whole journal — the valid entries were stranded with no UI recovery. The v1 branch now filters non-object entries first, mirroring the import's `usable` filter, so the valid entry migrates and the junk is skipped. (2) Typing anything in a discover box set `discoverDraft` on every keystroke and it was never cleared by emptying the fields, so the auto self-heal stayed blocked for the rest of the session once the user had typed in a discover box — and the dirty check only ever saw the truthy object. The draft now nulls itself when both fields are empty, so clearing the fields arms the heal again and a re-render never resurrects cleared text. (3) Changing the check-in date on the detail page saved correctly but dropped keyboard focus to the page heading, because the success branch re-rendered via `openIdea` (which focuses the `h1`) without restoring focus — unlike the conviction buttons in the same render function, which re-focus explicitly. The date input is now re-focused after the re-render, mirroring that pattern. Also fixed this run: the temperament quote's source now names the exact article date ("BusinessWeek, 5 June 1999", Amy Stone's "Homespun Wisdom from the 'Oracle of Omaha'") instead of the vague "BusinessWeek interview, 1999" — verified against the current Wikiquote text, which carries the 125 figure. The loop's own grep-first probe this run also pinned three previously unpinned-but-correct branches (lesson "Completed — best" / "Answered: X of 3 correct" score lines, discover add-as-idea focus). 17 new assertions (902 green: smoke 740 + edge 125 + golden 24 + properties 13); negative control verified — the 5 new guard pins fail on the unfixed code (plus 5 version-mismatch artifacts from the stashed bump; the control run completed fully, both suites reported). Deferred triage: check-ins can't be backdated and the sample-data loader stay escalated to Kevin; trend delete/rename, no idea-count cap, due-badge aria-label, aria-pressed toggles, browser-back nav, JSON backup scope, and seal-with-invalid-price stay re-deferred with reasons; README screenshots still need Kevin's phone.

## [4.6.5] — 2026-11-29

### Adversarial-audit fixes, round 9: two-form drafts, array glossary, honest notices and save claims, import cap

A fresh-eyes adversarial audit (due this run by the ~4-run cadence) reproduced 6 findings, all fixed here, plus 3 same-class extensions the loop found by sweeping the fixed call sites. (1) Saving or cancelling one check-in silently destroyed every other open check-in draft: `renderReviews` captured only the first open form, and the save/cancel path skipped capture entirely. Open forms are now captured per idea into a map and restored for every still-due idea; the save/cancel path skips only its own form. (2) A `glossary` stored as an array passed the `typeof === 'object'` guard, so lesson progress was written onto the array and dropped by `JSON.stringify` — invisible until reload. All three load paths (`loadStore`, `migrateStore`, `migrateV2ToV3`) now reset a non-object/array glossary to `{}`. (3) A successful unknown-schema migration showed the "starting fresh" corrupt notice: the backup write fired before migration, and the notice fired on any leftover backup. The notice now shows only when a backup exists and the store is genuinely fresh or the load actually discarded data — a stale backup from an old loss still shows, a successful migration never does. (4) Under a storage-quota failure the UI claimed success while the save failed: the thesis autosave said "Draft saved ✓", the thesis Save announced "saved and locked in", the check-in Save announced "Check-in saved", and the trend-lesson Save showed "Saved ✓" — all while the save-failure banner said otherwise. `updateIdea`/`updateTrend` now return the save result and every claim is honest on failure ("Not saved — storage may be full"). (5) A band-only quiz profile with invalid answers and no date/total rendered a blank "Score  /  " — the dateless result branch now omits the score fragment unless a real total/max exists, matching the dated branch. (6) A max-size 1000-idea export (3.1 MB) exceeded the app's own 1 MB import cap, so the app refused its own backup; the cap is now 5 MB (`MAX_IMPORT_BYTES`, exposed for tests). Also fixed this run: Learn "On this page" jump links landed their headings under the sticky topbar — all six targets now carry `scroll-margin-top: 5.5rem`. 29 new assertions (885 green: smoke 736 + edge 112 + golden 24 + properties 13); negative control verified — all 18 new/changed guards fail on the unfixed code (control run completed fully; the two behavior pins that pass there pin unchanged behavior). Deferred/struck re-triage: trend delete/rename stays Kevin's call; no idea-count cap; due-badge aria-label; aria-pressed toggles; check-ins can't be backdated stays an open product question for Kevin.

## [4.6.4] — 2026-11-27

### Save-failure and corrupt-data banners are now announced to assistive tech

A throwaway probe of the storage-quota path found the save-failure banner worked visually — it appears on a failed save, never stacks, dismisses, and re-shows on a fresh failure — but was invisible to assistive technology: the banner had no `role="alert"` and nothing was announced, so a screen-reader user adding an idea while storage was full heard nothing while the detail opened as if the save had worked. Both dynamically-inserted error banners (`showSaveFailure` and `showCorruptNotice`) now carry `role="alert"`, matching the `role="alert"` the form errors already use; no live-region call was added, so there is no double announcement. 16 new assertions (837 green); negative control verified — the two role pins fail on the unfixed code, and the banner-behavior pins pass there by design (they pin the unchanged behavior).

## [4.6.3] — 2026-11-26

### Adversarial-audit fixes, round 8: import honesty, normalize caps, migration carries trends, self-heal unblocked

A fresh-eyes adversarial audit (due this run by the ~4-run cadence, and required by rule 29 after two churn-only runs) reproduced 8 low findings; 5 fixed here, 3 struck or deferred with reasons. (1) Non-object entries in an import file (`[1, "x", null]`) used to materialize as blank "Untitled idea"s while the skipped report counted 0 — `importIdeasFromJSON` now filters non-objects before normalizing, counts them in a new `skipped.invalid`, and refuses a file with no usable ideas at all (`empty`), so the confirm dialog never claims ideas the file doesn't hold. (2) `normalizeIdea` now drops non-string tags, caps each tag at 60 chars, and caps thesis/sealed belief at 2000 and falsify at 500 — the same limits the UI inputs enforce — so an imported or hand-crafted store can no longer smuggle a 100,000-char belief or a `[object Object]` tag into the Markdown export; the v1 entry-migration path gets the same caps. (3) The Markdown export said "Review by:" — the only remaining user-facing "Review" label — now "Check in by:". (4) The auto self-heal stayed blocked for the session after a lesson quiz was completed, because the dirty check read `lessonQuizState` picks that persist after the result is already saved; the check now treats a lesson as dirty only while it is half-answered (some picks, some blanks), so a finished lesson arms the heal while an in-progress retry still blocks it. (5) `migrateStore` dropped trends from schema-less stores (the fallthrough path a `{ideas, trends}` store takes); it now carries them through `normalizeTrend` + id dedupe + orphan reset, mirroring the schema-3 load path — and the v4.5.1-era test that pinned the old drop is updated to the new intended behavior. Struck: no idea-count cap on load (no invariant exists — quick-add is uncapped too — and a cap would silently drop user data; bounded by the localStorage quota); the due-badge `aria-label` (harmless no-op on an inert span, count already reaches AT via the nav button text, and removing it is churn against a pinned test); quiz/lesson `aria-pressed` toggles without `radiogroup` roles (proper radio semantics need arrow-key support; the toggle-button pattern is valid as-is). Deferred for Kevin's call: trend delete/rename (new — never triaged before). 15 new assertions (821 green); negative control verified — all 12 new/changed guards fail on the unfixed code (control run completed fully after guarding one test expression per rule 17).

## [4.6.2] — 2026-11-23

### Screen headings no longer show a focus box on load

Two independent live-browser checks (2026-11-22 and this run) saw the same thing on the boot screen: a dark rectangular outline around the "Spot what's next." heading, spanning the full content width, present on load and after reload, gone only after a mouse click. The cause is the designed focus management — `showScreen` moves focus to the screen's `h1` on every navigation including boot (app.js:1079), so a returning user lands on Ideas with the heading focused — and the browser draws its default outline for that programmatic focus (on load there is no prior pointer interaction, so `:focus-visible` matches; after a mouse click it doesn't, which is why the box vanishes on revisit). Screen headings are focus targets for screen readers, not tab stops (`tabindex="-1"`), so no keyboard user needs the ring: `.screen h1:focus { outline: none; }` removes it while focus still lands on the heading exactly as before. 3 new assertions (790 green); negative control verified — the stylesheet pin fails on the unfixed code, and the two focus-landing assertions pass there by design (they pin the unchanged behavior).

## [4.6.1] — 2026-11-22

### Fixes-and-verification session: 10 full feature tests, live-region announcements, director-critique polish

Kevin asked for the recommended fixes from the v4.6.0 deep review, 10 full live tests of each feature, and a FANG-director critique of each — with the biggest fixes first and zero noticeable bugs. Two tester subagents drove all 10 feature areas through the real UI (jsdom click-through + throwaway edge probes, 140 + 144 checks): Profile quiz/bands, Ideas quick-add/filter, thesis autosave/seal, Trends funnel, Check-ins flow, Scorecard grading, Learn/Roth figures, import/export round-trips, sealed/delete/corrupt recovery, update-check/self-heal/mobile. **All 10 passed with zero product findings** — the app's core is sound; what the critiques surfaced was polish and one real accessibility gap.

- Shared live region (the biggest deferred item, from the v4.5.8 audit): a visually-hidden `#live-region` (`role="status"`, `aria-live="polite"`) now announces every confirmation that used to live only in button text — thesis seal, check-in save, lesson save, copy-prompt, add-as-idea, import success/failure, both exports, update-check results, and both delete-my-data steps. A repeated identical message still announces (non-breaking-space variation). The quiz result already had `role="status"` and needed nothing.
- Draft-saved indicator: the thesis autosave is no longer silent — "Draft saved ✓" appears when the 800 ms autosave fires and hides on the next keystroke (no new timer; the existing callback drives it).
- Quiz now names the cap rule up front ("One answer can cap your band at Cautious — that's deliberate"), so a user who lands in Cautious doesn't feel the quiz ignored their other five answers.
- Discover box nudges toward the company you already understand; the check-in hint now names the reason default ("It starts at 'Too early to tell' — change it if you know"); quick-add and trend forms name the 80-character cap instead of truncating pasted names silently; the two trend Find-companies inputs join the `:focus-visible` ring.
- 34 new assertions; 787 assertions green (709 smoke + 41 edge + 24 golden + 13 properties). Negative control (rule 14): 21 new behavior guards fail on the unfixed code (5 version-mismatch artifacts from the stash); both suites reported fully. Not shipped: sort control for the Ideas list and export preview (features, not fixes); mobile tab-order mismatch re-checked in static review — DOM order matches the visual strip order, no mismatch found, real-phone eyeball still pending. Standing Kevin decisions untouched (JSON backup trends exclusion, seal-with-invalid-price, check-in backdating).

## [4.6.0] — 2026-11-22

### Deep-review fixes + eval upgrades (fresh-eyes audit + 2026 AI-practices research)

Kevin asked for the same deep review the poker project got: re-evaluate the latest changes against what makes someone a better long-term investor, recheck the whole project as FANG directors and recruiters would, and fold in the latest AI-engineering practices. A fresh-eyes audit (31-assertion probe, IRS sources re-verified) found 2 High, 5 Medium, 4 Low findings; all but one are fixed here. The one exception stays with Kevin: sealing with an invalid spot price is still silent (warn / block / leave-silent, escalated 2026-11-07).

- The quiz can no longer contradict the user's own answers: any disqualifying 0-score answer — money needed within a year, panic-selling a drop, unstable income or high-interest debt, no experience, selling before three years — caps the band at Cautious, and the result says why in plain language. Age alone never caps. (A user with unstable income was landing Growth-leaning 80/20 and being told their situation featured "stable income.")
- The Scorecard's directional insight ("Trust the strong calls sooner") now needs 8+ answered check-ins with 3+ high-conviction and 3+ low-conviction verdicts; below that only the generic pattern line shows. (It fired at n=3 — a 1-vs-1 split presented as a pattern.)
- A check-in form no longer pre-selects "Still holds up": Save is blocked with an inline hint until an outcome is picked, so a no-touch Save can't fabricate a positive outcome in the scoreboard.
- The price-side average is now labeled "a simple average of the individual % moves, not a portfolio return." (+100% and −50% averaged +25% while the money was back where it started.)
- Import now names sealed records in its confirm ("this file contains N locked-in records, which will replace your current locked records") — the only path that could rewrite sealed history.
- `pctMove` returns null for non-positive spot prices; lesson-quiz attempts count only the transition from fewer than 3 answered to 3; the AMD case study now reads "Starting in the mid-2010s" (Zen launched 2017); "Your next ten-bagger starts here" is now "Your next good call starts here"; the quiz dip-buying option is now "Buy more of the index funds."
- Content correction: the temperament quote now reads "above the level of 125" — the app had 25, a documented misquote of the BusinessWeek interview (5 June 1999). Quotes 7 and 10 are now both verified against their attributions.
- Dedupe: one `captureReviewFormState` helper now serves all three form-capture sites (two inline copies plus the form's own re-open path), and one `wireCopyButton` helper wires both copy-prompt buttons. The claimed sealed-box duplication did not reproduce (`sealed-words` renders once) and was struck, not fixed.
- Eval upgrades from 2026 AI-practices research: a held-out golden suite (`tests/golden.js`, 24 assertions, audit-owned — the loop runs it but never edits it); seeded property tests (`tests/properties.js`, 13 assertions, 200 generated cases each over the pure functions); playbook rules 27–32 (golden ownership, state-bound evidence, drift control with a pause gate, reproduction-required findings, micro-specs for new features, dead-man's switch + idempotency). MIT LICENSE added; AI-WORKFLOW.md rewritten to describe the real gates (it claimed 114 assertions and human-approval-only pushes); ARCHITECTURE/ROADMAP/TESTING counts fixed; CI gains `timeout-minutes: 10`; `engines` aligned to Node >=24.
- 54 new assertions; 753 assertions green (675 smoke + 41 edge + 24 golden + 13 properties). Negative controls (rule 14): 26 guards fail on the unfixed code across all four suites, both suites reported fully — the first control run aborted on an unguarded test expression (rule 17's exact failure mode) and the test was restructured so the control completes. Not shipped: seal-with-invalid-price warning (Kevin's call); sealed-box dedupe (claim did not reproduce); GLOSSARY rename; live-region announcements (still needs its own round); mutation testing, spec tooling, and multi-agent swarms (researched, explicitly not adopted — rule 14 already covers mutation testing at zero cost).

## [4.5.9] — 2026-11-20

### Adversarial-audit fixes, round 7 — self-heal and quiz hostile data

The scheduled fresh-eyes audit (4 runs since the Nov 16 audit) probed the two surfaces the Nov 17 director review slated — self-heal under stale cache, quiz under hostile profile data — with 60/60 probe assertions. It found 1 Medium and 4 Lows; all 5 were re-verified with the loop's own probe run before fixing. The stale-cache auto-reload disposition changes: it is no longer purely "designed behavior" — two real gaps in it are fixed here.

- The thesis-draft autosave now clears its timer when it fires, so the auto self-heal is no longer silently disabled for the rest of the session after the most common editing action on the site (the stale timer handle kept the dirty check true until the next detail re-render or Save click).
- The update dirty check now sees unsaved work that has no focus: an open check-in form (`.review-form` present in the DOM) and typed-but-unsubmitted quick-add names (`#qa-name`, `#trend-name`) both skip the auto-reload instead of letting it wipe a note that lives only in the DOM.
- `scoreRisk` ignores non-integer and out-of-range answer indices — string answers like `'1'` no longer launder into the score through array-index coercion (a hostile profile scored 13/Balanced from strings while showing only 1 restored selection).
- A restored quiz result now shows the score recomputed from the same answers its band comes from, so a mixed-validity profile can no longer show a Capital-preservation band next to a Balanced "Score 13 / 18".
- 27 new assertions; 699 assertions green (658 smoke + 41 edge probes). Negative control (rule 14): 9 of the new behavior guards fail on the unfixed code (string-score, autosave-timer arming, all three dirty-check skips, both mixed-validity score pins, both string-band pins); both suites reported fully. Two companion pins pass on unfixed code by design — out-of-range indices were already skipped by the old falsy-option check, and the Q2 band was already answers-derived; only the displayed score contradicted it.
- Re-deferred: no reopen/undo for resolved ideas (Kevin's design call — deliberate two-step, nothing destroyed); no live-region announcements yet (needs a shared live region, a small feature for a later round); mobile DOM/visual tab-order mismatch (cosmetic, unchanged). JSON backup still exports ideas only — stays escalated to Kevin, not re-escalated.

## [4.5.8] — 2026-11-16

### Adversarial-audit fixes, round 6 + check-in price-preview guard

The scheduled fresh-eyes audit (4 runs since the Nov 12 audit) found 7 verified issues — 2 Medium, 5 Low — probing keyboard flows, check-in math edges, trend/idea lifecycle, hostile import round-trips, and mobile-width layout. All 7 were re-verified with the loop's own probes before fixing; 5 are fixed here, 2 re-deferred with reasons below. A probe-found preview bug joins them.

- Drafts and open forms survive switching ideas: a thesis draft typed in one idea was lost when another idea opened inside the 800ms autosave window, and an open check-in form was lost the same way. `renderIdeaDetail` now captures transient state for any previously displayed idea, and a shared `fillReviewForm` helper restores it on return.
- A typed check-in on the Check-ins tab survives re-clicking the tab: `renderReviews` captures an open form before wiping the list and restores it after the rebuild while the idea is still due. Save/Cancel still close for good (a skip flag, set only when the form lives on the reviews screen).
- Import feedback uses plain language: "1 locked thesis dropped" is now "1 locked-in record dropped".
- The 98/2 allocation bar no longer clips its label: slices under 8% render the percent as a caption under the bar ("2% in individual stocks"); 13%+ still label inside.
- Imports cap at 1,000 ideas (`MAX_IMPORT_IDEAS`), with the skipped count reported in the feedback.
- A resolved idea's "Check in on" date is now read-only (still visible): the date drives nothing once resolved.
- Check-in price preview ignores $0 and negative prices (it showed −100%/−105% for prices the save discards as no price); it now only previews for finite positive prices.
- 18 new assertions; 672 assertions green (656 smoke + 16 edge probes). Negative control (rule 14): all 13 new behavior guards fail on the unfixed code; both suites reported fully.
- Re-deferred: no reopen/undo for resolved ideas (Kevin's design call — resolve is a deliberate two-step action and nothing is destroyed); no live-region announcements yet (button-text feedback needs a shared live region, not a one-line attribute — a small feature for a later round).

## [4.5.7] — 2026-11-15

### saveStore bare-call guard

Found by this run's edge probe, not by an audit: `saveStore()` called with no argument wrote the literal string `"undefined"` into localStorage (`JSON.stringify(undefined)`), and the next `loadStore()` threw parsing it — the catch stashed the useless `"undefined"` string as the corrupt-backup and booted blank, so the user's ideas were silently gone. No shipped code path calls `saveStore()` bare (all four call sites pass the store), so this was a latent footgun, not a live bug — but it is the worst failure class for this app (silent data loss on next load), so it gets the guard now.

- `saveStore` refuses a missing or non-object argument (`return false`) instead of writing; the store is left untouched.
- 2 new assertions; 652 assertions green (636 smoke + 16 edge probes). Negative control (rule 14): both new assertions fail on the unfixed code (bare call writes `"undefined"`); both suites reported fully.

## [4.5.6] — 2026-11-12

### Adversarial-audit fixes, round 5

The scheduled fresh-eyes audit (4th run since the 2026-11-07 audit) found 25 verified issues — 1 High, 13 Medium, 11 Low — probing new surfaces this round: keyboard/ARIA flows, the update-check path, and hostile import/export round-trips. 20 are fixed here; 5 are triaged below.

- Reviews-screen Cancel no longer drops focus to `<body>`: it now returns focus to the Check-ins heading, mirroring the Save path in the same form.
- The update check no longer reports "Up to date ✓" for garbage: a fetched version string must match `^\d+\.\d+\.\d+$` first, and anything else is "Check failed" on a manual check.
- The auto-reload skips itself while the page holds unsaved work — a pending thesis-draft autosave, an unsubmitted quiz edit, a discover/trend-lesson draft, unsubmitted lesson-quiz picks, or a focused input — and still flags the update in the footer for a manual reload.
- Markdown export and the AI prompts are now newline-safe: every user string is flattened to one line before it is interpolated, so an imported name can no longer inject a `##` heading or a bullet into the `.md` file, or a line into the prompt pasted into an AI chat. The JSON export still carries the original text verbatim.
- Import now reports what it drops or changes: a hostile batch returns per-category skipped counts (check-ins, locked theses, dates, lists, prices), shown in the import confirmation line. Importing an empty list is refused instead of silently wiping the ideas, and files over 1 MB are refused before parsing.
- Conviction buttons are real radios now: roving tabindex (one tab stop) plus Arrow-key selection, matching the `role=radiogroup` they already claimed.
- Opening a check-in form moves focus into it, on the detail page and on the Check-ins tab; chip groups now carry `role=group` with the question as their label.
- A resolved idea no longer offers "Check in now": the button is hidden (the check-in date stays visible). The underlying rule — a check-in on a resolved idea is recorded but never reschedules — is unchanged and still pinned by its existing test.
- Import/load lengths are capped: idea names 80 chars, tickers 60, trend name 80 / why and lesson 1000, all sliced on code-point boundaries so an emoji is never split into a lone surrogate.
- Scorecard math can no longer print `Infinity%`: a shared `pctMove` helper returns null for non-finite moves, and the average, history lines, and price preview all skip nulls.
- Duplicate trend ids are re-rolled on load, exactly like idea ids — two trends sharing an id no longer both flip to "missed" from one click.
- Quiz submit moves focus: an incomplete submit focuses the first unanswered question; a completed submit focuses the result heading.
- The active tab exposes `aria-current="page"` and the theme toggle exposes `aria-pressed`.
- An out-of-window check-in date now shows an inline error instead of reverting silently, and focus stays on the date field.
- Enter saves from the check-in price field and adds from the discover-box company field.
- Long unbroken tokens wrap (`overflow-wrap: break-word` on `body`), and the `:focus-visible` ring now covers the idea filter, prompt textareas, and plain links.
- 45 new assertions; 650 assertions green (634 smoke + 16 edge probes). Negative control (rule 14): with the app.js/styles.css fixes stashed, the suite fails in 40 places in smoke (including 5 version-mismatch artifacts from the stash) plus the edge-probe dirty-guard check — every new guard failed pre-fix, and both suites reported fully. The first control run aborted early on two unguarded test expressions (`hostileRes.skipped`, `L.pctMove`); both tests were null-guarded and the control re-run completed.
- Deferred triage (rule 15): the auto-reload stale-cache item is re-deferred — a reload navigates to a fresh `?v=` URL, so the HTML fetch is uncached and references the new versioned script, and the footer manual reload remains; the sessionStorage-loop item was NOT reproduced (the `setItem` throw already prevents the navigation in the same `try` block — the auditor's repro was a probe artifact, verified by a standalone probe); JSON backup omitting trends stays escalated to Kevin (the trends-excluded-from-JSON-backup item, not re-escalated); the lesson/profile quiz-option radio conversion is re-deferred (needs a shared roving-radio helper; the conviction group is the priority fix this round); the mobile DOM/visual tab-order mismatch is re-deferred as cosmetic.

## [4.5.5] — 2026-11-09

### Unguarded scrollIntoView calls + the test carve-out that hid them

Today's edge probes caught a real robustness gap the suite was masking: clicking "Check in now" throws an uncaught `TypeError: wrap.scrollIntoView is not a function` in any environment where `Element.scrollIntoView` is absent (jsdom, older browsers, some embedded webviews). In a modern browser the call exists, so no user ever saw it — but five other call sites in the same file already guard with `if (x.scrollIntoView)`, and these did not. Worse, the suite's final error assertion filtered out every error containing `scrollIntoView`, in both `tests/smoke.js` and `tests/edge-probe.js`, so the throw was invisible to the gate that exists to catch it.

- All five unguarded `scrollIntoView` calls now use the same guard the rest of the file uses: two in the "Check in now" handler (the existing-form branch and the new-form scroll) and three in `showQuizResult` (the missing-answer question scroll, its fallback result scroll, and the submitted-result scroll).
- Both `scrollIntoView` carve-outs removed from the suite's error filters, so any future throw fails the gate instead of being filtered out.
- 1 new assertion: clicking "Check in now" twice adds no `scrollIntoView` error. 605 assertions green.
- Negative control (rule 14): with only the app.js fix stashed, the suite fails in three places — the new assertion, the final error filter (21 real errors: 18 `wrap.scrollIntoView`, 3 `res.scrollIntoView`), and the edge-probe second boot. The control run is what found the third unguarded site (`showQuizResult`), which the first grep had missed.
- `window.scrollTo(0, 0)` (app.js:1040) checked and left alone: jsdom defines it (it only logs "Not implemented") and every browser defines it, so it cannot throw the way the missing method could.

## [4.5.4] — 2026-11-07

### Adversarial-audit fixes, round 4
The scheduled fresh-eyes audit (4th run since the 2026-11-03 audit) found 10 verified issues, no High severity — the same bug classes as the last rounds, one layer down: load hardening, draft preservation, and re-render survival. All 10 are fixed here:
- A bare-array store — exactly the shape Export JSON produces — now loads as ideas instead of wiping to blank: the load path treats an array as an ideas list (normalized, deduped, saved), and an unknown future schema with an ideas array stays preserved with no spurious corrupt backup. Any other unparseable shape still stashes a corrupt backup before being replaced, closing the one fallthrough that destroyed data without a recovery copy.
- An unsubmitted quiz edit no longer vanishes when you navigate away and back: in-session answer changes are kept as a draft until submitted, for saved profiles and legacy no-answers profiles alike. Submitting, retaking, or deleting data clears the draft.
- A stored quiz profile can no longer contradict itself on screen: an unknown band label is never rendered verbatim (the band is derived from the answers, then the total, then the label, then the stored allocation); full-length answers with no usable entry are dropped on load instead of counting as "filled in"; and a profile with a known band but no total/max no longer prints a blank "Score /".
- An orphaned thesis-draft autosave timer can no longer clobber newer text: the timer is now one module-level handle, cancelled whenever the detail re-renders (the re-render already captures the current draft), so a timer left over from a previous render never writes stale words over a newer capture.
- Re-clicking "Check in now" on the detail page keeps the open form (and focuses it) instead of rebuilding it empty, and re-clicking "Check in" on a due Check-ins card rebuilds the form with the typed note, chips, price, and interval carried over.
- Trend-row drafts survive re-renders: a company name typed in a trend's "Find companies" box and a lesson typed on a missed trend are both kept across Ideas re-renders, and cleared on a successful add or save.
- Completing a lesson quiz 3/3 no longer collapses every other open lesson: open lessons are remembered across the re-render that draws the completion checkmark.
- Importing under an active idea filter clears the filter first, so the imported list shows instead of "No ideas match".
- Duplicate 'spotted' price-log entries are deduped to the first on load/import, so the export can no longer show a second spotted price the UI never displays.
- 21 new assertions; 604 assertions green. Every new regression test was verified to fail on the unfixed code (17 failures in the control run; 4 pass on old code as designed — they pin already-correct behavior the fix must not break). The control run also caught two vacuous guards before shipping: the L1 assert matched only a single-space "Score /" while the real output has a double space, and the first L2 probe could not distinguish stale from fresh text — both were rewritten to fail pre-fix first.
- Deferred triage: the 2026-11-03 seal-with-invalid-spot-price item is now escalated to Kevin (the warn / block / leave-silent call is his); the retroactive-%-move item is re-deferred as likely working as intended (the math is correct — the price when spotted really was the spot price); markdown-export escaping stays re-deferred (export-only, never re-imported). Check-ins can't be backdated and trends-excluded-from-JSON-backup stay escalated to Kevin, not re-escalated.

## [4.5.3] — 2026-11-05

### Font-safe disclosure markers (live-browser finding)

The daily live-browser verification found a boxed "?" (tofu) glyph on all 13 Learn lesson rows in that browser: the disclosure chevron was a `▸` character in a CSS `content:` value, and the font in that environment has no such glyph. The same class of glyph (`›`) marked the Profile explainer rows.

- Both disclosure markers are now drawn with CSS border triangles instead of font glyphs, so they render identically in any font environment: lesson rows point right when closed and rotate down when open; explainer rows point down when closed and up when open (their previous directions, preserved).
- 1 new assertion pins it: every CSS `content:` value must be plain ASCII. Verified to fail on the unfixed CSS (3 non-ASCII values: ▸ ▾ ›). 583 assertions green.

## [4.5.2] — 2026-11-03

### Adversarial-audit fixes, round 3
The scheduled fresh-eyes audit (4th run since the 2026-10-30 audit) found 10 verified issues, no High severity — the same bug classes as the last round, one layer down: partial restores, focus, and dedupe. The Mediums and the actionable Lows are fixed here:
- An open detail check-in form now survives detail re-renders whole: reason and outcome chips, price, and check-in interval are carried across conviction, date, and thesis-seal re-renders along with the note — previously only the note survived, and an empty form vanished outright. Saving or cancelling still discards it, never resurrects it.
- A numeric idea id from a hand-edited backup no longer makes typed thesis drafts vanish: normalization coerces numeric ids to strings, so the detail page's string id comparison matches again.
- Duplicate idea ids are now deduped on load, not just on import: a second idea sharing an id gets a fresh one, so edit/delete can no longer hit both rows.
- Trend-row actions keep keyboard focus after re-render: "Missed it" lands on "Watching again", "Watching again" lands on "Missed it", and "Add as idea" lands on the new "Open idea" button.
- Delete-my-data no longer leaves a stale filter message: the filter is cleared before the ideas list re-renders, so the wiped app shows the first-idea empty state instead of "No ideas match".
- A garbage quiz profile (e.g. a stray string) is dropped on load instead of booting to Ideas with a broken result, and a short answers array no longer claims "answers filled in" — it honestly reports answers were not kept. The answers-derived band fallback is preserved: a profile with an unknown label but a full answers array still falls back to the band its answers imply.
- 22 new assertions; 582 assertions green. Every new regression test was verified to fail on the unfixed code (15 failures in the control run).
- Deferred, not fixed: sealing with an invalid spot price stays silent (seal UX needs its own design call); pre-spot-price check-ins gaining a retroactive % move is a journal-math semantics question; markdown export of crafted field values stays unescaped (export-only, import-path only).

## [4.5.1] — 2026-10-30

### Adversarial-audit fixes, round 2
The scheduled fresh-eyes audit (4th run since the 2026-10-27 audit) found 17 verified issues, no High severity — the suite's blind spot has moved from load hardening to import honesty, focus management, and draft preservation. All confirmed findings are fixed here:
- An import that fails to save no longer reports "Imported ✓": the button now says "Import failed — not saved" while the save-failure banner shows and the stored ideas stay untouched.
- Importing a backup with duplicate idea ids no longer makes edit/delete hit both rows: duplicate ids are re-issued on import.
- The load fallthrough paths now stash a corrupt backup like the schema-3 path does: malformed schema-2 stores, unknown-schema stores whose trends migration would drop, and schema-3 stores with malformed trends all leave a recovery copy; orphaned chased trends also reset to Watching on load (schema-3 and v2 migration alike).
- Focus is no longer dropped to the body on routine re-renders: conviction clicks refocus the same rating, quiz retake focuses the first option, saving a Check-ins-tab check-in focuses the Check-ins heading, and completing a lesson quiz focuses that lesson.
- The glossary filter is reapplied after every glossary re-render, so the list and its count line can no longer contradict the search box; delete-my-data also clears the glossary search and removes any stale corrupt-data banner.
- An open detail check-in form survives detail re-renders: a typed note is carried across conviction, date, and thesis-seal re-renders, and the form reopens with the note; saving or cancelling the check-in still discards it, never resurrects it. Thesis drafts are also captured when a detail re-renders, so an orphaned autosave timer can no longer resurrect stale words on reopen.
- Checking in on an already-resolved idea still records the check-in but no longer reschedules a date that can never surface.
- Impossible calendar dates (e.g. Feb 30) no longer survive anywhere: review-by, check-in history, price-log, sealed, and trend dates are all plausibility-checked, and the review-by helper itself was the regex-only hole behind one of them.
- Empty-belief sealed records are dropped in normalization, so the detail view and the export can no longer disagree about them; markdown export tolerates string/number note and assumption elements instead of printing `undefined`.
- Declining a manual update now arms the one-shot session guard, so the auto check 2.5 seconds later cannot reload a version the user just declined; the manual reload button still works.
- A stored quiz profile with an unknown band label and no usable numbers now falls back to the band its stored answers (or total) imply instead of rendering an empty allocation bar; stored float quiz answers count as unanswered instead of laundering into a band.
- The dead "Saved ✓" lookup after thesis save is removed (the sealed view never contained that button).
- 49 new assertions; 560 assertions green. Every new regression test was verified to fail on the unfixed code before shipping, including a second control run after a null-deref in the test itself aborted the first one.

## [4.5.0] — 2026-10-27

### Adversarial-audit fixes: import and load hardening
The scheduled fresh-eyes audit (4th run since the 2026-10-25 audit) found the suite's blind spot is now import/load hardening, not UI flows — a hand-crafted or old-schema backup could crash rendering, blank the app, silently wipe the store, or break export. All confirmed findings are fixed here:
- A schema-3 store with a non-array `ideas` field no longer falls through to migration and silently wipes the store: it now loads blank, stashes the original bytes as a corrupt backup, and never overwrites them.
- A fractional conviction (e.g. 4.5 from a hand-edited backup) no longer crashes the Scorecard: normalization rounds convictions to whole levels, and the Scorecard itself guards non-integer levels so it can never throw.
- A non-string price-log note no longer throws on load: normalization coerces notes to strings, matching the review-history note handling.
- Sealing an idea with a spot price now appends to the price log instead of replacing it, so check-in prices recorded before sealing survive.
- A nameless imported idea now defaults to "Untitled idea" instead of crashing the ideas sort.
- Markdown export tolerates non-array `notes`/`assumptions` instead of throwing, and normalization coerces both to arrays.
- Quiz-result band numbers are escaped in every interpolated spot (aria label, bar labels, bar widths), and delete-my-data now also clears a leftover corrupt backup and its dismissal flag so no stale "couldn't be read" banner follows a wipe.
- 14 new assertions; 511 assertions green. Every new regression test was verified to fail on the unfixed code before its fix landed.

## [4.4.9] — 2026-10-25

### Recruiter path: footer links to the repo; README screenshots land
A cold visitor landing on the demo had no path to the code — the footer now links to the GitHub repo, pinned by a test so it can't silently disappear. The README carries real screenshots (mobile Ideas on a fresh profile, desktop Scorecard with sample data entered through the real UI, both disclosed in the caption), a loop-visibility line at the top, and no stale "screenshots next" roadmap item. The screenshot generator (`scripts/screenshots.js`) is committed so the shots regenerate with the UI.
- 1 new assertion; 497 assertions green.

### Adversarial-audit fixes: sealed record wins, spot price kept, corrupt data preserved
The scheduled fresh-eyes audit (4th run since the 2026-10-23 audit) found eleven issues; all eleven are fixed here. A spot price typed at seal time is no longer dropped when a check-in price already exists; the check-ins card, the markdown export, and the spotted-date line all read the sealed record and the actual spotted entry instead of the draft or the first log entry; importing a backup returns orphaned chased trends to Watching; delete-my-data now re-renders Learn and Scorecard and clears the idea filter; a corrupt store no longer boots blank and then lets the next save destroy the original — the unreadable blob is stashed as a backup and a notice explains it; storage failures now surface a banner instead of a false "Saved ✓"; the review-date fallback honors 1- and 12-month intervals; idea normalization now coerces types, whitelists status, and rejects impossible calendar dates; the pending draft timer is cancelled at seal so no stray key lands in a sealed idea; quiz-result numbers are escaped; and quiz, band, essay, and account copy drops the last "conviction"/"thesis" wording for plain language. Docs no longer claim a removed `weightedScore` export.
- 30 new assertions; 496 assertions green.

## [4.4.7] — 2026-10-24

### Debloat: dead thesis key removed
The v4.4.5 audit's deferred list named a write-only `thesis.reasons` key: `trendToIdea` wrote it, nothing ever read it (the detail view, sealed record, prompts, and exports all use belief + falsify only). Removed the write; a new assertion pins the trend-seeded thesis to exactly the `belief` + `falsify` keys so a dead key can't creep back. Stored backups carrying the old key are unaffected — nothing reads it.
- 0 net new assertions; 466 assertions green.

## [4.4.6] — 2026-10-23

### Plain language, enforced
Kevin's call: the second-opinion prompt now speaks plainly — `MY THESIS:` → `What I think:`, and every label decapped (`IDEA:` → `Idea:`, etc.). A new assertion fails the build if any shouty `ALL-CAPS:` label returns. README "Run it locally" now documents every test entry point so anyone can verify the project, not just the owner.
- 1 new assertion; 466 assertions green.

## [4.4.5] — 2026-10-23

### Adversarial-audit fixes: import confirm, Scorecard spot-price math, check-in sanitization
The loop's scheduled fresh-eyes audit (4th run since the last one) found three real issues the suite had missed:
- **Import JSON now asks before replacing.** Picking a backup file used to wipe and replace the entire ideas list instantly — one wrong file meant irreversible loss. It now shows a confirmation naming both counts ("Replace your 3 ideas with the 1 from this file? This cannot be undone.") before replacing; canceling keeps every existing idea.
- **Scorecard math for price-less ideas.** `spotPriceOf` returned the first price-log entry regardless of its note, so an idea sealed *without* a spot price got its first check-in price mislabeled "$X when spotted →" and contributed a phantom 0% move into the Scorecard average. The spot price now resolves to the entry actually noted 'spotted'; without one, no move math renders and the average skips the idea.
- **Malformed check-in entries sanitized on import.** `normalizeIdea` now validates `reviewHistory` entries the way it already did for `priceLog`: entries with invalid dates are dropped, outcomes/reason matches coerced to their allow-lists, non-numeric prices nulled. A bad backup could previously crash the Scorecard sort (`undefined.localeCompare`) or render "NaN% on average".
- Also codified: the real-browser pass is now `tests/browser-pass.js` (`npm run browser-pass`), self-contained CDP harness — 12 checks + zero-console-error assertion against the deployed bundle.
- 10 new assertions; 465 assertions green (smoke 456 + edge probes 9). Live-verified on the deployed URL: browser-pass 12/12, 0 console errors.

## [4.4.4] — 2026-10-21

### Self-heal, behaviorally tested
The version self-heal (the loop-guarded auto-reload that rescues stale cached builds) was only pinned by a source-grep test. It now has a click-through behavioral test: stub fetch to serve a newer version, run the auto check, assert the one-shot session guard arms — then run it again and assert it does not re-arm. Negative control verified (all three self-heal assertions fail with the guard key broken). `checkForUpdates` is now exposed on LongTermLens as the test seam.
- 2 new assertions; 455 assertions green.

## [4.4.3] — 2026-10-20

### Debloat: dead CSS token removed, custom-property scan test-enforced
The daily debloat scan found `--red-soft` (light + dark definitions) defined but never used — leftover from v4.4.2's CSS-validity pass. Removed both definitions; `--red` itself is live (danger buttons, form errors, flags) and stays.
- **New regression test:** the smoke suite now statically checks styles.css — every `var(--x)` used must be defined, and every `--x` defined must be used. Verified the new assertion FAILS on the pre-fix stylesheet (`dead: red-soft`) and passes with the fix. This turns the manual debloat scan's custom-property check into an enforced rule.
- 2 new assertions; 453 assertions green. The v4.4.3 diff is CSS-only (dead token removal) plus the test itself; the deployed v4.4.2 passed the full five-tab live pass (idea loop, seal read-only, check-in, trends, filter, Learn — all clean; edge probes: triple-click dedupe, mid-flow reload, Check-ins badge behavior). Live version check on v4.4.3 after push.

## [4.4.2] — 2026-10-19

### Adversarial-audit fixes: a real data-integrity bug, CSS validity, docs honesty
The loop's scheduled fresh-eyes audit (static review, no live browser) earned its keep — it found one genuine bug the suite and two deep-test rounds had missed:
- **Cross-idea draft contamination (critical).** Saving a check-in from the Check-ins tab called `captureThesisDraft` against the *checked-in* idea while reading `#idea-detail`'s DOM — which still showed whichever idea was last opened. Typing a thesis draft on idea A, then checking in on idea B from the tab, silently overwrote B's thesis with A's draft (for a sealed B, the sealed record survived but the thesis shown in the Check-ins list was corrupted). Fixed: the detail renderer stamps the shown idea's id on the DOM, and draft capture bails unless the ids match. Ships with a click-through regression test (the test fails on the old code).
- **Undefined CSS variables.** `--ink` / `--ink-2` were used in three rules but never defined; replaced with `--text` (pixel-identical to the inherited rendering, now valid).
- **Docs honesty.** Assertion counts are now defined as runtime executions and corrected everywhere (451: smoke 442 + edge 9); the "44px targets" claim was softened to "generous touch targets" (only `.chip` enforces 44px).
- **Small hardening:** write-only `activeReviewId` removed; dead `q1.innerHTML = ''` removed; v2→v3 migration now carries `trends`; Enter in the trend "why" textarea types a newline instead of submitting; imported ideas with malformed `sealed` records are dropped instead of rendering "Locked in on undefined"; screen navigation moves keyboard focus to the screen heading and all interactive selectors have `:focus-visible` styles.
- 15 new assertions; 451 assertions green. Live-verified on the deployed URL (five-tab pass, seal/read-only, check-in, trends, filter, Learn links — all clean).

## [4.4.1] — 2026-10-18

### Usability round: post-quiz momentum
Round-2 deep testing (5-stock loop, Scorecard math hand-verified exact at 75%, 134/134 jsdom checks, interactive browser pass — zero functional bugs) found one first-run friction: the quiz result dead-ended at "Retake the quiz" with nothing pointing new users onward. The result panel now opens with a primary **"Start spotting ideas →"** button that lands on the Ideas tab.
- 2 new assertions; 436 assertions green.

## [4.4.0] — 2026-10-18

### Wisdom: Buffett, Munger & Graham, woven into the product
The app's founding insight is that judgment is a skill — so v4.4.0 puts the masters of judgment inside the product:
- **Daily wisdom** — a verified Buffett/Munger/Graham quote opens the Ideas page every day (deterministic rotation, 10 quotes). Every quote was verified against primary sources (Berkshire Hathaway letters, documented interviews); three popular misattributions were rejected and left out.
- **Timeless principles** — a new Learn track with five plain-English essays: circle of competence, margin of safety, Mr. Market, temperament beats intellect, and time the compounder. Each ends with a "Try it" that ties the principle to something the app asks you to do.
- **Wisdom archive** — all ten quotes with their sources live in Learn, with a note on why verification matters.
- **Why this exists, in the app** — the origin story (Bitcoin at ~$5k, the early-AI miss, "judgment is a skill, and skills improve with a scoreboard") now lives in the Profile explainer, where new visitors land.
- Scorecard's empty state carries a quiet reminder of why the record matters.
- 16 new assertions; 434 assertions green.

## [4.3.7] — 2026-10-18

### Deep-testing follow-ups: draft autosave + fetch-hardened update check
A two-layer deep test (jsdom harness: 10 stocks through the full loop with hand-verified Scorecard math — 63% overall, per-level rates and +27% average move all exact, 259/259 checks green; plus a real-browser pass: visual seal rendering, keyboard-only quiz + quick-add, downloads, due badge, Accounts figures) found no functional bugs. Two improvements shipped from its notes:
- **Thesis drafts now autosave as you type** (debounced 800ms into the store, no re-render, no focus loss). Previously a reload with zero intervening clicks lost the draft; any conviction tap/date change/check-in already persisted it, and now typing alone does too.
- **Update check no longer assumes `fetch` exists** — it bails out (manual clicks show "Check failed") instead of throwing in exotic environments. This also makes the test suite hermetic: the boot timer's network call can no longer surface as a jsdom script error.
- Triaged and deliberately not changed: conviction stays editable after sealing by design (the caption says the number is what future check-ins look back at; check-ins snapshot it per check-in, so history can't be rewritten); browser-back navigation is recorded in ROADMAP.md as needing its own careful release.
- 1 new assertion; 418 assertions green.

## [4.3.6] — 2026-10-18

### Independent-audit fixes (fresh-eyes review scored 7/10, leans interview)
An independent cold audit (adversarial QA + FANG hiring-manager review, no prior context) found one major gap and four minor bugs. All fixed, all test-pinned:
- **Import your JSON backup** (the major): export was write-only — no UI or function could restore a backup, which undercut the local-first story ("what happens when I get a new phone?" had no answer). "Your data" now has Import JSON: validates the file, normalizes/migrates every idea through the same path as the loader, and replaces the idea list with feedback. Pure `importIdeasFromJSON` exposed for tests; export → import round-trips.
- **Double "Check in now" stacked two forms** on the idea page (the Reviews-tab path deduped, the detail path didn't). The detail handler now removes any existing form before appending.
- **Deleting an idea orphaned its trend** in "Became ideas" with a permanently disabled button. `deleteIdea` now returns linked trends to Watching so they can be chased again.
- **Saving an empty thesis was a silent no-op** (worse: the button still flashed "Saved ✓"). Empty saves now show inline guidance and focus the field; nothing seals.
- **Tampered stores could yield id-less ideas**; `normalizeIdea` now assigns a missing id (new shared `newId` helper, also used by `makeIdea`/`makeTrend`).
- Removed dead `thesesLabel` (exported, never called) — a re-sweep confirmed every other low-count function is genuinely referenced (event listeners, `.map()` callbacks, tests).
- Fixed leftover first-person copy in the analyze tip ("paste it here in chat with me…").
- 15 new assertions; 417 assertions green. Deliberately not changed: the single-IIFE structure stays (native modules would break the open-it-and-it-runs property), and README screenshots still need the owner's phone.

## [4.3.5] — 2026-10-18

### Comment-free source, stronger README, ADR answers "why not TypeScript" (owner-directed polish)
- Shipped source is now zero-comment by rule, not by habit: removed the last code comments in `app.js`/`styles.css` (the why lives in `docs/adr/`, `CHANGELOG.md`, and commit messages), recorded the rule in `AGENTS.md`, and added a test that strips string literals and fails the build if any `//` or `/* */` comment appears in shipped source. 2 new assertions; 402 assertions green.
- README rewritten around a proper "Why this exists" section (the Bitcoin-at-$5k and early-AI misses, and why the miss was trust in one's own judgment rather than information), with the engineering notes now pointing at the ADRs and naming the test-enforced owner rules.
- `docs/adr/0002` now answers the question a hiring manager would ask: why not TypeScript — accepted costs named, revisit condition stated (test suite currently doing the type system's job).

## [4.3.4] — 2026-10-18

### "Check in on" date hardening (live-regression follow-up)
- The live regression check typed a date into the idea page's "Check in on" picker and the store accepted `0001-02-18` — `setReviewAt` only checked the `YYYY-MM-DD` shape, so any four-digit year sailed through. It now rejects implausible dates: years outside 2000–2100, impossible months/days, and non-round-tripping calendar dates (Feb 30, non-leap Feb 29), returning `null` so the picker reverts. DOM-free `isPlausibleLocalDate` helper exposed for tests. 9 new assertions; 400 assertions green.

## [4.3.3] — 2026-10-17

### Scorecard empty-state copy fix (live-regression follow-up)
- When check-ins existed but none had a verdict yet (all "too early to tell"), the Scorecard's verdict card read "No check-ins yet." — wrong, and confusing next to the check-in count. It now reads "No verdicts yet …" when verdict-less check-ins exist, keeping the original "No check-ins yet." copy for the true zero state. 3 new assertions; 391 assertions green.
- Test harness: `tests/edge-probe.js` (rapid-click idempotency, oversized/emoji names, legacy-store migration, export contents) is now part of `npm test` and CI instead of a kept-aside script; its jsdom import no longer points at another project's node_modules.

## [4.3.2] — 2026-10-14

### Debloat + docs brought current with the v4.x reality
- Removed dead CSS (`.review-controls` — two rules with no call sites anywhere; verified by sweep, not by eye).
- `docs/ARCHITECTURE.md` corrected: the screen table listed `trends` and `accounts` as separate tabs (gone since v4.0.0), and the sealed-thesis note described a working-copy edit path (gone since v4.1.0). Now documents the five tabs, read-only-after-sealing, local-date stamps, and the real 377-assertion count. `docs/TESTING.md` updated the same (377 count, check-in flow wording, jsdom as a declared local devDependency).
- `docs/ROADMAP.md`: category-level allocation guidance moved from Next to Deferred per the owner's explicit deprioritization; a compact v3.1 → v4.3.1 shipped entry now points to the changelog instead of stopping at v3.0.
- README Roadmap section now says what the app will *not* add — cloud sync (local-first is the point), live prices, stock recommendations — as deliberate trade-offs, not gaps.

## [4.3.1] — 2026-10-13

### "Delete my data" also clears the quiz (live-regression follow-up)
- Deleting all data cleared the stored profile but left the in-memory quiz answers pressed and the old "Saved … Score 18/18" result panel on screen. The wipe now resets the quiz answers, hides the result, and re-renders the quiz, so the Profile tab is genuinely fresh after a delete. 2 new assertions; 377 assertions green.

## [4.3.0] — 2026-10-13

### Thesis draft survives re-renders (live-regression fix, owner-visible)
- The live regression check caught that tapping "How sure are you?" rebuilt the idea page and silently discarded anything typed into the not-yet-saved thesis form — a Save after that sealed nothing, and the typed "What would prove me wrong" text was gone for good. Conviction taps, review-by date changes, and check-in save/cancel on the idea page now capture the thesis draft (words, prove-me-wrong, spotted-price) into the store before any re-render; the form reopens with the draft intact.
- Profile hero now carries the educational-use disclaimer banner (it is the first screen new visitors see; previously only the Ideas hero had it).
- The Check-ins due-count badge's screen-reader label now says "N check-in(s) ready" instead of the work-sounding "review(s) due".
- 8 new assertions pin the fix: draft survives a conviction tap (words + price), seals cleanly on Save, profile hero carries the disclaimer, badge label uses plain language. 375 assertions green.

## [4.2.0] — 2026-10-12

### Profile explains itself (owner-directed)
- The Profile tab — the first thing a new visitor sees — was the least explained page in the app. Its three-line disclaimer subtitle is now one line: "Six questions, one honest answer: how much of your money belongs in index funds — and how much in your own picks?"
- Three dropdowns under it, the first open: **How this works** (6 questions → score 0–18 → one of four bands → index core + conviction slice, with a link onward to Learn's accounts section), **The four bands** (each band's split and a one-line gloss), **What this isn't** (not advice, nothing buys/sells/moves, retake when life changes).
- Result-panel copy tightened to match (saved-date lines and the risk reminder are half their former length). A test pins the explainer's band figures to the live BANDS data so the two can never drift apart.

## [4.1.0] — 2026-10-11

### Dual-persona audit fixes (professional investor + FANG hiring manager)
- **Sealing is now real in the UI.** The audit caught that a sealed thesis stayed editable and the second-opinion prompt read the editable copy — three surfaces claimed "locked" while the page allowed edits. Now: once saved, "What you think" is a read-only locked view (your exact words + the date), and the prompt is built from the sealed record. Check-ins remain the place where thinking updates.
- **Dates are local, not UTC.** todayISO() used toISOString(), so anything stamped after ~8pm Eastern landed on tomorrow — fatal for a timestamped journal. It now builds the local date; every stamp (opened, sealed, check-ins, quiz, exports) heals through the one function.
- **Scorecard denominators labeled.** Headline rates now say "of your check-ins with a verdict" and name the too-early check-ins they exclude — on the Ideas strip and the Scorecard.
- **Price context.** Check-in form previews the move live as you type a price ("+25% vs $84 when you spotted it"); the Scorecard gains "The price side of your record" — the average move across priced check-ins, labeled as journal math, not a benchmark.
- **Scale + findability.** Ideas tab gets a name/ticker filter; Learn gets an "On this page" jump row so the Accounts/Roth section is no longer buried.
- Audit verdicts: hiring manager — INTERVIEW; investor — all 2026 figures verified against the brief, both AI prompts called paste-worthy. 354 assertions.

## [4.0.0] — 2026-10-11

### Five tabs: the structure now matches the funnel (owner-directed)
- **Trends merged into Ideas.** They were two halves of one funnel on separate pages — a trend is an idea before it has a company. The Ideas tab now runs: quick-add → Trends & misses (spot/find companies/became ideas/missed waves) → all ideas → your data. Idea pages keep their "from trend:" link, which now jumps to the trends section of the same tab.
- **Accounts merged into Learn.** Lessons and account/tax reference are both "understand it" content; the Roth window section from 3.8.0 sits at the end of Learn under "Accounts & the Roth IRA".
- **Profile first.** Tab order is Profile · Ideas · Check-ins · Scorecard · Learn, and a first-time visitor (no saved profile) lands on Profile — the profile frames everything else. Returning users open on Ideas.
- 332 assertions, updated for the new structure (landing rule, merged sections, tab integrity).

## [3.8.0] — 2026-10-11

### Accounts: the Roth income window, with the real 2026 IRS numbers
- New section **"The Roth income window — and how to get under it"** on the Accounts tab, verified against IRS Notice 2025-67 (IR-2025-111): contribution $7,500/$8,600; single phase-out $153,000–$168,000 MAGI; joint $242,000–$252,000; the ramp (not a cliff) explained.
- **How to qualify:** pre-tax 401(k) contributions (up to $24,500) lower MAGI dollar-for-dollar — with a worked example ($172k salary → ~$147.5k counting → full Roth unlocked); HSA via payroll ($4,400/$8,750, Rev. Proc. 2025-19); pre-tax premiums/FSA. What does NOT work: Roth 401(k), itemized deductions, and the deductible traditional IRA (added back by design).
- **Backdoor Roth** explained with its two real cautions (pro-rata rule, Form 8606), plus the timing asymmetry (401(k) moves through that year's paychecks; IRA contributions run to April 15, 2027). Verify-at-irs.gov labels throughout; 331 assertions.

## [3.7.0] — 2026-10-11

### Navigation rebuilt (owner-reported on iPhone) + stale-cache self-heal
- **The "More" dropdown is gone.** On the owner's phone it surfaced as an empty page: a mixed stale-cache state (new HTML, older cached script) left the menu unwired, and the Profile page appeared only after an update-check forced a reload. Navigation is now seven dedicated, always-visible tabs — Ideas, Check-ins (with the due badge), Scorecard, Trends, Profile, Learn, Accounts. On phones the tabs form their own scrollable row under the brand, always on screen; Profile is one tap, never buried. No menu state, no dropdown, nothing to break.
- **Self-healing updates:** the silent boot-time version check now reloads the app once (session-guarded against loops) when it finds a newer version, instead of waiting for a manual check — a phone can never sit on a half-old build again. The manual Check for updates flow is unchanged.

## [3.6.1] — 2026-10-11

### Fixes from the mobile full audit (verdict: strong hire / ship; these close its findings)
- **Legacy saved profiles are honest now.** A result saved before answers were kept (e.g. from v3.5) rendered with copy claiming "your answers are filled in below" when none were. It now says the result predates answer-saving and invites a fresh pass; the form also starts blank instead of leaking in-session selections.
- **Save confirmation at submit time:** the quiz result shows "Saved <date>" the moment you submit, not only after a reload.
- **Copy:** two prompt hints read "Paste it into Muse or Claude" — now "ChatGPT or Claude".
- 325 assertions (5 new).

## [3.6.0] — 2026-10-11

### Owner-reported fixes from real phone use
- **Saved investor profile is now a real state, not a footnote.** The quiz only saved the score; answers were lost on every visit, so Profile always looked blank. Now the answers save with the profile (`quizProfile.answers`), Profile opens on your saved result (band, allocation bar, date) with your answers already filled in — change any answer and re-submit to update, or Retake for a fresh start. Profile re-renders from the store on every visit.
- **EDGAR links removed everywhere** (footer, Learn resources, idea page) — outbound links are only for things the product itself uses (the chart). Filings guidance stays as plain text: read the company's own 10-K.
- 320 assertions (6 new: answers persisted, state restored on return, in-place update, no sec.gov links).

## [3.5.1] — 2026-10-11

### Fixes from the full click-through audit (25/25 functional pass; these close its top findings)
- **Delete my data restored:** the "Your data" section only had exports — a local-first app with no wipe is a real gap. Two-step arm pattern (same as Delete idea): first click arms with the consequence spelled out, second click wipes the store (ideas, check-ins, trends, profile) and confirms.
- **Thesis Save no longer leaves a stale window:** the old 900ms delayed re-render meant the second-opinion prompt (and the price field) showed pre-save content right after "Saved ✓" — copying the prompt in that window copied stale text. Save now re-renders instantly and flashes "Saved ✓" on the fresh button.
- **Idea page shows its own past check-ins** (date, outcome, the price move, your note) — a just-saved check-in is visible where you saved it, not only on the Scorecard.
- **Trend back-link:** ideas created from a trend say "from trend: …" in the header and link back to Trends.
- **Profile result has a "Retake the quiz" button** (clears selections, hides the result) instead of edit-and-resubmit only.
- 314 assertions (15 new).

## [3.5.0] — 2026-10-11

### The funnel release: trend → companies → ideas, with prices in the record
- **Find companies (Trends):** every watched/chased trend has a "Find companies" prompt — paste it into any AI to map the trend into categories with the public companies in each (no-recommendations rule built in). A mini form adds a company as an idea right there, linked to the trend (`trendId`), and marks the trend chased.
- **Price when you spotted it:** optional price field next to your words; the first save locks it into the (previously dormant) `priceLog` alongside the sealed thesis. Idea header and rows show "spotted at $X".
- **Price now at check-in:** optional field on the check-in form; past check-ins on the Scorecard show "$40.25 when spotted → $60.50 now (+50%)".
- **Chart link:** idea pages link "See the chart" (Google Finance) next to the EDGAR filings link. Still no price feed — prices are journal entries you write, which is what keeps the record honest.
- **Check in early:** upcoming ideas on the Check-ins screen get their own cards with a "Check in early" button that opens the idea with the form ready. Checking in was always allowed any time; now it's obvious.
- The second-opinion prompt now includes the spotted price. 299 assertions (28 new).

## [3.4.1] — 2026-10-11

### Critical fix: check-in buttons silently died in real browsers
- **Root cause:** `activeReviewId` was assigned in three places but never declared. In strict mode, real browsers throw on that assignment: the Check-ins screen handler died before opening the form, and the detail-page save handler died *after* writing data but before closing the form — so saves looked broken and invited duplicate check-ins. One-line fix: the variable is now declared with the app state.
- **Why tests missed it:** jsdom's script environment silently tolerates the undeclared assignment (verified by probe). Guards added so this class can't hide again: both flows now assert the form actually closes after save, and the suite asserts zero real script errors across the whole run (jsdom's `scrollTo`/`scrollIntoView` gaps filtered as environment noise).

## [3.4.0] — 2026-10-11

### Debloat pass
- **Deleted the legacy scoring engine** (~80 lines): SCORE_DIMS/labels/hints, DEFAULT_WEIGHTS, normalizeWeights, compositeScore, scoreBand — runtime machinery for the v1.x scorecard deleted in v2.0. Its one live job (migrating v1 `scores` to the 1–5 scale) moved into `normalizeIdea`, where all data normalization belongs; migration tests rewritten against the loader.
- **Deleted dead code:** CHECKLIST_ITEMS (deleted checklist's data), convictionPillClass, uid — all defined, never called.
- **Removed all comments** from app.js/styles.css and the stale test header (it advertised features deleted in v2.0).
- **README rewritten:** pitch + live demo + real CI badge up top, the loop in the app's plain language, engineering notes, local run instructions, project layout, and a "hardest lesson: deleting" section. Screenshot placeholders retained with capture instructions.
- 268 assertions (one removed with the deleted API; migration coverage kept via the loader).

## [3.3.0] — 2026-10-11

### Plain-language pass — no work words
- **Reviews → Check-ins**, **Calibration → Scorecard** (nav, headings, buttons, badges).
- **Thesis → "What you think"**; the sealed box now reads "What you wrote on [date] — locked in, exactly as you left it."
- **Conviction → "How sure are you?"** everywhere user-facing (detail, dots aria label, AI prompt's "HOW SURE I AM", exports).
- **"Due" is gone:** "Time to check in", "Check in on [date]", "Nothing to check in on right now."
- Check-in form: "Did it play out the way you said?" with answers "Yes — for my reasons / It moved, but for other reasons / Too early to tell"; outcomes "Still holds up / My thinking changed / Done with this one."
- Hero reframed: **"Spot what's next."** — a calm place for ideas about the next big thing (AI, AI infrastructure, crypto), per the product's purpose. Internal data model unchanged (no migration).

## [3.2.1] — 2026-10-11

### Design round 2 (from screenshot review)
- **Conviction selector** no longer shouts: selected = soft green tint + accent border/text instead of a solid saturated fill.
- **AI verify prompt** auto-sizes to its content — no internal scrollbar, no clipped top; it reads as a document.
- **One primary per view:** Thesis Save and Review now are secondary buttons now; Copy prompt is the detail page's single dark primary. (Tests updated to find buttons by label, not by `.btn.primary`.)
- **`color-scheme` per theme** so native controls (date picker, scrollbars) match light/dark.
- Due-queue empty state compacted.

## [3.2.0] — 2026-10-11

### Design refresh — one quiet system
- **New design tokens:** neutral zinc surfaces (was GitHub-dark cosplay + beige light theme), hairline borders, one green accent, amber/red reserved for warnings/danger. Blue survives only as the link color; tickers are now quiet muted caps instead of blue shouts.
- **Primary buttons** are now near-black/white (Claude/Linear pattern) instead of green-filled; accent green is for selection, conviction, and focus rings.
- **Idea rows:** no more traffic-light score pills — conviction is five calm dots (filled = accent) with an aria label.
- **Disclaimer banner** slimmed to a quiet hairline card with an amber tick (still present per the educational-boundary rule).
- **Removed ~120 lines of dead CSS** left over from deleted features (scorecard, checklist, assumptions, notes, price form).
- **Fixed undefined tokens:** `.cal-fill` and `.empty-title` referenced `--accent`/`--ink`, which were never defined — calibration fills would have rendered transparent with data.

## [3.1.0] — 2026-10-11

### Audit fixes — harsh external review round
- **Calibration honesty:** every percentage now carries its count ("80% — 4 of 5"); samples under 5 get an explicit "small sample — a hint, not a verdict" caution; pre-v3 reviews without conviction snapshots are footnoted as overall-only instead of silently vanishing from the level bars; empty level tracks restyled so they no longer read as full bars.
- **Thesis save feedback:** the Save button now confirms ("Saved ✓") — previously it saved silently with no visible state change.
- **Conviction captions:** the 1–5 scale explains itself ("1 · just watching — 5 · highest conviction; this number gets graded at review time").
- **AI verify prompt box:** 10 → 16 rows so the generated prompt isn't scrolled out of view.
- **Consistent headings:** dropped the serif/green heading mix for one clean sans treatment (accent color reserved for interactive states).
- **Research links:** idea detail now links to the company's SEC filings on EDGAR — primary sources, no data fetching.
- **Learn quiz:** a completed lesson re-opened now says "Completed — best: N / 3" instead of the contradictory "0 of 3 answered".
- **Profile quiz:** submitting with unanswered questions scrolls to and highlights the first missing question.
- **Docs:** ARCHITECTURE, TESTING, and ROADMAP rewritten — they described the deleted v1.x system (scorecard/checklist/composite).

## [3.0.0] — 2026-10-11

### The calibration rework — "your judgment, measured"
The app now does the one thing a chat AI structurally cannot: hold your sealed beliefs over time and grade them.

- **Sealed theses:** the first thesis save seals a timestamped, un-editable copy. Reviews judge you against your original words, never an edited version.
- **Calibration engine:** every review records the conviction you held; the Calibration view (formerly Track record) shows hit rates by conviction level (1–5 bars) plus a plain-language pattern insight. Home screen shows a calibration strip once you have scored reviews.
- **Review form shows your sealed thesis** ("What you believed on [date]") above the outcome question.
- **Hero repositioned:** "Your judgment, measured."

### Fixed
- **Delete this idea was broken** — it called `deleteIdea()`, which no longer existed after the v2.0.0 simplification. Restored, plus a click-through regression test (the old suite only checked the link existed).

## [2.1.0] — 2026-10-10

### Added — design principles from studying successful apps
- **Empty state as onboarding:** the zero-ideas screen now sells the loop ("Your next ten-bagger starts here") with a one-tap action, instead of a dead "No ideas yet."
- **⌘K / Ctrl+K quick-add:** keyboard-first capture from anywhere, Linear-style. Hint added to the quick-add panel.
- **README rewritten as a 30-second pitch** (hiring-manager research: the README is the first and often only thing read): personal story up top, "By the numbers", "What I learned", "Honest limitations", screenshot placeholders with instructions.

## [2.0.0] — 2026-10-09

### Changed — radical simplification
- **Idea page rebuilt for simplicity:** 9 sections → 4. Thesis (2 fields),
  Conviction (single 1–5 tap), AI verify, Review. Removed the 5-item checklist,
  3-row scorecard, assumptions, research notes, and danger zone from the UI.
- **One conviction score:** the three overlapping scoring systems (checklist-gated
  levels, 0–100 composite, pills) are now a single 1–5 tap. Old scores migrate
  automatically; no user data is lost.
- **Less text everywhere:** home hero, section intros, and helper copy trimmed
  to the essentials.
- app.js slimmed by ~290 lines of removed UI code.

## [1.5.1] — 2026-10-09

### Fixed
- **Score-band vocabulary collision:** the composite score bands reused the
  conviction-level vocabulary ("Strong conviction", "Growing conviction",
  "Watching", "Early research"), so an idea card could read "80/100 · Strong
  conviction · Conviction: Watching" — the same words meaning two different
  things in one line. Bands are now signal language, distinct from the
  conviction levels: "Strong signal" / "Moderate signal" / "Weak signal" /
  "Early days" (`scoreBand`, renamed from `convictLabel`; smoke assertions
  updated to match).

## [1.5.0] — 2026-10-09

### Added
- **Learn expansion (3 new micro-lessons, 10 → 13):** "Estimating value: three
  lenses" (discounted cash flow, comparables, reverse-engineering — the
  valuation framework the checklist's "Price vs. value?" item was asking for
  but never taught), "Reading a trend before the companies exist" (who pays
  whom for what, who captures the value — feeds the Trends & misses loop),
  and "Case study: an incumbent stumbles" (AMD/Zen vs. Intel delays, labeled
  as illustration only — the past informs pattern recognition, never
  predictions). Same 2-minute format: plain-English explainer, healthy
  patterns, red flags, 3-question check.

### Fixed
- Investor-profile "Last result" line showed the *previous* quiz result until
  a page reload; it now refreshes immediately to the result just saved.

## [1.4.3] — 2026-10-09

### Fixed
- The v1.4.2 bump missed the `APP_VERSION` constant in app.js (it was still
  '1.4.1'), so the deployed app falsely prompted "Update available — reload"
  even though it was current — a regression of the v1.4.1 update-check fix,
  caught by live verification. Added a smoke-test assertion that
  `APP_VERSION`, package.json, version.txt, the footer label, and the `?v=`
  cache-busters all agree, so a partial bump fails `npm test` loudly.

## [1.4.2] — 2026-10-09

### Fixed
- The "Save lesson" button on missed-wave trend cards looked dead: it saved
  correctly but re-rendered the section identically, so nothing appeared to
  happen. It now shows a transient "Saved ✓" confirmation (and briefly
  disables) instead of re-rendering — which also keeps your cursor in the
  textarea and preserves scroll position.

## [1.4.1] — 2026-10-09

### Fixed
- Update check no longer false-positives on a stale cached `version.txt`: it
  now compares versions semantically and only prompts when the fetched version
  is actually newer.

## [1.4.0] — 2026-10-09

### Added
- **SVG icon set for navigation:** every nav item (Ideas + the six More sections)
  now has a simple 15px stroke icon — lightbulb, check-circle, bar chart,
  trending-up, user, book, and card.

### Changed
- **Debloated:** ~155 lines removed — all code comments stripped, 37 lines of
  dead CSS deleted (old table/card/score styles no longer rendered), one dead
  JS wrapper removed. app.js is 2,361 → 2,206 lines of clean, self-explanatory
  code.

## [1.3.1] — 2026-10-09

### Added
- **Update check (poker-sparring pattern):** the footer now has a "Check for
  updates" button backed by a cache-busted `version.txt`. The app also
  auto-detects a newer version shortly after load and turns the button into
  "Update available — reload". One tap navigates to a fresh `?v=` URL, which
  bypasses the HTTP cache that was keeping phones on stale versions.
- **Brand goes home:** tapping the top-left Long-Term Lens logo returns to the
  Ideas home screen.

### Fixed
- AI verify prompt no longer claims scorecard weights are user-set ("my
  weight: 1%") — it reports honest normalized shares (33% each for new ideas).
- Scorecard helper text moved to its own line so it can't overlap the composite.

## [1.3.0] — 2026-10-09

### Changed
- **The idea page is a quick survey now, not a workbook.** Section order is
  thesis → checklist → scorecard → AI verify, with assumptions collapsed as
  optional and notes last. New ideas take minutes, not a research session.
- **No more manual price log.** Kevin's call: never ask the user to hand-look-up
  numbers like stock prices — the AI verify prompt covers the financial workup.
  (Existing priceLog data stays in stored ideas; it just isn't rendered or editable.)
- **Scorecard simplified:** the weight sliders are gone — dimensions are weighted
  equally and the composite still auto-normalizes. Tap 1–5, done.
- **Minimal footer:** "Long-Term Lens v1.3.0 · Your data stays in this browser."
  The build-tech brag is gone.

### Fixed
- **More menu on phones:** the dropdown used `position: fixed; top: auto`, which
  rendered as a broken empty strip under the header in mobile Safari. It now
  positions explicitly below the sticky header.

## [1.2.0] — 2026-10-09

### Added
- **Trends & misses log (under More → Trends).** The "spot a trend" stage of the
  core loop finally has a home: log a trend while it's early — the shift you can
  see but can't invest in yet — with no company required. Each trend is
  Watching, Missed, or Chased. "Make an idea" turns a trend into a research idea
  in one tap (thesis pre-filled with the original observation, back-linked via
  `trendId`). "Missed it" moves it to the Missed waves list, where a lesson field
  turns past misses into a pattern library for the next wave.
- Markdown export now includes a Trends & misses section when trends exist.
- `store.trends` collection; schema bumped 2 → 3 with an additive, lossless
  v2→v3 migration (`migrateV2ToV3`: ideas, glossary, and profile carry over
  untouched).

## [1.1.0] — 2026-10-09

### Added
- **AI verify (prompt generator): the final gate of the core flow.** New
  `buildAnalyzePrompt(idea)` (pure, tested) packages ticker, 3-field thesis,
  assumptions with confidence, checklist state, scorecard dims/weights/
  composite, conviction level, and review-by date into a structured
  verification prompt. The idea detail page gets an "AI verify" section with
  a readonly prompt preview and a Copy button (clipboard API with manual
  fallback). The prompt asks for metrics with cited sources/dates, bull/bear
  cases, red flags, and similar companies — analysis, never "should I buy".

### Changed
- **Quiet secondary nav:** Ideas is now the single hero tab; Reviews, Track
  record, Profile, Learn, and Accounts moved under a "More" menu. The
  reviews-due badge still surfaces inside More, and More highlights while a
  secondary screen is active.
- **SVG icons:** inline SVG lens brand mark and theme-toggle glyph replace
  the emoji; no emoji icons remain in the UI.
- **README + tests:** README rewritten to a concise senior-dev standard;
  smoke suite reorganized with a dedicated Analyze section — 212 assertions
  passing (was 165).

## [1.0.1] — 2026-10-09

### Fixed
- **Review loop is now always reachable (was: gated ~90 days).** The
  review-by date is editable directly on the idea detail page, and a
  "Review now" button opens the review flow inline any time — no more
  waiting for the date to arrive. Found by the v1.0.0 live QA pass.

## [1.0.0] — 2026-10-09

Full redesign around an **Ideas → Research → Review** loop, built from a
10-product research report (`research_notes/long-term-stock-research-apps-20261009-1229/report.md`:
Stockxy, Journalytic, Simply Wall St, Stockopedia, Stock Rover, Morningstar
Investor, Fatebook, Metaculus, Zogo, Finimize).

### Added
- **Ideas home:** quick-add (ticker/name only → draft idea), a "Due for
  review" queue sorted by review-by date, and an ideas list showing
  ticker, 0–100 composite score, conviction label, and review-due badge.
  The Reviews nav tab carries a due-count badge.
- **One-page research summary per idea** (fixed format, every idea):
  - Thesis template — Stockxy's opinionated 3 fields: "What I believe" /
    "Why I believe it (2–3 reasons)" / "What would prove me wrong".
  - Key assumptions — Metaculus-style "what has to be true", each with a
    confidence % (Fatebook quick-set chips: 10/25/50/75/90).
  - Pre-decision checklist — the Journalytic gate: moat, earnings trend,
    debt level, valuation sanity, circle of competence. Conviction can't
    be set above "Watching" until every item is checked.
  - Scorecard — StockRanks-style composite 0–100 on user-weighted Quality /
    Value / Conviction (weights auto-normalize, e.g. 50/30/20 == 5/3/2).
  - Manual price log — Stockxy's thesis-flags idea without a data feed:
    user-typed date + price rendered as a dated timeline. No fetching, ever.
  - Attached research notes.
- **Review flow** — every idea has a review-by date (~90 days out, editable).
  Reviews ask Stockxy's question: *"Did it move for your stated reason?"*
  with outcomes thesis intact / thesis changed / resolved. Resolved ideas
  stay listed with a Resolved tag so the record can't be edited away.
- **Track record** — counts of intact/changed/resolved reviews plus a
  calibration line: how often ideas moved for the stated reasons
  (Fatebook-style honesty score, "too early to tell" excluded).
- **Learn: micro-lessons** — the 10 glossary terms as Zogo-style 2-minute
  lessons (explainer + typical "healthy" patterns + red flags + 3-question
  quiz each), with search/filter and completion badges. Progress persists.
- **Accounts** — Finimize's "What's going on here? / Why should I care?"
  skeleton for Roth IRA, Traditional IRA/401(k), and taxable brokerage;
  2026 contribution limits (verify at irs.gov) and the index-funds section
  are kept.
- **Investor profile** — the risk quiz is renamed (nav: Profile) and the
  latest result is now saved to the store.
- **Migration:** legacy v0.x `{ entries: [...] }` stores migrate into the
  v2 ideas schema on first load and the upgrade is persisted. Old theses
  become ideas: thesis/falsify preserved in the template, the old 5-dim
  scores mapped onto the 3-dim scorecard (Quality←Fundamentals,
  Value←Valuation, Conviction←rounded mean of Product/Moat/Horizon) and
  kept verbatim as `legacyScores`, review dates preserved. localStorage
  key stays `longterm-stock-lens-v1`.
- **Exports** renamed to `longterm-lens-ideas-<date>.{json,md}` and cover
  the new structure (composite score, assumptions, price log, notes).

### Notes
- Patterns from the report deliberately **not** applied: inline `$ticker`
  tagging (notes are already per-idea — the marginal value is near zero),
  opportunity-cost tracking of passed-on ideas (no outcome model for ideas
  never researched), streak/XP mechanics (personal tool, no extrinsic
  rewards needed), percentile forecasts (overkill for a beginner journal),
  Portfolio X-Ray allocation bars (no position sizes in the data model).
- Cache-buster query strings added to `styles.css` and `app.js` (`?v=1.0.0`).

### Tests
- `tests/smoke.js` rewritten and extended to **163 assertions**: pure-logic
  coverage for `compositeScore` (weight normalization, partial scoring),
  `convictLabel`, `checklistComplete`/`canRaiseConviction`,
  `makeIdea` defaults, `applyReview` (outcomes, sanitization, status flip),
  `trackRecord` accuracy, and `migrateStore` (field preservation, score
  mapping, review-date fallback); UI flows for quick-add, thesis save,
  the checklist gate, scorecard + weight changes, assumptions with
  confidence chips, the price log (incl. invalid-price rejection), notes,
  the review flow (due queue, badge, start-review form, resolution),
  due-queue oldest-first sorting, track-record KPIs, a lesson quiz
  completion, migration through the real boot path, exports, and XSS
  probes through the idea name, an assumption, and a note.

## [0.4.2] — 2026-10-09

Risk-profiler result polish: no label clipping + screen-reader announcement.

### Fixed
- **Allocation bar labels never clip:** the conviction segment is the narrow
  side of the bar (2–20% wide), so even "20% conviction" could clip inside the
  `overflow:hidden` segment on phones. All conviction segments now render the
  short label ("20%", "13%") — the bar's `aria-label` still carries the full
  wording ("20 percent conviction stocks") for assistive tech, completing the
  short-label pattern introduced for narrow segments in v0.4.0.

### Added
- **Quiz results are announced:** `#quiz-result` now has `role="status"`, so
  screen-reader users hear their allocation band (and the "answer every
  question" prompt) when it renders — the same pattern the glossary count
  line and the watchlist-due summary already use.

### Tests
- `tests/smoke.js`: conviction segment asserts short labels for the 20%,
  13%, and 2% bands; `role="status"` asserted on `#quiz-result`; aria-label
  coverage extended to the 13% band's full wording.

## [0.4.1] — 2026-10-08

Closes the thesis-revisit loop + a screen-reader announcement fix.

### Added
- **"Mark reviewed" on due theses:** a "Review due" badge used to sit there
  forever with no way to close the loop. Due entries now show a "Mark
  reviewed" button next to Delete, plus a remind-again-in interval select
  (1/3/6/12 months, defaulting to the thesis's own interval). Marking a
  thesis reviewed sets its next check to today + N months, clears the badge,
  and re-sorts the watchlist. New pure helper `rescheduleReview()` exposed
  on `window.LongTermLens`.

### Fixed
- **Due-review summary is now announced:** `#watchlist-due` carries
  `role="status"`, so screen-reader users hear when theses come due — the
  same pattern the glossary search count line already used. No visual change.

### Tests
- `tests/smoke.js` extended: pure-logic coverage for `rescheduleReview`
  (valid/custom/invalid months, invalid today fallback, entry immutability);
  UI flow for the mark-reviewed loop (backdate → due → mark reviewed with
  default and custom intervals → badge clears, `reviewAt` re-scheduled in
  localStorage); assertion that only due entries render the controls; and
  `role="status"` on the due summary.

## [0.4.0] — 2026-10-07

Glossary search + mobile/a11y polish pass — no behavior changes to scoring or data.

### Added
- **Glossary search:** a "Search the glossary" field filters the 10 terms
  instantly (matches abbreviation, name, and body text, case-insensitive).
  A `role="status"` count line announces "N of 10 terms match", and a
  no-match empty state suggests broader words. The query is only ever
  compared and set via `textContent` — never rendered as HTML. New pure
  helper `filterGlossaryTerms()` exposed on `window.LongTermLens`.
- **Input focus rings:** text inputs, textareas, and selects now show the same
  blue `:focus-visible` outline as buttons for keyboard users (mouse focus
  keeps the subtle border-color change).

### Fixed
- **Journal score buttons** are now 44×44px (was 34px), meeting the WCAG
  2.5.8 touch-target minimum — easier tapping on phones.
- **Allocation bar labels:** narrow conviction segments (2%, 7%) used to clip
  "2% conviction" inside the `overflow:hidden` bar; they now render the short
  label ("2%") while the `aria-label` keeps the full wording for assistive tech.
- Mobile topbar: the theme toggle can no longer shrink in the horizontal-scroll nav.

### Notes
- QA re-verified the ambiguous Export Markdown observation from the last
  pass: the download path is fully covered by the smoke test (two blobs,
  `text/markdown` type, dated `.md` filename, object-URL wiring, exported
  content) — no app bug; the earlier uncertainty was a browser-dialog quirk.

### Tests
- `tests/smoke.js` extended to 132 assertions: pure-logic coverage for
  `filterGlossaryTerms` (empty/null, abbreviation, case-insensitive name,
  body-text, no-match); UI flow for the search (filter, count announcement,
  empty state, clear restores all); an HTML-probe query asserting the search
  never parses as markup; and quiz coverage for the narrow-segment short
  label plus the preserved full `aria-label`.

## [0.3.0] — 2026-10-05

Visual polish pass — no behavior or logic changes, no new features.

### Added
- **Light theme:** a fully re-tokened paper theme (`#f6f4ec` background) via a
  `[data-theme="light"]` CSS-variable block covering every surface, including
  previously hardcoded dark hexes (disclaimer banner, selected options,
  score pills, badges). 🌓 toggle in the topbar; choice persists in
  `localStorage` (`ltl_theme`, dark default). Offline-safe: system font
  stacks only, no webfonts.
- **Diverging conviction scale:** journal score pills now tint red / amber /
  green by weighted score (<40 / 40–69 / 70+ on a 0–100 scale), in both themes.
- **Journal KPI strip:** "Theses tracked / Reviews due / Avg conviction" tiles
  above the watchlist, computed from in-memory entries, tabular numerals.
- **Typography:** Georgia serif display headlines; `tabular-nums` on score
  pills, due badges, allocation bars, KPI values, and the weighted preview.
- **Micro-interactions:** `button:active { scale(.96) }` press physics and a
  `view-in` transition restarted on every screen navigation; both disabled
  under `prefers-reduced-motion`.

### Notes
- Sparkline-per-entry was evaluated and skipped: the data model stores a
  single weighted score per thesis, no per-review score history — adding it
  would require a storage migration, out of scope for a visual-only pass.
- Footer version string corrected to v0.3.0 (it still read v0.1.0).

## [0.2.0] — 2026-10-04

Thesis revisit reminders + journal export.

### Added
- **Revisit reminders:** the journal form now has a "Remind me to re-check this thesis in" selector (1 / 3 / 6 / 12 months, default 6). Each entry stores `reviewAt` (ISO date). Watchlist entries past their review date show an amber "Review due" badge and surface above non-due entries; a summary line ("N theses are due for a re-check") appears when anything is due. Copy is educational throughout — reminders nudge you to re-read your own thesis, never to buy or sell.
- **Journal export:** "Export JSON" and "Export Markdown" buttons in the watchlist header download your entries via Blob (no dependencies, no servers). Markdown has one section per thesis (name, tickers, score + scored-count, written/review dates, thesis, falsify, tags) plus the educational disclaimer. Buttons disable when the journal is empty.
- New pure helpers exposed on `window.LongTermLens` for tests: `addMonths`, `todayISO`, `reviewAtOf`, `isReviewDue`, `journalToJSON`, `journalToMarkdown`, plus `reloadJournal` (re-reads localStorage and re-renders; also the hook a future cross-tab `storage` listener would use).

### localStorage versioning
- No key bump and no data wipe for this release. `reviewAt` is an additive optional field: entries saved before v0.2 have no `reviewAt` and gracefully default to `createdAt` + 6 months via `reviewAtOf()` (lazy migration on read). Key stays `longterm-stock-lens-v1`.

### Tests
- `tests/smoke.js` extended to 114 assertions: pure-logic coverage for `addMonths` (month-end clamping incl. leap year, year rollover, invalid input), `reviewAtOf` (explicit wins, legacy default, invalid fallback), `isReviewDue` (past/today/future, legacy entries), `journalToMarkdown`/`journalToJSON` content (headings, scores, dates, tags, falsify, disclaimer, empty case); UI flow for the interval selector (persisted `reviewMonths`/`reviewAt`, selector reset), due badge + due-first sorting (via direct localStorage backdate + `reloadJournal`), due summary line, and the export download contract (Blob types, dated filenames, object-URL wiring, exported content).

## [0.1.1] — 2026-10-04

First live-playtest fix round.

### Fixed
- Delete buttons no longer use the native `confirm()` dialog — replaced with an inline two-tap confirm ("Delete" → "Tap again to confirm delete", auto-disarms after 3s, arming one disarms the others). Deletion is now testable and consistent with the rest of the UI.
- Form validation in the journal no longer uses `alert()` — inline `role="alert"` error message under the score preview instead.
- Watchlist count grammar: "(1 thesis)" vs "(2 theses)".
- Home screen card copy: "Five questions" → "Six questions" to match the actual quiz.

### Added
- Partial-scoring disclosure: the weighted preview and each watchlist entry now show how many of the 5 dimensions were scored (e.g. "5.0 / 5 · 2 of 5 scored"), so a partially-scored thesis can't be mistaken for a fully-scored one. Stored as `scored` on each entry (older entries fall back to counting their saved scores).
- Score toggle-off is now documented in the hint text and in each score button's `aria-label`.
- New pure helpers `scoreCount()` and `thesesLabel()` exposed on `window.LongTermLens` for tests.

### Tests
- `tests/smoke.js` extended: pure-logic coverage for `scoreCount`/`thesesLabel`; inline-error validation; two-tap delete flow (arm, confirm, cross-disarm, localStorage removal); partial-scoring disclosure in preview, entry meta, and persisted store; stronger XSS assertions (no `img` element, no `onerror` handlers in the watchlist).

## [0.1.0] — 2026-10-04

Initial release.

### Added
- Home screen: hero, "How it works" (Personal Conviction + Fundamentals + Long-term discipline), and a historical illustration of conviction-driven research (educational only, not a recommendation).
- Risk profiler quiz: 6 questions → suggested allocation band between broad index funds and conviction stocks (80/20 down to 98/2), with per-band explanations.
- Fundamentals checklist & glossary: 10 metrics (P/E, PEG, P/S, FCF, revenue growth, gross/operating margin, ROE, debt-to-equity, moat) in expandable sections with plain-English explainers, typical healthy patterns, and red flags; plus a 6-step research checklist.
- Conviction journal: thesis + "what would prove me wrong" + tags + tickers, 1–5 scoring on five weighted dimensions, saved to localStorage.
- Watchlist: journal entries sorted by weighted score, with delete; XSS-safe rendering.
- Accounts screen: Roth vs Traditional vs taxable comparison, 2026 contribution limits (labeled "verify at irs.gov"), why index funds fit tax-advantaged accounts.
- Learn screen: SEC EDGAR, investor relations, Investopedia, Bogleheads, and three recommended books.
- Site-wide educational disclaimer in hero banner and footer: "Educational only, not financial advice."
- Responsive dark theme, keyboard focus states, reduced-motion support.
- `tests/smoke.js`: pure-logic assertions + jsdom boot/click/persistence test.

# Gravity: notes for Claude

Read this first. README.md covers what the project is; TODO.md what is genuinely unfinished;
DEVELOPMENT_LOG.md what was built, tested and found in each work session; CHANGELOG.md what
each released version changed (from the first release on). `docs/chapter-7.md` is the careful
reading of the source chapter (GRAV #1). This file covers who the owner is, how we work,
where things are, and the rules to keep. Keep it about this length; finished work moves to
DEVELOPMENT_LOG.md (and CHANGELOG.md at each release).

## First thing in every chat
Name the chat before answering: `GRAV #<n> · dd/mm/yy · <2–3 words>`, e.g.
`GRAV #2 · 05/12/26 · Orbits mockup`. The date is the owner's day (Asia/Tbilisi). <n> is one
more than the highest "GRAV #" among the owner's chats (`list_sessions`); if that can't be
read, one more than the last number here: GRAV #1 (04/12/26). The words come from the first
request. Rename with `set_session_title` (load both tools with ToolSearch if needed); at the
end, rename again if the work went elsewhere. Without those tools, suggest the name instead.
The owner's other projects use "HOVR #<n>" (Logbook) and "KART #<n>" (Ara): don't count those.

## Owner and rules
- The owner has no coding experience, an iPhone only and no Mac (Windows). Claude writes all
  the code. Explain in plain words; no jargon without saying what it means.
- Goal (owner, GRAV #1, 04/12/26): make something out of **The Feynman Lectures on Physics,
  Volume I, Chapter 7 – The Theory of Gravitation**: a web page or an iOS app (not decided yet).
  Read the chapter very carefully first; every idea we show must be true to it.
- Physics must be right: numbers, formulas, history and the order of ideas follow the chapter
  (and standard physics where the chapter is silent). Check every number we show with a small
  calculation, not from memory. Never put words in Feynman's mouth.
- The book is copyrighted (California Institute of Technology; free to read at
  feynmanlectures.caltech.edu, not free to copy). This repo is **public**, so:
  - the PDF never goes into git: keep it in `source/` (ignored by `.gitignore`) or outside the repo;
  - explain in our own words, with our own drawings and simulations; short quotes only, marked
    and credited ("Feynman, Lectures Vol. I, ch. 7"), and only where the exact words matter;
  - no figures copied from the book; redraw ideas from scratch.
  Credit the source on screen. Before publishing anywhere, check the wording again.
- New screens or big design changes: show a mockup first (a claude.ai Design artifact works well).
- "What do you think?" means give an opinion and options. Don't build until asked.
- Never publish anywhere (website, App Store, TestFlight) without the owner's say-so.

## Workflow
1. Work on a branch (the session's own branch), never straight on `main`. Tell the owner the
   branch name when starting work and again at the end.
2. Push (a push to a branch never builds or publishes). Builds and publishing start by hand,
   only when the owner asks: `web.yml` (Actions › Website) runs `npm test` and publishes
   `site/` to GitHub Pages, https://krfix.github.io/gravity/ (owner's say-so, GRAV #1).
3. The owner tries it on the iPhone (web page in Safari, or the IPA with Feather).
4. "Merge": the branch into `main` (fast-forward when possible; no pull request unless asked).
   "Go back": undo the change on the branch, or revert it on `main` if merged.
5. "Release" (later): raise the version and add a `## [x.y.z] - yyyy-MM-dd` section to
   CHANGELOG.md listing everything since the last release.
- Commits: a short `Area: what changed` subject, an optional body, and end with the
  Co-Authored-By line (plus a Claude-Session line when the session gives one).
- At the end of a session: a short entry at the top of DEVELOPMENT_LOG.md, TODO.md updated.

## Checking a change
- Cloud sessions are Linux: no Swift, no Mac. Web pages are built, tested and screenshotted here
  (Chromium and Playwright are installed); Swift is reviewed carefully and compiled by the Mac run.
- Physics checks: any number on screen comes from a small script or test, not typed by hand.

## Code map
| What | Where |
| --- | --- |
| The careful reading of Chapter 7: sections, ideas, numbers, figures, slips in the print, since 1963, what could become a screen | `docs/chapter-7.md` |
| Every number in the chapter, checked | `tools/check_numbers.py` (run: `python3 tools/check_numbers.py`) |
| The website: plain HTML/CSS/JS, no build step, works from a file and offline | `site/` (`index.html`, one page per section, `constants.html`) |
| Every constant, with its source (the single source of truth) | `site/js/constants.js` |
| Physics for simulations (velocity Verlet, escape, period) | `site/js/physics.js` |
| Shared page code (theme, KaTeX macros, canvas helpers, number formats) | `site/js/site.js`; labs in `site/js/cannon.js`, `orbit-calc.js` (§5), `ellipse-lab.js`, `areas-lab.js` (§1) |
| App icons: edit `site/icons/icon.svg`, then draw the PNGs | `NODE_PATH="$(npm root -g)" node tools/make_icons.mjs` (existing tool) |
| Look: fonts, colours, layout, light/dark | `site/css/site.css` |
| Offline list (bump `VERSION` when files change) | `site/sw.js` |
| Answer registry: every number shown, recalculated from constants | `tests/answers.mjs` |
| Tests: `npm test` (answers, physics, site); `NODE_PATH="$(npm root -g)" npm run screens` (phone/desktop, light/dark, offline; pictures in `test-output/`) | `tests/` |
| Try it locally: `npm run serve`, then http://localhost:8123 | `tests/serve.mjs` |
| The source PDF, Chapter 7 only, 11 pages (never committed) | `source/feynman-ch7.pdf`; the owner's upload. A new session has to ask for it again |
| Ideas and the plan | TODO.md |

## Site rules
- Each section: the feeling first, the equation after; ≥1 worked problem with every step and
  units; one thing to play with; "Try it yourself" with a hidden answer; a link to the chapter.
- Every number shown in a formula is written `\chk{key}{value}` (or `data-check="key"` in
  text) and has an entry in `tests/answers.mjs`; the check fails on any wrong or unmarked number.
- Colour per quantity, the same everywhere: force coral, velocity blue, acceleration amber,
  mass green, distance grey, area violet (KaTeX `\qF \qv \qa \qm \qr \qA`).
- Quotes from Feynman: at most two on the whole site (`tests/check_site.mjs` counts). Used: 1,
  §7-4 "It still falls, but the earth curves away…" on `orbits.html`. No photos of him, no
  `<img>` at all; our own SVG and canvas drawings.
- Simulations use velocity Verlet and the constants above; `tests/physics_test.mjs` checks
  energy and orbits over 1,000 laps.

## Open
- Platform chosen (GRAV #1): a website first, plain HTML/CSS/JS in `site/`. Nine sections in
  the chapter's order; section 5 (Orbits) built first, then section 1 (Kepler, GRAV #2). The
  owner reviews both together before the other seven (TODO.md).
- Published on GitHub Pages at the owner's request (GRAV #1): https://krfix.github.io/gravity/,
  Republish only when the owner asks; run `npm run screens` first. `main` created by the first
  merge (GRAV #1); GitHub's default branch is still `claude/sharp-rubin-5123ue`, and Pages
  publishes **only from that branch** (GRAV #2: a run from a session branch was refused). To
  publish: merge into `main`, fast-forward `claude/sharp-rubin-5123ue` to it (owner's OK,
  GRAV #2), run Website on that branch. Tidier: the owner adds `main` under Settings ›
  Environments › github-pages and makes it the default branch (TODO.md).
- Modern additions (dark matter, gravitational waves, …) go apart from Feynman's own story and
  are never put in his mouth (`docs/chapter-7.md` › Since 1963).

## Repos and branches
- `krfix/gravity` (public): this project; `main` is what's tested and accepted.
- `krfix/Logbook-app-store` (private) and `krfix/Georgian-language-app` (Ara, public, website
  `aralearn/aralearn.github.io`): the owner's other apps, the model for this set-up. Read them
  for patterns (XcodeGen `project.yml`, `build-ipa.yml`, Ara's `web/` and `web.yml`); don't
  change them from a Gravity chat.

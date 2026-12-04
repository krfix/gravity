# Development log

Concise record of each work session: what was built, how it was tested, what was found and
fixed. Newest first.

## GRAV #2 · 04/12/26 · Section 1, logo
- Owner: write section 1 now (to review with section 5), and fix the logo: "one planet is off
  the path".
- Logo: the Sun sat at the focus of a very stretched ellipse (e = 0.76), almost touching the
  path, so it read as a second planet slipping off it. Redrawn with e = 0.6 (Sun clearly inside,
  at the focus), the Sun gold in the app icon, the planet with a small gap so it sits on the
  line; same mark in every page header; PNG icons redrawn from `icon.svg` with
  `tools/make_icons.mjs`.
- Section 1, `site/kepler.html`, "Three rules for the planets" (Feynman §7-1, 7-2): Tycho
  measures, Kepler and Mars's eight minutes of arc; first law with a labelled ellipse and a
  live "two pins and a string" picture (`js/ellipse-lab.js`; chips Circle, Earth, Mars,
  Mercury, Halley); second law with a live equal-areas picture (`js/areas-lab.js`: a planet
  moved by gravity alone, velocity Verlet, twelve monthly wedges come out equal by
  themselves) and a worked problem (Earth 3.4 % faster in January); third law with the six
  planets' table (a³ beside T²) and a worked problem (Mars's year, 687 days); try it yourself:
  Jupiter (11.9 years), Halley's comet (about 35 AU out), Mercury (1.52 times faster).
- Constants added with sources: AU, the Sun's GM, Earth's sidereal year, the six planets
  (JPL approximate elements; NASA periods), Halley's nearest distance, Neptune's distance; the
  Constants page lists the planets too. NASA, JPL and IAU pages couldn't be fetched from this
  session (network), so the values are the standard published ones, to be re-checked (TODO).
- Checks: `npm test` 91 numbers on 4 pages (caught two unmarked numbers on the way); physics
  22 checks (new: equal areas to 0.01 % and back at the start after a year, for e from 0 to
  0.9; at first e = 0.9 came back 0.0066 AU late, so the steps were made 4× finer).
  `npm run screens`: both new pictures driven and compared with the geometry and the law
  (r₁ + r₂ = 2a, every note's numbers, 8.33 % a month); phone, small phone, desktop, light and
  dark; offline. Fixed from the screenshots: labels touching the ellipse, a readout too wide for
  a phone, r₁ shown as "R₁", and "measured" speeds that were really calculated.
- Owner: "publish". The run from this branch passed the checks but GitHub refused the publish
  step: only `claude/sharp-rubin-5123ue` may deploy to `github-pages` (environment rule set
  up with Pages). Owner chose to merge and to publish from that branch: `main` and
  `claude/sharp-rubin-5123ue` fast-forwarded to this branch, Website run started from the
  old branch.

## GRAV #1 · 04/12/26 · Setup, Chapter 7
- Owner: make something (web page or iOS app) from Feynman's Lectures, Vol. I, Chapter 7, The
  Theory of Gravitation; set this repo up like Logbook and Ara.
- Read the set-ups of `krfix/Logbook-app-store`, `krfix/Logbook`, `krfix/Georgian-language-app`
  (Ara) and `aralearn/aralearn.github.io`. Copied the shape: CLAUDE.md (chat names
  `GRAV #<n>`, owner and rules, workflow, checking, code map, open, repos), README.md, TODO.md,
  this log, CHANGELOG.md, `.gitignore`.
- New rule for this project: the book is copyrighted and the repo public, so the PDF never goes
  into git (`source/` is ignored) and everything is in our own words and drawings.
- No build set-up yet: it waits for the choice between web page and iOS app.
- The owner uploaded Chapter 7 (11 pages; kept in `source/`, ignored). Read every page and
  figure; wrote `docs/chapter-7.md` (each section in our own words, the 14 figures and what
  each could become, what changed since 1963, ideas for screens) and `tools/check_numbers.py`,
  which checks every number: all agree (16 ft, ~1/20 inch, ~5 mi/s, 8⅓ light-minutes,
  4.17 × 10⁴², G, sixth power of G). Three slips in the print: "fifteenth century" (sixteenth),
  Roemer "1656" (1676), the moon's "29 days" (27.3 around the earth; the answer barely changes).
- Owner chose a website (nine sections, Feynman's order, his spirit, our words) and asked for
  one section built completely first. Built section 5, Orbits (`site/orbits.html`): falling
  sideways, the round Earth and 8 km/s, Newton's cannon (live simulation, velocity Verlet),
  the space station's speed and period, "the higher, the slower" (orbit calculator), escape
  speed, try-it-yourself (√2; geostationary orbit). Plus the contents page, the Constants page
  with sources, light/dark, offline (service worker), home-screen icons.
- Checks: `npm test`: 38 numbers on 3 pages recalculated from the constants (fails on any wrong
  or unmarked number; tried with a wrong 92.9 and a wrong GM: both caught); 12 physics checks
  (1,000 laps without drift, Kepler's third law, escape within 0.5%; plain Euler fails, as it
  should); links, offline list, credits, quote count. `npm run screens`: iPhone 13, iPhone SE,
  desktop × light and dark, no overflow or errors, labs agree with the maths; offline reload.
- Found and fixed on the way: ball leaving the picture (camera now predicts the orbit), formulas
  too wide for a phone (split), small labels on figures, uneven buttons, a finger on a picture
  no longer blocks scrolling, the live text no longer chatters to screen readers.
- Private preview on claude.ai for the owner. Then the owner asked to publish on GitHub: wording
  checked against the PDF (no shared run of 6+ words but the one credited quote; one ordinary
  phrase reworded anyway); `.github/workflows/web.yml` publishes `site/` to GitHub Pages after
  `npm test`, started by hand. Owner set Pages › Source to GitHub Actions; first run passed
  checks and published https://krfix.github.io/gravity/ (GitHub reports the deployment as
  successful; the site itself can't be opened from the cloud session, whose network blocks it).
- Owner: "merge". There was no `main`: created it at the branch's last commit (same history).

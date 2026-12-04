# Development log

Concise record of each work session: what was built, how it was tested, what was found and
fixed. Newest first.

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

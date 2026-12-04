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

# Chapter 7, The Theory of Gravitation: a careful reading

Feynman, *The Feynman Lectures on Physics*, Vol. I, ch. 7 (11 pages, sections 7-1 to 7-8,
figures 7-1 to 7-14). Read in full in GRAV #1 (04/12/26) from the owner's PDF (kept in
`source/`, never committed). Everything here is in our own words; the book is © Caltech and free
to read at https://www.feynmanlectures.caltech.edu/I_07.html. Numbers marked ✓ are checked by
`tools/check_numbers.py`.

## The story in one paragraph

Two short rules explain the whole sky: everything pulls on everything else with a force
F = G·m·m′/r², and a force changes motion (a = F/m). The chapter tells how people got there
(Tycho measured, Kepler found three patterns, Galileo found inertia, Newton put it together),
then shows how far the law reaches (the moon, tides, the shape of the earth, Jupiter's moons
and the speed of light, the discovery of Neptune, double stars, star clusters, galaxies),
how G was finally measured on a table top (Cavendish, "weighing the earth"), and ends with what
we still don't know: *why* gravity works, why it is so weak, and how it fits with relativity and
quantum mechanics.

## Section by section

### 7-1 Planetary motions
- The law in words: every object attracts every other with a force proportional to each mass
  and falling off as the square of the distance. Add "a force accelerates a mass in its own
  direction, less for a bigger mass", and in principle everything else follows.
- History: the ancients watched planets move among the stars; Copernicus said again that they
  go around the sun; the open question was *exactly how*.
- Tycho Brahe's new idea: settle the argument by **measuring** the planets' positions very
  accurately, not by philosophy. He did it for years at his observatory on the island of Hven,
  near Copenhagen. After his death Kepler studied his tables and found simple laws.
- Slip in the printed text: "beginning of the fifteenth century" for the debates; Copernicus
  published in 1543 and Tycho worked 1576–1597, so it is the sixteenth.

### 7-2 Kepler's laws
- **I.** Each planet moves on an ellipse with the sun at one focus. An ellipse is not "any
  oval": it is the set of points whose distances to two fixed points (foci) add up to the same
  amount (r₁ + r₂ = 2a): two pins, a loop of string and a pencil draw one. It is also a circle
  seen at a slant. (Fig. 7-1: major axis 2a, minor axis 2b.)
- **II.** The line from the sun to the planet sweeps equal areas in equal times: faster near
  the sun, slower far away. (Fig. 7-2: two equal shaded wedges for the same time Δt.)
- **III.** (found much later, and of another kind: it compares planets) The period grows as
  the 3/2 power of the orbit size: T ∝ a^(3/2), i.e. T² ∝ a³, a = semi-major axis.
- Footnote: the "radius vector" is the line from the sun to the planet.

### 7-3 Development of dynamics
- What keeps planets moving? An old idea: angels beating their wings behind them. Feynman's
  joke: the angels are still there, but they push *towards the sun*, and have no wings.
- Galileo: **inertia**. Left alone, a moving thing coasts on in a straight line at a steady
  speed forever. (Why? Nobody knows; that's how it is.)
- Newton: a force is needed to change speed **or direction**. A stone whirled on a string needs
  a pull inwards. Acceleration = force / mass; mass is how hard a thing is to get moving
  (compare stones on the same string at the same speed).
- The key insight: no force *along* the orbit is needed (the planet would coast that way
  anyway). The force only bends the path away from the straight line, at right angles to the
  motion: a force **towards the sun** ("the sun might be the angel").

### 7-4 Newton's law of gravitation
- Kepler II ⇒ the force points exactly at the sun (equal areas ⇔ purely central force).
- Kepler III ⇒ farther planets feel weaker forces, as 1/r². (For circles: a = 4π²r/T² and
  T² ∝ r³ give a ∝ 1/r². ✓)
- Newton's leap: this is **universal**. Jupiter holds its moons, the earth holds the moon and
  us: everything pulls everything.
- **The moon test.** At the surface a dropped object falls 16 ft in the first second ✓ (16.1).
  The moon (orbit radius ~240,000 miles, period ~29 days) also falls: it drops below the
  straight line it would follow without force by about 1/20 inch per second ✓ (1/21 with 29
  days; 1/19 with the true 27.3-day orbit around the earth; the book's 29 days is the
  new-moon-to-new-moon month). Earth's radius is 4000 miles, so the moon is 60 times farther;
  1/60² = 1/3600 of 16 ft is again about 1/20 inch ✓ (1/19). Same force, inverse square.
- Newton's first careful calculation didn't fit, so he didn't publish; six years later a new
  measurement of the earth's size fixed the moon's distance, and it agreed beautifully.
- **Falling around the earth.** The moon "falls" but never gets closer: it falls away from
  the straight line. Fig. 7-3: a ball shot sideways and a ball dropped at the same moment hit
  the same depth at the same time (they collide in mid-air): sideways motion doesn't change
  falling. Shoot faster and faster: the earth curves away beneath. Fig. 7-4 geometry: the
  tangent is the mean proportional, x/S = (2R − S)/x ≈ 2R/x, so
  x = √(16/5280 × 8000) ≈ 5 miles ✓ (4.92). At ~5 miles a second you fall 16 ft each second
  and stay at the same height: an orbit. Gagarin went 25,000 miles around in space this way (a
  bit slower, being higher). (~8 km/s, about 84 minutes around ✓.)
- Newton's real **prediction**: (1) the moon and falling apples are the same thing; (2) orbits
  must be ellipses (Kepler I comes out of the law; proof not given in the course).
- **Tides.** Two wrong theories: one bulge under the moon (but then one tide a day), or one
  bulge on the far side. Right: the earth and its water are pulled "on average" as one; the
  near water is pulled more than average, the far water less, and water can flow while rock
  can't, so **two bulges**, a tide about every 12 hours.
- "Balanced"? The earth doesn't fall into the moon because both go around a common centre
  (inside the earth, not at its centre: Fig. 7-5), each falling towards it. On the far side the
  moon's pull is weaker than at the centre, where it just balances the "centrifugal force", so
  water rises away from the centre; on the near side the moon's pull wins, again away from the
  centre.

### 7-5 Universal gravitation
- The earth is round because everything pulled itself together; not exactly round because it
  spins (flattened at the poles, and the law gives the right amount). Sun and moon too.
- **Jupiter's moons and the speed of light.** Roemer found them ahead of schedule when Jupiter
  was near the earth and behind when far. Not a failure of the law ("if a law fails in one
  place, it's just wrong"), but light taking time to cross the extra distance: the first
  measurement of the speed of light. Printed as 1656; it was **1676** (corrected in later
  editions). (Near vs far differ by about 2 AU, ~17 minutes of light time ✓.)
- **Planets pull each other.** Jupiter's ellipse wobbles because of Saturn. Jupiter and Saturn
  were explained; Uranus still misbehaved, even allowing for both. Adams (England) and Le
  Verrier (France) independently predicted an unseen planet and where to look; the observatory
  that listened to Le Verrier found it (Neptune, 1846), the other saw it days later.
- **Double stars** (Fig. 7-6: two photos years apart, a third star shows the picture wasn't
  turned; the pair has rotated). Fig. 7-7: Sirius B around Sirius A, measured 1862–1904, a
  beautiful ellipse, but Sirius A is *not* at the focus, because we see the orbit at a slant:
  a tilted ellipse is still an ellipse, but the focus moves.
- **Globular cluster** (Fig. 7-8): stars thicker towards the middle (they rarely collide; the
  solid centre is the instrument's limit). Gravity at ~100,000 times the solar system's size.
- **Galaxy** (Fig. 7-9): spinning and holding its angular momentum, so it collapses into a
  disc, not a ball. How the arms form was an open problem. Size 50,000–100,000 light-years;
  the sun is 8⅓ light-*minutes* away ✓ (8.32).
- **Cluster of galaxies** (Fig. 7-10): gravity over tens of millions of light-years; as far
  as we know, 1/r² forever.
- **Birth of stars**: a dust cloud (Fig. 7-11) could clump into stars under its own gravity.
  Fig. 7-12: a gas region in 1947 and 7 years later with two new bright spots: new stars?
  "Perhaps, and perhaps not" (two in seven years would be very lucky).

### 7-6 Cavendish's experiment
- If everything attracts, two lumps on a table should too: a lead ball and a marble. Hard
  because the force is so weak: cover it from air currents, no electric charge, and so on.
- Cavendish (Fig. 7-13): two small lead balls on a rod hung from a very thin **torsion fibre**,
  two big fixed lead balls nearby; the twist of the fibre measures the force. It confirms the
  1/r² law and gives **G = 6.670 × 10⁻¹¹ N·m²/kg²** (today 6.674 × 10⁻¹¹ ✓). (A Cavendish-sized
  pull is about 10⁻⁷ N, the weight of a hundredth of a milligram ✓.)
- "Weighing the earth": we knew how hard the earth pulls, not its mass; with G, M = gR²/G
  (≈ 6 × 10²⁴ kg ✓). What Cavendish really measured was G.
- Why it mattered: after centuries of confusion, one simple rule governs moons, planets and
  stars, and people could **understand** it. That gave hope that the rest of nature has simple
  laws too: the reason for the success of the sciences that followed.

### 7-7 What is gravity?
- The law says *how*, not *what makes it go*. Newton made no hypotheses; nobody has since given
  a machinery. Physical laws are like that (energy conservation too). Why mathematics works
  without a mechanism: nobody knows.
- **A tempting mechanism** (about 1750, Le Sage): fast particles fly in all directions and are
  slightly absorbed by matter; the sun shadows the earth from one side, so the earth is pushed
  towards it, and the shadow falls off as 1/r² (solid angle). Why it fails: moving through the
  particles, the earth would be hit harder in front (running in the rain), slow down and fall
  into the sun far too soon. Every machinery so far predicts something that doesn't happen.
- **Gravity and electricity look alike**: both a constant × product / r², but like charges
  repel. The deep fact is the **ratio of strengths**: for two electrons, electric repulsion /
  gravitational attraction = **4.17 × 10⁴²** ✓ (4.166), independent of distance: "like the earth's
  volume to a flea's" (Fig. 7-14 writes it out with all its zeros).
- Where could such a number come from? One idea: the age of the universe (2 × 10¹⁰ years in
  1963; 1.38 × 10¹⁰ today) over the time light takes to cross a proton (~10⁻²⁴ s) is about
  10⁴² as well ✓ (order of magnitude: 10⁴¹–10⁴²). Then G would change as the universe ages.
- Test: over the last 10⁹ years (life on earth, a tenth of the age) G would have grown ~10 %.
  The sun's brightness goes as the **sixth power** of G (10 % → +77 % ✓), and the earth's orbit
  would have been smaller: ~100 °C hotter, oceans as steam, no life in the sea. So we don't
  believe it, but the argument isn't watertight.
- **Gravity is exactly proportional to inertia.** The force is proportional to mass, and mass
  is also what resists turning in a circle, so a heavy and a light object orbit together.
  Hence weightlessness: Gagarin's or Titov's chalk floats beside them. Checked by Eötvös (1909)
  and Dicke: equal to 1 part in 10⁹ or better (today about 1 in 10¹⁵).

### 7-8 Gravity and relativity
- Newton's gravity acts instantly, which would allow signals faster than light. Einstein: no
  signal is faster than light, so Newton must be corrected for the delay: Einstein's law of
  gravitation.
- One easy consequence: anything with **energy** has mass and is attracted, even light. Light
  passing the sun bends, so stars near the sun during an eclipse appear shifted: observed.
- Gravity and the rest of physics: no nuclear or electric force explains it; no quantum
  theory of gravity yet (gravity is too weak to matter at tiny scales), but for consistency it
  should someday agree with the uncertainty principle. Not completed (1963; still true).

## Figures

| Fig. | Shows | For us |
| --- | --- | --- |
| 7-1 | An ellipse: foci, r₁ + r₂ = 2a, axes 2a and 2b | Interactive: drag the foci, the string-and-pencil drawing |
| 7-2 | Equal areas in equal times | Animation: a planet sweeping wedges, near and far |
| 7-3 | Dropped ball and ball shot sideways collide in mid-air | Animation: the two balls side by side |
| 7-4 | Geometry of falling 16 ft in a second around the earth | Interactive: "Newton's cannon", speed slider up to orbit |
| 7-5 | Earth–moon around a common point, two tidal bulges | Animation: earth and moon around the barycentre, the bulges |
| 7-6 | Photos: a double star years apart | Redraw as an animation (photo not ours) |
| 7-7 | Measured orbit of Sirius B, 1862–1904, A not at the focus | Interactive: tilt an orbit and watch the focus move |
| 7-8 to 7-11 | Photos: globular cluster, galaxy, galaxy cluster, dust cloud | Need our own or freely licensed pictures (NASA public domain, ESA CC BY) |
| 7-12 | Two photos, 1947 and 7 years later: "new stars?" | Modern note (below) |
| 7-13 | Cavendish's torsion balance | Interactive: twisting balance, G from the twist |
| 7-14 | 1 / 4.17 × 10⁴² written out with its zeros | A scroll of zeros; the earth and the flea |

## Since 1963 (notes for a modern version, never as Feynman's words)
- Fig. 7-12's bright spots are Herbig–Haro objects (HH 1/2): jets from newborn stars hitting
  gas, not stars themselves. Star formation is now watched directly (infrared, JWST).
- Galaxies rotate too fast at their edges for their visible matter: dark matter (1970s on).
  Spiral arms: density waves (still debated in detail).
- Changing G: measured limits are now far tighter (lunar laser ranging, ~10⁻¹³ per year).
- Light bending: first seen in the 1919 eclipse. Gravity's speed: gravitational waves (2015)
  and GW170817 (2017) showed it equals light's to about 1 part in 10¹⁵.
- Equivalence: MICROSCOPE satellite, ~1 part in 10¹⁵ (2022).
- Quantum gravity: still not completed.

## Slips in the printed text
- "fifteenth century" (7-1): the sixteenth.
- Roemer "1656" (7-5): 1676.
- "approximately 29 days" (7-4): the moon goes around the earth in 27.3 days; 29.5 is the
  phase cycle. Both give "about 1/20 inch".

## What could become a screen (first ideas, not decided)
1. **The two rules**: F = Gmm′/r² and a = F/m, with a sandbox where you place bodies and watch.
2. **Tycho → Kepler**: draw an ellipse with string; Kepler's three laws, each interactive.
3. **The angels push inwards**: inertia, a whirled stone, the force at right angles.
4. **The moon falls 1/20 inch a second**: the moon test, step by step, with the numbers.
5. **Newton's cannon**: speed slider; at ~8 km/s the ball falls around the earth.
6. **Two tides**: earth and moon round the common centre; the bulges.
7. **Roemer**: Jupiter's moons early and late; the speed of light out of it.
8. **Finding Neptune**: Uranus off its path; a hidden planet pulls it back.
9. **Out to the galaxies**: double stars (tilted orbit), cluster, galaxy, galaxy clusters.
10. **Weighing the earth**: Cavendish's balance; from the twist to G to the earth's mass.
11. **What is gravity?**: Le Sage's particles and why they fail; 4.17 × 10⁴² and its zeros;
    if G grew, the sun ×1.77; weightlessness.
12. **Einstein**: light bending at the eclipse; gravity at the speed of light.

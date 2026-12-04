/*
 * The physical constants and measured values used anywhere on the site.
 *
 * This is the single source of truth:
 *   - the Constants page (constants.html) lists them from here, with their sources;
 *   - the simulations read them from here;
 *   - the automated check (tests/check_answers.mjs) recalculates every worked answer from here.
 * Change a value only with a source, and run `npm test` afterwards.
 *
 * Plain script (not a module), so the site also works when opened straight from a file.
 * Values are in SI units (metres, kilograms, seconds) unless the name says otherwise.
 */
(function (root) {
  "use strict";

  /** Each entry: value, unit (as shown, KaTeX), symbol (KaTeX), name, source, link, note; tex if the
   *  value must be shown with a trailing zero the number itself can't keep. */
  const LIST = [
    {
      key: "G", symbol: "G", name: "Gravitational constant",
      value: 6.67430e-11, tex: "6.67430\\times10^{-11}", unit: "m^3\\,kg^{-1}\\,s^{-2}",
      source: "CODATA 2022 recommended value (NIST)",
      link: "https://physics.nist.gov/cgi-bin/cuu/Value?bg",
      note: "Known to about 2 parts in 100,000: the least precisely known of the fundamental constants.",
    },
    {
      key: "c", symbol: "c", name: "Speed of light",
      value: 299792458, unit: "m\\,s^{-1}",
      source: "Exact, by the definition of the metre (SI)",
      link: "https://physics.nist.gov/cgi-bin/cuu/Value?c",
    },
    {
      key: "g_n", symbol: "g", name: "Standard acceleration of a falling body",
      value: 9.80665, unit: "m\\,s^{-2}",
      source: "Exact, by convention (3rd CGPM, 1901)",
      link: "https://physics.nist.gov/cgi-bin/cuu/Value?gn",
      note: "The real value depends on where you stand: about 9.78 at the equator, 9.83 at the poles.",
    },
    {
      key: "GM_E", symbol: "GM_\\oplus", name: "Earth's G times mass",
      value: 3.986004418e14, unit: "m^3\\,s^{-2}",
      source: "IERS Conventions (2010), Table 1.1",
      link: "https://iers-conventions.obspm.fr/content/chapter1/icc1.pdf",
      note: "Satellites measure the product GM directly, far more precisely than G or M alone, so orbit calculations use it.",
    },
    {
      key: "M_E", symbol: "M_\\oplus", name: "Mass of the Earth",
      value: 5.9722e24, unit: "kg",
      source: "NASA Earth Fact Sheet",
      link: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfactsheet.html",
      note: "Equal to GM divided by G.",
    },
    {
      key: "R_E", symbol: "R_\\oplus", name: "Radius of the Earth (mean)",
      value: 6.3710e6, unit: "m",
      source: "NASA Earth Fact Sheet (volumetric mean radius, 6,371.0 km)",
      link: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfactsheet.html",
      note: "The Earth is slightly flattened: 6,378 km to the equator, 6,357 km to the poles.",
    },
    {
      key: "day_sid", symbol: "T_\\text{sid}", name: "Sidereal day (one turn of the Earth)",
      value: 86164.1, unit: "s",
      source: "NASA Earth Fact Sheet (23.9345 hours)",
      link: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfactsheet.html",
      note: "One turn relative to the stars: about 4 minutes shorter than the 24-hour day from noon to noon.",
    },
    {
      key: "h_ISS", symbol: "h_\\text{ISS}", name: "Height of the International Space Station",
      value: 420e3, unit: "m",
      source: "Typical in recent years (NASA); it slowly sinks in the thin air and is boosted back up, between about 400 and 420 km",
      link: "https://www.nasa.gov/international-space-station/space-station-facts-and-figures/",
    },
    {
      key: "r_GPS", symbol: "r_\\text{GPS}", name: "GPS satellites' orbit radius",
      value: 26.56e6, unit: "m",
      source: "GPS.gov: about 20,200 km above the ground, twice around a day",
      link: "https://www.gps.gov/systems/gps/space/",
    },
    {
      key: "a_Moon", symbol: "r_\\text{Moon}", name: "Moon's distance (semi-major axis)",
      value: 3.844e8, unit: "m",
      source: "NASA Moon Fact Sheet (384,400 km)",
      link: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html",
    },
    {
      key: "GM_Moon", symbol: "GM_\\text{Moon}", name: "Moon's G times mass",
      value: 4.9028e12, unit: "m^3\\,s^{-2}",
      source: "JPL planetary ephemeris DE440 (4,902.8 km³/s²)",
      link: "https://ssd.jpl.nasa.gov/doc/de440_de441.html",
    },
    {
      key: "T_Moon", symbol: "T_\\text{Moon}", name: "Moon's orbit around the Earth (sidereal month)",
      value: 27.3217, unit: "days",
      source: "NASA Moon Fact Sheet",
      link: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html",
      note: "Relative to the stars. New moon to new moon takes longer, 29.53 days, because the Earth moves around the Sun meanwhile.",
    },
    {
      key: "AU", symbol: "\\text{AU}", name: "Astronomical unit (about the Earth–Sun distance)",
      value: 1.495978707e11, tex: "1.495978707\\times10^{11}", unit: "m",
      source: "Exact, by definition (IAU 2012 Resolution B2)",
      link: "https://www.iau.org/static/resolutions/IAU2012_English.pdf",
      note: "Fixed in metres since 2012; it is very close to the average distance from the Earth to the Sun.",
    },
    {
      key: "GM_S", symbol: "GM_\\odot", name: "Sun's G times mass",
      value: 1.3271244e20, unit: "m^3\\,s^{-2}",
      source: "IAU 2015 Resolution B3 (nominal solar mass parameter)",
      link: "https://www.iau.org/static/resolutions/IAU2015_English.pdf",
    },
    {
      key: "year_sid", symbol: "T_\\oplus", name: "Earth's year (sidereal orbit period)",
      value: 365.256, unit: "days",
      source: "NASA Earth Fact Sheet",
      link: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfactsheet.html",
      note: "Once round the Sun relative to the stars. The calendar year of seasons is about 20 minutes shorter.",
    },
    {
      key: "q_Halley", symbol: "q_\\text{Halley}", name: "Halley's comet: nearest distance to the Sun",
      value: 0.586, unit: "AU",
      source: "JPL Small-Body Database, 1P/Halley",
      link: "https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=1P",
      note: "It passed closest to the Sun in 1910 and in 1986, and will again in 2061. Planets tug it, so each return is a few months early or late.",
    },
    {
      key: "a_Neptune", symbol: "a_\\text{Neptune}", name: "Neptune's distance from the Sun (semi-major axis)",
      value: 30.07, unit: "AU",
      source: "JPL, Approximate Positions of the Planets (Standish), elements for 1800–2050",
      link: "https://ssd.jpl.nasa.gov/planets/approx_pos.html",
    },
  ];

  /**
   * The six planets Kepler knew: semi-major axis a (AU) and eccentricity e from JPL's
   * "Approximate Positions of the Planets" (Standish; mean elements for 1800–2050), period T
   * (days, once round relative to the stars) from the NASA planetary fact sheets.
   */
  const PLANETS = [
    { name: "Mercury", a: 0.38709927, e: 0.20563593, T: 87.969 },
    { name: "Venus",   a: 0.72333566, e: 0.00677672, T: 224.701 },
    { name: "Earth",   a: 1.00000261, e: 0.01671123, T: 365.256 },
    { name: "Mars",    a: 1.52371034, e: 0.09339410, T: 686.980 },
    { name: "Jupiter", a: 5.20288700, e: 0.04838624, T: 4332.589 },
    { name: "Saturn",  a: 9.53667594, e: 0.05386179, T: 10759.22 },
  ];
  const PLANET_SOURCES = {
    elements: { source: "JPL, Approximate Positions of the Planets (Standish)", link: "https://ssd.jpl.nasa.gov/planets/approx_pos.html" },
    periods: { source: "NASA Planetary Fact Sheets", link: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/" },
  };

  const byKey = {};
  for (const c of LIST) byKey[c.key] = c.value;

  root.GRAV_CONSTANTS = Object.freeze(Object.assign({ list: LIST, planets: PLANETS, planetSources: PLANET_SOURCES }, byKey));
})(typeof globalThis !== "undefined" ? globalThis : this);

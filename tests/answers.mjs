/*
 * Every number shown on the site, recalculated here from site/js/constants.js.
 *
 * A page marks a shown number with a key: in a formula \chk{key}{7.66}, in text
 * <span data-check="key">7.66</span>. tests/check_answers.mjs finds every mark, looks the key up
 * here, rounds the value to `sig` significant figures, and fails unless that is exactly what the
 * page shows. These formulas are written out again on purpose, separately from the pages and
 * the simulations, so a mistake in one place can't hide behind the same mistake in another.
 *
 * Units are the units shown on the page.
 */
import { C } from "./constants.mjs";

const { PI, sqrt, cbrt } = Math;
const GM = C.GM_E;
const R = C.R_E;
const rISS = C.R_E + C.h_ISS;
const DAY = 86400;
const planet = (name) => C.planets.find((p) => p.name === name);
const [mercury, earth, mars, jupiter] = ["Mercury", "Earth", "Mars", "Jupiter"].map(planet);
/** Speed at distance r (AU) on an orbit of semi-major axis a (AU) around the Sun, m/s: v² = GM(2/r − 1/a). */
const visViva = (r, a) => sqrt(C.GM_S * (2 / (r * C.AU) - 1 / (a * C.AU)));

export const ANSWERS = {
  // ---------------------------------------------------------------- section 1: Kepler's laws
  earth_a_km:    { sig: 4, value: () => earth.a * C.AU / 1e3 },                    // km
  earth_e:       { sig: 3, value: () => earth.e },
  earth_near:    { sig: 4, value: () => earth.a * (1 - earth.e) * C.AU / 1e3 },
  earth_far:     { sig: 4, value: () => earth.a * (1 + earth.e) * C.AU / 1e3 },
  earth_ratio:   { sig: 4, value: () => (1 + earth.e) / (1 - earth.e) },
  earth_pct:     { sig: 2, value: () => 100 * ((1 + earth.e) / (1 - earth.e) - 1) },
  earth_v_near:  { sig: 3, value: () => visViva(earth.a * (1 - earth.e), earth.a) / 1e3 }, // km/s
  earth_v_far:   { sig: 3, value: () => visViva(earth.a * (1 + earth.e), earth.a) / 1e3 },
  earth_ratio_v: { sig: 3, value: () => visViva(earth.a * (1 - earth.e), earth.a) / visViva(earth.a * (1 + earth.e), earth.a) },
  ...Object.fromEntries(C.planets.flatMap((p) => {
    const k = p.name.toLowerCase(), T = p.T / C.year_sid;                       // AU, years
    return [[`k3_a_${k}`, { sig: 3, value: () => p.a }], [`k3_T_${k}`, { sig: 3, value: () => T }],
      [`k3_a3_${k}`, { sig: 3, value: () => p.a ** 3 }], [`k3_T2_${k}`, { sig: 3, value: () => T * T }]];
  })),
  mars_a:        { sig: 4, value: () => mars.a },                                   // AU
  year_days:     { sig: 5, value: () => C.year_sid },
  mars_a3:       { sig: 3, value: () => mars.a ** 3 },
  mars_T_y:      { sig: 3, value: () => mars.a ** 1.5 },                            // years, from T² = a³
  mars_T_d:      { sig: 3, value: () => mars.a ** 1.5 * C.year_sid },               // days
  mars_T_meas:   { sig: 4, value: () => mars.T },
  jup_a:         { sig: 3, value: () => jupiter.a },
  jup_a3:        { sig: 3, value: () => jupiter.a ** 3 },
  jup_T:         { sig: 3, value: () => jupiter.a ** 1.5 },
  jup_T_meas:    { sig: 4, value: () => jupiter.T / C.year_sid },
  halley_q:      { sig: 2, value: () => C.q_Halley },
  halley_a:      { sig: 3, value: () => (1986 - 1910) ** (2 / 3) },                // AU
  halley_2a:     { sig: 3, value: () => 2 * (1986 - 1910) ** (2 / 3) },
  halley_far:    { sig: 3, value: () => 2 * (1986 - 1910) ** (2 / 3) - C.q_Halley },
  neptune_a:     { sig: 3, value: () => C.a_Neptune },
  merc_e:        { sig: 3, value: () => mercury.e },
  merc_1pe:      { sig: 4, value: () => 1 + Number(mercury.e.toPrecision(3)) },     // as shown: 1 + 0.206
  merc_1me:      { sig: 3, value: () => 1 - Number(mercury.e.toPrecision(3)) },
  merc_ratio:    { sig: 3, value: () => (1 + mercury.e) / (1 - mercury.e) },
  month_pct:     { sig: 3, value: () => 100 / 12 },                                 // one month of twelve
  // ---------------------------------------------------------------- section 5: Orbits
  g_disp:        { sig: 3, value: () => C.g_n },                                   // m/s²
  fall_1s:       { sig: 2, value: () => 0.5 * C.g_n * 1 ** 2 },                     // m
  fall_1s_3:     { sig: 3, value: () => 0.5 * C.g_n * 1 ** 2 },                     // m
  R_km:          { sig: 4, value: () => R / 1e3 },
  R_m:           { sig: 4, value: () => R },
  x_drop_m:      { sig: 2, value: () => sqrt(2 * R * 0.5 * C.g_n) },                // √(2Rs)
  x_drop_km:     { sig: 2, value: () => sqrt(2 * R * 0.5 * C.g_n) / 1e3 },
  v_sqrt_gR:     { sig: 2, value: () => sqrt(C.g_n * R) / 1e3 },                    // km/s
  v_ground_kmh:  { sig: 2, value: () => sqrt(C.g_n * R) * 3.6 },                    // km/h
  v_ground_mi:   { sig: 1, value: () => sqrt(C.g_n * R) / 1609.344 },               // miles per second
  h_iss_km:      { sig: 3, value: () => C.h_ISS / 1e3 },
  v_circ_iss:    { sig: 3, value: () => sqrt(GM / rISS) / 1e3 },                    // km/s
  v_esc_iss:     { sig: 3, value: () => sqrt(2 * GM / rISS) / 1e3 },                // km/s
  GM_disp:       { sig: 4, value: () => GM },
  iss_r_km:      { sig: 4, value: () => rISS / 1e3 },
  iss_r_m:       { sig: 4, value: () => rISS },
  iss_v_ms:      { sig: 3, value: () => sqrt(GM / rISS) },
  iss_T_s:       { sig: 3, value: () => 2 * PI * sqrt(rISS ** 3 / GM) },
  iss_T_min:     { sig: 3, value: () => 2 * PI * sqrt(rISS ** 3 / GM) / 60 },
  iss_per_day:   { sig: 3, value: () => DAY / (2 * PI * sqrt(rISS ** 3 / GM)) },
  iss_v_kmh:     { sig: 3, value: () => sqrt(GM / rISS) * 3.6 },
  iss_g:         { sig: 3, value: () => GM / rISS ** 2 },                           // m/s²
  g_surface_GM:  { sig: 3, value: () => GM / R ** 2 },
  iss_g_pct:     { sig: 2, value: () => 100 * (R / rISS) ** 2 },                    // percent
  moon_T_earth:  { sig: 3, value: () => 2 * PI * sqrt(C.a_Moon ** 3 / GM) / DAY },  // days
  moon_T_both:   { sig: 3, value: () => 2 * PI * sqrt(C.a_Moon ** 3 / (GM + C.GM_Moon)) / DAY },
  T_moon_disp:   { sig: 3, value: () => C.T_Moon },
  v_esc_ms:      { sig: 3, value: () => sqrt(2 * GM / R) },
  v_esc_ground:  { sig: 3, value: () => sqrt(2 * GM / R) / 1e3 },
  v_esc_kmh:     { sig: 3, value: () => sqrt(2 * GM / R) * 3.6 },
  sqrt2:         { sig: 3, value: () => sqrt(2 * GM / rISS) / sqrt(GM / rISS) },
  T_sid_h:       { sig: 4, value: () => C.day_sid / 3600 },
  T_sid_s:       { sig: 5, value: () => C.day_sid },
  geo_r_m:       { sig: 3, value: () => cbrt(GM * C.day_sid ** 2 / (4 * PI ** 2)) },
  geo_r_km:      { sig: 3, value: () => cbrt(GM * C.day_sid ** 2 / (4 * PI ** 2)) / 1e3 },
  geo_h_km:      { sig: 3, value: () => (cbrt(GM * C.day_sid ** 2 / (4 * PI ** 2)) - R) / 1e3 },
};

/** Values the interactive pieces show, keyed by what the test sets (for tests/screens.mjs). */
export const LIVE = {
  ellipse: {
    Earth: { e: earth.e, offMkm: earth.a * earth.e * C.AU / 1e9 },
    Mars: { e: mars.e, offMkm: mars.a * mars.e * C.AU / 1e9 },
    Mercury: { e: mercury.e, nearMkm: mercury.a * (1 - mercury.e) * C.AU / 1e9, farMkm: mercury.a * (1 + mercury.e) * C.AU / 1e9 },
    Halley: { e: 1 - C.q_Halley / (1986 - 1910) ** (2 / 3), ratio: (2 - C.q_Halley / (1986 - 1910) ** (2 / 3)) / (C.q_Halley / (1986 - 1910) ** (2 / 3)) },
  },
  areas: { Earth: earth.e, Mars: mars.e, Mercury: mercury.e, comet: 0.9 },
  orbitCalc: [6791, 26560, 42164, 384400].map((km) => {
    const r = km * 1e3;
    const T = 2 * PI * sqrt(r ** 3 / GM);
    return { km, speed: sqrt(GM / r) / 1e3, periodS: T };
  }),
  cannon: {
    circleLapS: 2 * PI * sqrt(rISS ** 3 / GM),
    circleKms: sqrt(GM / rISS) / 1e3,
    escapeKms: sqrt(2 * GM / rISS) / 1e3,
  },
};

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

export const ANSWERS = {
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

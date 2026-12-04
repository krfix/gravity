/*
 * The simulations must be physically honest. Velocity Verlet with one-second steps, as the
 * site runs it, must keep a circular orbit circular and an elliptical one closed for 1,000
 * orbits, conserve energy, match Kepler's third law, and tell escaping from returning.
 *
 *   node tests/physics_test.mjs
 */
import { C, loadScript } from "./constants.mjs";

const P = loadScript("js/physics.js").GravPhysics;
const GM = C.GM_E, R = C.R_E, r0 = C.R_E + C.h_ISS, DT = 1;
let failures = 0, passes = 0;

function check(label, ok, detail) {
  if (ok) passes++; else { failures++; console.error(`FAIL ${label}: ${detail}`); }
}

/** Fly from (0, r0) eastward at v for n laps; returns lap times, radius range, energy drift. */
function fly(v, laps) {
  const b = P.makeBody(GM, 0, r0, v, 0);
  const E0 = P.energy(b);
  let angle = 0, last = Math.atan2(b.y, b.x), lapTimes = [], lapStart = 0;
  let rMin = Infinity, rMax = 0, maxDrift = 0;
  const firstLap = { rMin: Infinity, rMax: 0 }, lastLap = { rMin: Infinity, rMax: 0 };
  while (lapTimes.length < laps) {
    P.step(b, DT);
    const r = Math.hypot(b.x, b.y);
    const th = Math.atan2(b.y, b.x);
    let d = last - th;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    const before = angle;
    angle += d; last = th;
    rMin = Math.min(rMin, r); rMax = Math.max(rMax, r);
    if (lapTimes.length === 0) { firstLap.rMin = Math.min(firstLap.rMin, r); firstLap.rMax = Math.max(firstLap.rMax, r); }
    if (lapTimes.length === laps - 1) { lastLap.rMin = Math.min(lastLap.rMin, r); lastLap.rMax = Math.max(lastLap.rMax, r); }
    const target = 2 * Math.PI * (lapTimes.length + 1);
    if (angle >= target) {
      const t = b.t - DT + ((target - before) / (angle - before)) * DT;
      lapTimes.push(t - lapStart); lapStart = t;
    }
    if ((b.t | 0) % 97 === 0) maxDrift = Math.max(maxDrift, Math.abs((P.energy(b) - E0) / E0));
  }
  return { b, E0, lapTimes, rMin, rMax, maxDrift, firstLap, lastLap };
}

// 1. The space station's circle, 1,000 laps.
{
  const v = P.circularSpeed(GM, r0);
  const f = fly(v, 1000);
  const T = P.period(GM, r0);
  check("circle stays a circle", (f.rMax - f.rMin) / r0 < 1e-5, `radius varied by ${((f.rMax - f.rMin) / 1e3).toFixed(3)} km`);
  check("circle conserves energy", f.maxDrift < 1e-7, `energy drifted by ${f.maxDrift.toExponential(2)}`);
  check("circle period = 2π√(r³/GM)", Math.abs(f.lapTimes[0] - T) / T < 1e-5, `first lap ${f.lapTimes[0].toFixed(2)} s vs ${T.toFixed(2)} s`);
  check("circle period unchanged after 1,000 laps", Math.abs(f.lapTimes[999] - T) / T < 1e-5, `lap 1,000 took ${f.lapTimes[999].toFixed(2)} s`);
}

// 2. An ellipse (the cannon's 9.5 km/s), 1,000 laps: no spiralling, Kepler's third law.
{
  const v = 9500;
  const f = fly(v, 1000);
  const a = -GM / (2 * f.E0);                       // semi-major axis from the energy
  const T = P.period(GM, a);
  check("ellipse conserves energy", f.maxDrift < 1e-6, `energy drifted by ${f.maxDrift.toExponential(2)}`);
  check("ellipse doesn't spiral (far point)", Math.abs(f.lastLap.rMax - f.firstLap.rMax) / f.firstLap.rMax < 1e-5,
    `farthest point moved from ${(f.firstLap.rMax / 1e3).toFixed(1)} to ${(f.lastLap.rMax / 1e3).toFixed(1)} km`);
  check("ellipse doesn't spiral (near point)", Math.abs(f.lastLap.rMin - f.firstLap.rMin) / f.firstLap.rMin < 1e-5,
    `nearest point moved from ${(f.firstLap.rMin / 1e3).toFixed(1)} to ${(f.lastLap.rMin / 1e3).toFixed(1)} km`);
  check("ellipse: Kepler's third law", Math.abs(f.lapTimes[0] - T) / T < 1e-4, `lap ${f.lapTimes[0].toFixed(1)} s vs 2π√(a³/GM) = ${T.toFixed(1)} s`);
  check("ellipse: far point = 2a − r₀", Math.abs(f.firstLap.rMax - (2 * a - r0)) / (2 * a - r0) < 1e-4,
    `${(f.firstLap.rMax / 1e3).toFixed(1)} km vs ${((2 * a - r0) / 1e3).toFixed(1)} km`);
}

// 3. Just below escape speed comes back; just above never does.
{
  const vEsc = P.escapeSpeed(GM, r0);
  for (const [k, back] of [[0.995, true], [1.005, false]]) {
    const b = P.makeBody(GM, 0, r0, vEsc * k, 0);
    let turned = false, rPrev = r0;
    for (let i = 0; i < 4e7 && !turned; i++) {
      P.step(b, i < 2e5 ? 1 : 10); // far out the pull is gentle, longer steps are fine
      const r = Math.hypot(b.x, b.y);
      if (r < rPrev - 1) turned = true;
      rPrev = r;
      if (r > 2e3 * R) break;
    }
    check(`${k < 1 ? "below" : "above"} escape speed ${back ? "comes back" : "never comes back"}`, turned === back,
      `turned back: ${turned}, energy ${P.energy(b).toExponential(2)}`);
  }
}

// 4. Kepler's second law, from the pull of gravity alone, as the equal-areas picture runs it
//    (section 1): twelve equal times sweep twelve equal areas, and after twelve the planet is back
//    where it started, so the year is 2π√(a³/GM) (the third law) for every shape of orbit.
{
  const GMs = 4 * Math.PI ** 2, MONTHS = 12, STEPS = 8000, dt = 1 / (MONTHS * STEPS);
  for (const e of [0, 0.0167, 0.2056, 0.5, 0.9]) {
    const b = P.atNearest(GMs, 1, e);
    const ellipse = Math.PI * Math.sqrt(1 - e * e);
    const shares = Array.from({ length: MONTHS }, () => P.sweep(b, dt, STEPS) / ellipse);
    const worst = Math.max(...shares.map((x) => Math.abs(x * MONTHS - 1)));
    check(`equal areas in equal times (e = ${e})`, worst < 1e-4, `a month's area is off by up to ${(worst * 100).toFixed(4)} %`);
    const miss = Math.hypot(b.x + (1 - e), b.y);
    check(`back at the start after one year (e = ${e})`, miss < 1e-3, `missed by ${miss.toExponential(2)} AU`);
  }
}

// 5. The simplest method (Euler) is not good enough: the same test catches it spiralling out.
{
  const v = P.circularSpeed(GM, r0);
  const b = { x: 0, y: r0, vx: v, vy: 0 };
  for (let i = 0; i < 1000 * 5570; i++) {
    const r = Math.hypot(b.x, b.y), k = -GM / (r * r * r);
    const ax = k * b.x, ay = k * b.y;
    b.x += b.vx * DT; b.y += b.vy * DT; b.vx += ax * DT; b.vy += ay * DT;
  }
  const grew = (Math.hypot(b.x, b.y) - r0) / 1e3;
  check("the test would catch a drifting method (Euler)", grew > 100, `Euler's orbit grew by only ${grew.toFixed(1)} km`);
}

if (failures) { console.error(`Physics: ${failures} failed, ${passes} passed`); process.exit(1); }
console.log(`Physics: all ${passes} checks passed (velocity Verlet, 1,000 orbits each).`);

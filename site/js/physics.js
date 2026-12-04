/*
 * The physics shared by every simulation on the site, and by the tests.
 *
 * Motion is integrated with velocity Verlet, a "symplectic" method: it does not add or lose
 * energy over time the way the simplest method (Euler's) does, so a closed orbit stays closed
 * and doesn't slowly spiral in or out. tests/physics_test.mjs checks that over 1,000 orbits.
 *
 * Plain script: defines globalThis.GravPhysics.
 */
(function (root) {
  "use strict";

  /**
   * Acceleration towards a body of strength GM at the origin, for a point at (x, y).
   * Inverse square: a = GM / r², pointing at the origin.
   */
  function gravity(GM, x, y) {
    const r2 = x * x + y * y;
    const r = Math.sqrt(r2);
    const k = -GM / (r2 * r); // −GM/r³, times the position vector, gives −GM/r² towards the centre
    return { ax: k * x, ay: k * y };
  }

  /**
   * A body moving in the pull of one central mass.
   * State in metres and metres per second; ax, ay hold the current acceleration.
   */
  function makeBody(GM, x, y, vx, vy) {
    const a = gravity(GM, x, y);
    return { GM, x, y, vx, vy, ax: a.ax, ay: a.ay, t: 0 };
  }

  /**
   * One velocity Verlet step of dt seconds:
   *   1. move with the current velocity and acceleration: x += v·dt + ½·a·dt²
   *   2. find the acceleration at the new place
   *   3. change the velocity by the average of the old and new accelerations: v += ½·(a + a′)·dt
   */
  function step(b, dt) {
    b.x += b.vx * dt + 0.5 * b.ax * dt * dt;
    b.y += b.vy * dt + 0.5 * b.ay * dt * dt;
    const a = gravity(b.GM, b.x, b.y);
    b.vx += 0.5 * (b.ax + a.ax) * dt;
    b.vy += 0.5 * (b.ay + a.ay) * dt;
    b.ax = a.ax;
    b.ay = a.ay;
    b.t += dt;
  }

  /** Energy per kilogram: kinetic ½v² plus potential −GM/r. Negative means bound (it comes back). */
  function energy(b) {
    return 0.5 * (b.vx * b.vx + b.vy * b.vy) - b.GM / Math.hypot(b.x, b.y);
  }

  /** Speed for a circular orbit of radius r: gravity GM/r² supplies exactly v²/r. */
  function circularSpeed(GM, r) { return Math.sqrt(GM / r); }

  /** Speed that never comes back: ½v² = GM/r. */
  function escapeSpeed(GM, r) { return Math.sqrt(2 * GM / r); }

  /** Period of an orbit with semi-major axis a (Kepler's third law, Newton's form): T = 2π √(a³/GM). */
  function period(GM, a) { return 2 * Math.PI * Math.sqrt(a * a * a / GM); }

  root.GravPhysics = Object.freeze({ gravity, makeBody, step, energy, circularSpeed, escapeSpeed, period });
})(typeof globalThis !== "undefined" ? globalThis : this);

/*
 * "Equal areas in equal times" (section 1, Kepler's laws).
 *
 * A planet moves around the Sun pulled by nothing but gravity (inverse square, velocity Verlet,
 * js/physics.js), in units where the orbit's semi-major axis is 1 and its year is 1:
 * GM = 4π², so T = 2π√(a³/GM) = 1. Kepler's second law is not put in: each "month" (a twelfth
 * of the year) the line from the Sun to the planet sweeps a wedge, its area is added up from
 * the simulated path, and the wedges come out equal by themselves.
 *
 * Markup: <div data-lab="areas"> with a canvas, input[data-role="e"], output[data-role="e-out"],
 * chips with data-orbit, outputs with data-out, p[data-role="note"], span[data-role="tag"].
 * Tests read window.GravLabs.areas.
 */
(function () {
  "use strict";

  const C = window.GRAV_CONSTANTS;
  const P = window.GravPhysics;
  const GM = 4 * Math.PI * Math.PI;  // AU³/year² for the Sun: a = 1 gives a year of 1
  const A = 1;                       // semi-major axis
  const MONTHS = 12;
  const STEPS = 8000;                // Verlet steps per month (96,000 a lap: the year comes out right to 0.1 % even at e = 0.9)
  const DT = 1 / (MONTHS * STEPS);   // years
  const KEEP = 80;                   // keep every 80th point for drawing
  const LAP = 10;                    // seconds to watch one lap
  const planet = (name) => C.planets.find((p) => p.name === name);

  function AreasLab(el) {
    this.el = el;
    this.input = el.querySelector('[data-role="e"]');
    this.eOut = el.querySelector('[data-role="e-out"]');
    this.note = el.querySelector('[data-role="note"]');
    this.tag = el.querySelector('[data-role="tag"]');
    this.out = {};
    el.querySelectorAll("[data-out]").forEach((o) => { this.out[o.dataset.out] = o; });
    this.presets = {
      Earth: planet("Earth").e, Mars: planet("Mars").e, Mercury: planet("Mercury").e, comet: 0.9,
    };
    this.visible = true;
    this.colors = Grav.colors();
    this.surface = Grav.fitCanvas(el.querySelector("canvas"), () => this.draw());
    Grav.onThemeChange(() => { this.colors = Grav.colors(); this.draw(); });
    Grav.whenVisible(el, (v) => { this.visible = v; if (v) this.loop(); });

    this.input.addEventListener("input", () => { this.exact = null; this.restart(); });
    el.querySelectorAll("[data-orbit]").forEach((b) => b.addEventListener("click", () => this.setE(this.presets[b.dataset.orbit])));
    this.setE(Number(this.input.value));
  }

  AreasLab.prototype.e = function () { return this.exact != null ? this.exact : Number(this.input.value); };

  AreasLab.prototype.setE = function (e) {
    this.exact = e;
    this.input.value = String(e);
    Grav.sliderFill(this.input);
    this.restart();
  };

  /** Back to the nearest point, with no wedges yet. */
  AreasLab.prototype.restart = function () {
    const e = this.e();
    this.body = P.atNearest(GM, A, e);
    this.wedges = [];       // finished months: { points, area, index }
    this.current = { points: [[this.body.x, this.body.y]], area: 0, index: 0 };
    this.steps = 0;         // steps into the current month
    this.month = 0;         // months since the start
    this.owed = 0;          // steps due but not yet taken (time runs in whole steps)
    this.ellipseArea = Math.PI * A * A * Math.sqrt(1 - e * e);
    this.vFar = Math.sqrt(GM * (1 - e) / (A * (1 + e)));  // slowest speed, at the far end

    this.eOut.textContent = `e = ${e < 0.1 && e > 0 ? Grav.sig(e, 3) : e.toFixed(2)}`;
    let name = null;
    this.el.querySelectorAll("[data-orbit]").forEach((b) => {
      const on = Math.abs(this.presets[b.dataset.orbit] - e) < 5e-4;
      b.setAttribute("aria-pressed", String(on));
      if (on) name = b.dataset.orbit;
    });
    const ratio = (1 + e) / (1 - e);
    const label = { Earth: "The Earth", Mars: "Mars", Mercury: "Mercury", comet: "A comet like this" }[name];
    this.note.textContent = label
      ? `${label}: at its nearest point it moves ${Grav.sig(ratio, 3)} times as fast as at its farthest.`
      : "";
    this.out.area.textContent = "—";

    if (Grav.reduceMotion()) this.advance(MONTHS * STEPS);  // one whole lap at once, then still
    this.update();
    this.draw();
  };

  /** Takes n Verlet steps, closing each month's wedge as it fills. */
  AreasLab.prototype.advance = function (n) {
    for (let i = 0; i < n; i++) {
      this.current.area += P.sweep(this.body, DT, 1);
      this.steps++;
      if (this.steps % KEEP === 0) this.current.points.push([this.body.x, this.body.y]);
      if (this.steps === STEPS) {
        this.wedges.push(this.current);
        if (this.wedges.length > MONTHS) this.wedges.shift();
        this.month++;
        this.current = { points: [[this.body.x, this.body.y]], area: 0, index: this.month };
        this.steps = 0;
        this.out.area.textContent = `${(100 * this.wedges[this.wedges.length - 1].area / this.ellipseArea).toFixed(2)}% of all`;
      }
    }
  };

  AreasLab.prototype.update = function () {
    const v = Math.hypot(this.body.vx, this.body.vy);
    this.out.speed.textContent = `${(v / this.vFar).toFixed(2)} × slowest`;
    this.tag.textContent = `month ${(this.month % MONTHS) + 1} of ${MONTHS}`;
  };

  AreasLab.prototype.loop = function () {
    if (this.running || !this.visible) return;
    this.running = true;
    let last = performance.now(), shown = 0;
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!Grav.reduceMotion()) {
        this.owed += dt / LAP * MONTHS * STEPS;
        const n = Math.floor(this.owed);
        this.owed -= n;
        this.advance(n);
        if ((shown += dt) > 0.12) { shown = 0; this.update(); }
        this.draw();
      }
      if (this.visible) requestAnimationFrame(tick); else this.running = false;
    };
    requestAnimationFrame(tick);
  };

  AreasLab.prototype.draw = function () {
    const { ctx } = this.surface;
    const { w, h } = this.surface.size();
    if (!w || !h || !this.body) return;
    const c = this.colors;
    const e = this.e();
    const b = A * Math.sqrt(1 - e * e);
    // The Sun at the origin; the ellipse's centre is a distance ae to its right.
    const scale = Math.min((w - 40) / (2 * A), (h - 40) / (2 * b));
    const ox = w / 2 - A * e * scale, oy = h / 2;
    const X = (x) => ox + x * scale, Y = (y) => oy - y * scale;
    ctx.clearRect(0, 0, w, h);

    // Each month's wedge, alternating two shades of the area colour.
    const wedge = (wd, alpha) => {
      ctx.beginPath();
      ctx.moveTo(X(0), Y(0));
      for (const [x, y] of wd.points) ctx.lineTo(X(x), Y(y));
      ctx.closePath();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = c.area;
      ctx.fill();
      ctx.globalAlpha = Math.min(1, alpha + 0.35);
      ctx.strokeStyle = c.area; ctx.lineWidth = 1; ctx.stroke();
      ctx.globalAlpha = 1;
    };
    for (const wd of this.wedges) wedge(wd, wd.index % 2 ? 0.16 : 0.3);
    const cur = { points: this.current.points.concat([[this.body.x, this.body.y]]) };
    wedge(cur, this.current.index % 2 ? 0.16 : 0.3);

    // The orbit.
    ctx.beginPath();
    ctx.ellipse(X(A * e), Y(0), A * scale, b * scale, 0, 0, 2 * Math.PI);
    ctx.strokeStyle = c.ink; ctx.lineWidth = 1.4; ctx.stroke();

    // The Sun, and the empty focus.
    Grav.sun(ctx, X(0), Y(0), 6, c.ink);
    if (e > 0.02) {
      ctx.beginPath(); ctx.arc(X(2 * A * e), Y(0), 3.5, 0, 2 * Math.PI);
      ctx.fillStyle = c.raised; ctx.fill(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.4; ctx.stroke();
    }

    // The planet, its velocity (blue, longer when faster) and the Sun's pull (coral, stronger when nearer).
    const px = X(this.body.x), py = Y(this.body.y);
    const unit = Math.min(w, h);
    const v = Math.hypot(this.body.vx, this.body.vy);
    const vLen = Math.min(0.32, 0.07 * v / (2 * Math.PI)) * unit;     // 2π AU/year: the speed on a circle
    Grav.arrow(ctx, px, py, px + this.body.vx / v * vLen, py - this.body.vy / v * vLen, c.vel, 2.25);
    const r = Math.hypot(this.body.x, this.body.y);
    const gLen = Math.min(0.75 * r * scale, Math.min(0.2, 0.06 / (r * r)) * unit);
    Grav.arrow(ctx, px, py, px - this.body.x / r * gLen, py + this.body.y / r * gLen, c.force, 2.25);
    ctx.beginPath(); ctx.arc(px, py, 5, 0, 2 * Math.PI);
    ctx.fillStyle = c.ink; ctx.fill();
  };

  function start() {
    const el = document.querySelector('[data-lab="areas"]');
    if (!el) return;
    const lab = new AreasLab(el);
    window.GravLabs = window.GravLabs || {};
    window.GravLabs.areas = {
      set: (name) => lab.setE(lab.presets[name]),
      /** Runs one whole lap from the nearest point; returns each month's area as a share of the ellipse, and the readouts. */
      lap: () => {
        lab.restart();
        lab.advance(MONTHS * STEPS);
        lab.update();
        lab.draw();
        return {
          shares: lab.wedges.map((wd) => wd.area / lab.ellipseArea),
          back: Math.hypot(lab.body.x + A * (1 - lab.e()), lab.body.y),  // distance from the starting point
          area: lab.out.area.textContent, note: lab.note.textContent,
        };
      },
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

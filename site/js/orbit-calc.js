/*
 * "The higher, the slower" (section 5, Orbits): a circular orbit at any distance.
 *
 * A slider sets the orbit's radius (on a log scale, from just above the ground to beyond the
 * Moon). The page shows the speed v = √(GM/r), the time for one lap T = 2π√(r³/GM), and draws
 * the orbit to scale around the Earth with a satellite going round. Every satellite moves at the
 * same speed-up of time, so you can see a high orbit crawl while a low one races.
 *
 * Markup: <div data-lab="orbit-calc"> with a canvas, an input[data-role="radius"], chips with
 * data-radius (km) and outputs with data-out. Tests read window.GravLabs.orbitCalc.
 */
(function () {
  "use strict";

  const C = window.GRAV_CONSTANTS;
  const P = window.GravPhysics;
  const GM = C.GM_E;
  const R = C.R_E;
  const R_MIN = 6.6e6, R_MAX = 4.0e8;       // metres, the slider's ends
  const LAP_ISS = 2.2;                       // seconds of watching for one ISS lap

  function OrbitCalc(el) {
    this.el = el;
    this.input = el.querySelector('[data-role="radius"]');
    this.note = el.querySelector('[data-role="note"]');
    this.out = {};
    el.querySelectorAll("[data-out]").forEach((o) => { this.out[o.dataset.out] = o; });
    this.angle = Math.PI / 2;
    this.visible = true;
    this.colors = Grav.colors();
    this.surface = Grav.fitCanvas(el.querySelector("canvas"), () => this.draw());
    Grav.onThemeChange(() => { this.colors = Grav.colors(); this.draw(); });
    Grav.whenVisible(el, (v) => { this.visible = v; if (v) this.loop(); });

    this.input.addEventListener("input", () => { this.update(); this.draw(); });
    el.querySelectorAll("[data-radius]").forEach((b) => b.addEventListener("click", () => {
      this.setRadius(Number(b.dataset.radius) * 1000);
    }));
    this.setRadius(C.R_E + C.h_ISS);
  }

  /** Slider position (0–1000) ↔ radius in metres, logarithmic so near and far both fit. */
  OrbitCalc.prototype.radius = function () {
    const f = Number(this.input.value) / 1000;
    return R_MIN * Math.pow(R_MAX / R_MIN, f);
  };

  OrbitCalc.prototype.setRadius = function (r) {
    this.exact = r;
    this.input.value = String(Math.round(1000 * Math.log(r / R_MIN) / Math.log(R_MAX / R_MIN)));
    Grav.sliderFill(this.input);
    this.update(r);
    this.draw();
  };

  OrbitCalc.prototype.update = function (exact) {
    // A preset uses its exact radius; dragging uses the slider's.
    const r = exact !== undefined ? exact : this.radius();
    if (exact === undefined) this.exact = null;
    this.r = r;
    const v = P.circularSpeed(GM, r);
    const T = P.period(GM, r);
    this.out.radius.textContent = `${Grav.grouped(r / 1000)} km`;
    this.out.height.textContent = `${Grav.grouped((r - R) / 1000)} km`;
    this.out.speed.textContent = `${Grav.sig(v / 1000, 3)} km/s`;
    this.out.period.textContent = Grav.duration(T);
    this.out.laps.textContent = 86400 / T >= 1 ? `${Grav.sig(86400 / T, 3)} a day` : `once in ${Grav.sig(T / 86400, 3)} days`;

    let pressed = null;
    this.el.querySelectorAll("[data-radius]").forEach((b) => {
      const on = Math.abs(Number(b.dataset.radius) * 1000 - r) / r < 0.002;
      b.setAttribute("aria-pressed", String(on));
      if (on) pressed = b;
    });
    this.note.textContent = pressed ? pressed.dataset.note : "";
  };

  OrbitCalc.prototype.loop = function () {
    if (this.running || !this.visible) return;
    this.running = true;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // Same speed-up of time for every orbit: one ISS lap in LAP_ISS seconds.
      const warp = P.period(GM, C.R_E + C.h_ISS) / LAP_ISS;
      if (!Grav.reduceMotion()) this.angle -= (2 * Math.PI / P.period(GM, this.r)) * warp * dt;
      this.draw();
      if (this.visible) requestAnimationFrame(tick); else this.running = false;
    };
    requestAnimationFrame(tick);
  };

  OrbitCalc.prototype.draw = function () {
    const { ctx } = this.surface;
    const { w, h } = this.surface.size();
    if (!w || !h || !this.r) return;
    const c = this.colors;
    const scale = (Math.min(w, h) / 2 - 16) / this.r; // the orbit fills the box; the Earth shrinks
    const cx = w / 2, cy = h / 2;
    ctx.clearRect(0, 0, w, h);

    // The orbit.
    ctx.beginPath();
    ctx.arc(cx, cy, this.r * scale, 0, 2 * Math.PI);
    ctx.strokeStyle = c.dist;
    ctx.setLineDash([4, 5]);
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.setLineDash([]);

    // The Earth, to scale (at least a dot).
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2, R * scale), 0, 2 * Math.PI);
    ctx.fillStyle = c.body;
    ctx.fill();
    ctx.strokeStyle = c.bodyEdge;
    ctx.lineWidth = 1;
    ctx.stroke();

    // The satellite, with its velocity (blue) and the pull on it (coral).
    const x = cx + Math.cos(this.angle) * this.r * scale;
    const y = cy - Math.sin(this.angle) * this.r * scale;
    const unit = Math.min(w, h);
    const v = P.circularSpeed(GM, this.r) / P.circularSpeed(GM, C.R_E + C.h_ISS);
    const g = Math.pow((C.R_E + C.h_ISS) / this.r, 2);
    Grav.arrow(ctx, x, y, x + Math.sin(this.angle) * unit * 0.13 * v, y + Math.cos(this.angle) * unit * 0.13 * v, c.vel, 2.25);
    Grav.arrow(ctx, x, y, x - Math.cos(this.angle) * unit * 0.1 * Math.max(g, 0.04), y + Math.sin(this.angle) * unit * 0.1 * Math.max(g, 0.04), c.force, 2.25);
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, 2 * Math.PI);
    ctx.fillStyle = c.ink;
    ctx.fill();
  };

  function start() {
    const el = document.querySelector('[data-lab="orbit-calc"]');
    if (!el) return;
    const lab = new OrbitCalc(el);
    window.GravLabs = window.GravLabs || {};
    window.GravLabs.orbitCalc = {
      set: (km) => lab.setRadius(km * 1000),
      read: () => Object.fromEntries(Object.entries(lab.out).map(([k, o]) => [k, o.textContent])),
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

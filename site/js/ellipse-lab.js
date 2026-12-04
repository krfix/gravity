/*
 * "Two pins and a loop of string" (section 1, Kepler's laws): drawing an ellipse.
 *
 * Two pins (the foci) and a pencil holding a loop of string tight. As the pencil goes round it
 * draws an ellipse; the two pieces of string from the pencil to the pins always add up to the
 * same length, 2a. A slider moves the pins apart (the eccentricity e = distance between the
 * pins ÷ 2a); the string's run 2a stays the same, so the ellipse keeps its length and gets
 * thinner. Real orbits (chips) set e from js/constants.js.
 *
 * Geometry, with the centre at the origin and the pencil at angle E (the "eccentric anomaly"):
 *   pencil (a cos E, b sin E), b = a√(1 − e²); pins at (∓ae, 0);
 *   r₁ = a(1 + e cos E), r₂ = a(1 − e cos E), so r₁ + r₂ = 2a.
 *
 * Markup: <div data-lab="ellipse"> with a canvas, input[data-role="e"], output[data-role="e-out"],
 * chips with data-orbit, outputs with data-out and p[data-role="note"].
 * Tests read window.GravLabs.ellipse.
 */
(function () {
  "use strict";

  const C = window.GRAV_CONSTANTS;
  const LAP = 7;           // seconds for the pencil to go round once
  const MKM = 1e9;         // metres in a million km
  const planet = (name) => C.planets.find((p) => p.name === name);

  /** The real orbits on the chips: their eccentricity, and a sentence worked out from the constants. */
  function orbits() {
    const halleyA = Math.pow(1986 - 1910, 2 / 3);           // AU, from T² = a³ (section 1, try it 2)
    const halleyE = 1 - C.q_Halley / halleyA;               // nearest = a(1 − e)
    const off = (p) => Grav.sig(p.a * p.e * C.AU / MKM, 3);
    const earth = planet("Earth"), mars = planet("Mars"), mercury = planet("Mercury");
    return {
      circle: { e: 0, note: "Pins together: a circle. Both pieces of string are always the same length, a." },
      Earth: { e: earth.e, note: `Earth, e = ${Grav.sig(earth.e, 3)}. At this size you couldn't tell it from a circle, but the Sun is ${off(earth)} million km from the centre.` },
      Mars: { e: mars.e, note: `Mars, e = ${Grav.sig(mars.e, 3)}. Still round to the eye; the Sun is ${off(mars)} million km off centre. This is the orbit Kepler cracked.` },
      Mercury: { e: mercury.e, note: `Mercury, e = ${Grav.sig(mercury.e, 3)}: ${Grav.sig(mercury.a * (1 - mercury.e) * C.AU / MKM, 3)} million km from the Sun at its nearest, ${Grav.sig(mercury.a * (1 + mercury.e) * C.AU / MKM, 3)} at its farthest.` },
      Halley: { e: halleyE, note: `Halley's comet, e = ${Grav.sig(halleyE, 3)}. A long thin ellipse: at its far end it is ${Grav.sig((1 + halleyE) / (1 - halleyE), 2)} times as far from the Sun as at its near end.` },
    };
  }

  function EllipseLab(el) {
    this.el = el;
    this.input = el.querySelector('[data-role="e"]');
    this.eOut = el.querySelector('[data-role="e-out"]');
    this.note = el.querySelector('[data-role="note"]');
    this.out = {};
    el.querySelectorAll("[data-out]").forEach((o) => { this.out[o.dataset.out] = o; });
    this.orbits = orbits();
    this.E = Math.PI * 0.62;  // where the pencil starts
    this.drawn = 0;           // how much of the ellipse the pencil has drawn, in radians (up to 2π)
    this.visible = true;
    this.colors = Grav.colors();
    this.surface = Grav.fitCanvas(el.querySelector("canvas"), () => this.draw());
    Grav.onThemeChange(() => { this.colors = Grav.colors(); this.draw(); });
    Grav.whenVisible(el, (v) => { this.visible = v; if (v) this.loop(); });

    this.input.addEventListener("input", () => { this.exact = null; this.restart(); });
    el.querySelectorAll("[data-orbit]").forEach((b) => b.addEventListener("click", () => this.setOrbit(b.dataset.orbit)));
    this.setE(Number(this.input.value));
  }

  EllipseLab.prototype.e = function () { return this.exact != null ? this.exact : Number(this.input.value); };

  /** Sets e exactly (a chip) and moves the slider to match. */
  EllipseLab.prototype.setE = function (e) {
    this.exact = e;
    this.input.value = String(e);
    Grav.sliderFill(this.input);
    this.restart();
  };

  EllipseLab.prototype.setOrbit = function (name) { this.setE(this.orbits[name].e); };

  EllipseLab.prototype.restart = function () {
    this.drawn = Grav.reduceMotion() ? 2 * Math.PI : 0;
    const e = this.e();
    this.eOut.textContent = `e = ${e < 0.1 && e > 0 ? Grav.sig(e, 3) : e.toFixed(2)}`;
    let note = "";
    this.el.querySelectorAll("[data-orbit]").forEach((b) => {
      const on = Math.abs(this.orbits[b.dataset.orbit].e - e) < 5e-4;
      b.setAttribute("aria-pressed", String(on));
      if (on) note = this.orbits[b.dataset.orbit].note;
    });
    this.note.textContent = note;
    this.update();
    this.draw();
  };

  /** The two distances, as multiples of a. */
  EllipseLab.prototype.distances = function () {
    const e = this.e(), c = Math.cos(this.E);
    return { r1: 1 + e * c, r2: 1 - e * c };
  };

  EllipseLab.prototype.update = function () {
    const d = this.distances();
    this.out.r1.textContent = `${d.r1.toFixed(2)} a`;
    this.out.r2.textContent = `${d.r2.toFixed(2)} a`;
    this.out.sum.textContent = `${(d.r1 + d.r2).toFixed(2)} a`;
  };

  EllipseLab.prototype.loop = function () {
    if (this.running || !this.visible) return;
    this.running = true;
    let last = performance.now(), shown = 0;
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!Grav.reduceMotion()) {
        const dE = 2 * Math.PI * dt / LAP;
        this.E += dE;
        this.drawn = Math.min(2 * Math.PI, this.drawn + dE);
        // The numbers change a few times a second, not every frame (easier to read).
        if ((shown += dt) > 0.12) { shown = 0; this.update(); }
        this.draw();
      }
      if (this.visible) requestAnimationFrame(tick); else this.running = false;
    };
    requestAnimationFrame(tick);
  };

  EllipseLab.prototype.draw = function () {
    const { ctx } = this.surface;
    const { w, h } = this.surface.size();
    if (!w || !h) return;
    const c = this.colors;
    const e = this.e();
    const a = Math.min(w / 2 - 22, h / 2 - 22);   // the same length 2a whatever e: the string doesn't change
    const b = a * Math.sqrt(1 - e * e);
    const cx = w / 2, cy = h / 2;
    const at = (E) => [cx + a * Math.cos(E), cy - b * Math.sin(E)];
    ctx.clearRect(0, 0, w, h);

    // The ellipse still to come, faintly; then what the pencil has drawn.
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(cx, cy, a, b, 0, 0, 2 * Math.PI);
    ctx.strokeStyle = c.rule; ctx.setLineDash([3, 6]); ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
    if (this.drawn > 0) {
      ctx.beginPath();
      const n = Math.max(2, Math.ceil(this.drawn / 0.02));
      for (let i = 0; i <= n; i++) {
        const [x, y] = at(this.E - this.drawn + this.drawn * i / n);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.stroke();
    }

    // The string: pencil to each pin, and the part between the pins.
    const f1 = [cx - a * e, cy], f2 = [cx + a * e, cy];
    const [px, py] = at(this.E);
    ctx.strokeStyle = c.dist; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(f1[0], f1[1]); ctx.lineTo(px, py); ctx.lineTo(f2[0], f2[1]); ctx.stroke();
    ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.moveTo(f1[0], f1[1]); ctx.lineTo(f2[0], f2[1]); ctx.stroke();
    ctx.globalAlpha = 1;

    // Labels on the two pieces, near their middles, pushed outward from the centre.
    ctx.font = "italic 18px 'Source Serif', Georgia, serif";
    ctx.fillStyle = c.dist;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const [f, label] of [[f1, "r₁"], [f2, "r₂"]]) {
      const mx = (f[0] + px) / 2, my = (f[1] + py) / 2;
      const nx = -(py - f[1]), ny = px - f[0];
      const len = Math.hypot(nx, ny) || 1;
      const side = ((mx - cx) * nx + (my - cy) * ny) >= 0 ? 1 : -1;
      if (Math.hypot(px - f[0], py - f[1]) > 36) ctx.fillText(label, mx + side * nx / len * 13, my + side * ny / len * 13);
    }

    // The pins: the Sun at one, nothing at the other.
    Grav.sun(ctx, f1[0], f1[1], 6, c.ink);
    ctx.beginPath(); ctx.arc(f2[0], f2[1], 4, 0, 2 * Math.PI);
    ctx.fillStyle = c.raised; ctx.fill(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.6; ctx.stroke();

    // The pencil.
    ctx.beginPath(); ctx.arc(px, py, 5.5, 0, 2 * Math.PI);
    ctx.fillStyle = c.ink; ctx.fill();
  };

  function start() {
    const el = document.querySelector('[data-lab="ellipse"]');
    if (!el) return;
    const lab = new EllipseLab(el);
    window.GravLabs = window.GravLabs || {};
    window.GravLabs.ellipse = {
      set: (name) => lab.setOrbit(name),
      setE: (e) => lab.setE(e),
      /** Puts the pencil at angle E and returns the readouts and the note. */
      at: (E) => { lab.E = E; lab.update(); lab.draw(); return { r1: lab.out.r1.textContent, r2: lab.out.r2.textContent, sum: lab.out.sum.textContent, note: lab.note.textContent }; },
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

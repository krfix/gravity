/*
 * Newton's cannon (section 5, Orbits).
 *
 * A cannon on a mountain as tall as the space station's orbit (420 km, drawn to scale) fires
 * horizontally. The ball moves under the Earth's pull alone (no air, no turning Earth), worked
 * out with velocity Verlet in steps of one simulated second (js/physics.js), so orbits close
 * and stay closed. The view zooms out to follow the ball, and the clock runs faster when zoomed
 * out (in proportion to size^1.5, as Kepler's third law does), so every orbit takes a few
 * seconds to watch.
 *
 * Markup: <div data-lab="cannon"> holding a .stage with a canvas, and controls named with
 * data-role attributes (speed, speed-out, fire, clear, preset, readouts, result, tag).
 * Tests drive it through window.GravLabs.cannon (fire, run, state).
 */
(function () {
  "use strict";

  const C = window.GRAV_CONSTANTS;
  const P = window.GravPhysics;

  const GM = C.GM_E;            // m³/s²
  const R = C.R_E;              // m
  const H = C.h_ISS;            // mountain height, m
  const R0 = R + H;             // launch radius
  const DT = 1;                 // simulated seconds per Verlet step
  const MOUNTAIN_HALF = 1.0 * Math.PI / 180; // half the mountain's base, as an angle at the centre
  const AIR = 100e3;            // the air's edge, for the picture only (the Kármán line)
  const ESCAPED_AT = 40 * R;    // beyond this, moving outward with energy to spare: gone
  const VIEW0 = R0 * 1.16;      // view radius showing the whole Earth and mountain
  const VIEW_MAX = 230 * R;     // how far the view may zoom out
  const BASE_WARP = 930;        // at VIEW0, one ISS lap (5,570 s) takes about 6 seconds to watch
  const MAX_STEPS = 40000;      // per frame, a safety cap
  const KEEP_OLD = 5;           // earlier shots kept as faint traces

  function Cannon(el) {
    this.el = el;
    this.canvas = el.querySelector("canvas");
    this.speedInput = el.querySelector('[data-role="speed"]');
    this.speedOut = el.querySelector('[data-role="speed-out"]');
    this.resultEl = el.querySelector('[data-role="result"]');
    this.tagEl = el.querySelector('[data-role="tag"]');
    this.out = {};
    el.querySelectorAll("[data-out]").forEach((o) => { this.out[o.dataset.out] = o; });

    this.shots = [];
    this.shot = null;
    this.view = { cx: 0, cy: R0 * 0.08, r: VIEW0 };
    this.visible = true;
    this.running = false;
    this.last = 0;
    this.colors = Grav.colors();

    this.surface = Grav.fitCanvas(this.canvas, () => this.draw());
    Grav.onThemeChange(() => { this.colors = Grav.colors(); this.draw(); });
    Grav.whenVisible(el, (v) => { this.visible = v; if (v) this.kick(); });

    this.speedInput.addEventListener("input", () => { this.showSpeed(); this.markPreset(); });
    el.querySelector('[data-role="fire"]').addEventListener("click", () => this.fire(this.speed()));
    el.querySelector('[data-role="clear"]').addEventListener("click", () => this.clear());
    el.querySelectorAll('[data-role="preset"]').forEach((b) => b.addEventListener("click", () => {
      this.speedInput.value = b.dataset.speed;
      Grav.sliderFill(this.speedInput);
      this.showSpeed();
      this.markPreset();
      this.fire(this.speed());
    }));
    this.placeTicks();
    this.showSpeed();
    this.markPreset();
    this.setResult("Choose a speed and fire. The ball leaves the cannon level with the ground.");
    this.updateReadouts();
  }

  /* ------------------------------------------------------------ controls */

  Cannon.prototype.speed = function () { return Number(this.speedInput.value) * 1000; };

  Cannon.prototype.showSpeed = function () {
    this.speedOut.textContent = `${Number(this.speedInput.value).toFixed(2)} km/s`;
  };

  Cannon.prototype.markPreset = function () {
    const v = Number(this.speedInput.value);
    this.el.querySelectorAll('[data-role="preset"]').forEach((b) => {
      b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.speed) - v) < 0.005));
    });
  };

  /** The marks under the slider sit at the speeds they name. */
  Cannon.prototype.placeTicks = function () {
    const min = Number(this.speedInput.min), max = Number(this.speedInput.max);
    this.el.querySelectorAll("[data-tick]").forEach((t) => {
      const v = Number(t.dataset.tick);
      // A range thumb's centre runs from half a thumb in from each end; 28 px thumb.
      const f = (v - min) / (max - min);
      t.style.left = `calc(14px + (100% - 28px) * ${f})`;
    });
  };

  /** The words under the controls. Only a final outcome is announced to screen readers. */
  Cannon.prototype.setResult = function (text, final = true) {
    this.resultEl.setAttribute("aria-live", final ? "polite" : "off");
    if (this.resultEl.textContent !== text) this.resultEl.textContent = text;
  };

  /* ------------------------------------------------------------ physics */

  /** Fire at speed v (m/s), horizontally, from the top of the mountain. */
  Cannon.prototype.fire = function (v) {
    if (this.shot) this.shots.push(this.shot);
    while (this.shots.length > KEEP_OLD) this.shots.shift();
    const body = P.makeBody(GM, 0, R0, v, 0);
    this.shot = {
      v0: v,
      body,
      points: [[0, R0]],
      state: "flying",
      angle: 0,            // angle swept around the Earth's centre so far (radians, positive)
      lastTheta: Math.atan2(R0, 0),
      lap: null,           // seconds for one lap, once measured
      rMax: R0, rMin: R0,
      end: null,           // where it landed
      ahead: predictBox(v), // the whole orbit, if it comes back round: the view makes room early
    };
    this.setResult("…", false);
    this.kick();
  };

  Cannon.prototype.clear = function () {
    this.shots = [];
    this.shot = null;
    this.setResult("Choose a speed and fire. The ball leaves the cannon level with the ground.");
    this.updateReadouts();
    this.kick();
  };

  /** Height allowed by the mountain at an angle phi from its peak (0 outside its base). */
  function mountainTop(phi) {
    const a = Math.abs(phi);
    return a < MOUNTAIN_HALF ? H * (1 - a / MOUNTAIN_HALF) : 0;
  }

  /** Advance the current shot by `seconds` of simulated time. */
  Cannon.prototype.advance = function (seconds) {
    const s = this.shot;
    if (!s || s.state === "landed" || s.state === "escaped") return;
    const b = s.body;
    let steps = Math.min(MAX_STEPS, Math.max(1, Math.round(seconds / DT)));
    while (steps-- > 0) {
      P.step(b, DT);
      const r = Math.hypot(b.x, b.y);
      s.rMax = Math.max(s.rMax, r);
      s.rMin = Math.min(s.rMin, r);

      // Angle swept around the centre (the ball goes clockwise, so theta decreases).
      const theta = Math.atan2(b.y, b.x);
      let d = s.lastTheta - theta;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      const before = s.angle;
      s.angle += d;
      s.lastTheta = theta;

      // One full lap: time it, interpolating within the last step.
      if (s.lap === null && s.angle >= 2 * Math.PI) {
        const f = (2 * Math.PI - before) / (s.angle - before);
        s.lap = b.t - DT + f * DT;
        s.state = "orbit";
      }

      // Hit the ground, or the mountainside.
      const phi = Math.PI / 2 - theta; // angle from the peak, positive to the east
      const ground = R + mountainTop(((phi + Math.PI) % (2 * Math.PI)) - Math.PI);
      if (b.t > DT && r <= ground) {
        const k = ground / r;
        s.end = [b.x * k, b.y * k];
        b.x = s.end[0]; b.y = s.end[1];
        s.points.push(s.end);
        s.state = "landed";
        s.onMountain = ground > R + 1;
        break;
      }

      // Gone for good.
      if (r > ESCAPED_AT && P.energy(b) >= 0 && b.x * b.vx + b.y * b.vy > 0) {
        s.state = "escaped";
        s.points.push([b.x, b.y]);
        break;
      }

      // Keep a point every ~20 km near the Earth (coarser far away); a closed orbit needs one lap.
      if (s.lap === null) {
        const lp = s.points[s.points.length - 1];
        if (Math.hypot(b.x - lp[0], b.y - lp[1]) > Math.max(20e3, 0.003 * r)) s.points.push([b.x, b.y]);
      }
    }
  };

  /* ------------------------------------------------------------ animation */

  Cannon.prototype.kick = function () {
    if (this.running || !this.visible) { this.draw(); return; }
    this.running = true;
    this.last = performance.now();
    requestAnimationFrame((t) => this.frame(t));
  };

  Cannon.prototype.frame = function (now) {
    const dtReal = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;

    if (this.shot && (this.shot.state === "flying" || this.shot.state === "orbit")) {
      this.advance(this.warp() * dtReal);
    }
    const easing = this.follow(dtReal);
    this.draw();
    this.updateReadouts();
    this.describe();

    const busy = this.shot && (this.shot.state === "flying" || this.shot.state === "orbit");
    if (this.visible && (busy || easing)) requestAnimationFrame((t) => this.frame(t));
    else this.running = false;
  };

  /** Simulated seconds per real second: bigger when zoomed out, as orbit times grow (∝ size^1.5). */
  Cannon.prototype.warp = function () {
    return BASE_WARP * Math.pow(this.view.r / VIEW0, 1.5);
  };

  /** Ease the view towards one that holds the Earth, the ball and its path. Returns true while moving. */
  Cannon.prototype.follow = function (dtReal) {
    let minX = -VIEW0, maxX = VIEW0, minY = -VIEW0 * 0.98, maxY = VIEW0 * 1.14;
    const s = this.shot;
    if (s) {
      const pts = s.points;
      for (let i = 0; i < pts.length; i += Math.max(1, pts.length >> 9)) {
        const p = pts[i];
        if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
      }
      const b = s.body;
      // A shot that won't come back: also make room for where it will be half a second from now,
      // so it never runs out of the picture. (A returning shot's whole orbit is in s.ahead.)
      const look = s.state === "landed" || s.ahead || s.v0 <= P.circularSpeed(GM, R0) ? 0 : this.warp() * 0.5;
      for (const [x, y] of [[b.x, b.y], [b.x + b.vx * look, b.y + b.vy * look]]) {
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      }
      if (s.ahead && s.state !== "landed") {
        minX = Math.min(minX, s.ahead.minX); maxX = Math.max(maxX, s.ahead.maxX);
        minY = Math.min(minY, s.ahead.minY); maxY = Math.max(maxY, s.ahead.maxY);
      }
    }
    const tx = (minX + maxX) / 2, ty = (minY + maxY) / 2;
    const { w, h } = this.surface.size();
    const aspect = w / Math.max(1, h);
    // The view's radius is half its height; its half-width is that times the aspect ratio.
    let tr = Math.max((maxX - minX) / 2 / aspect, (maxY - minY) / 2) * 1.08;
    tr = Math.min(VIEW_MAX, Math.max(VIEW0, tr));
    const k = 1 - Math.exp(-dtReal * 3.2);
    const v = this.view;
    v.cx += (tx - v.cx) * k;
    v.cy += (ty - v.cy) * k;
    v.r += (tr - v.r) * k;
    return Math.abs(tr - v.r) / tr > 0.002 || Math.hypot(tx - v.cx, ty - v.cy) / tr > 0.002;
  };

  /* ------------------------------------------------------------ drawing */

  Cannon.prototype.draw = function () {
    const { ctx } = this.surface;
    const { w, h } = this.surface.size();
    if (!w || !h) return;
    const c = this.colors;
    const v = this.view;
    const scale = h / 2 / v.r; // pixels per metre (the view's radius fills half the height)
    const X = (x) => w / 2 + (x - v.cx) * scale;
    const Y = (y) => h / 2 - (y - v.cy) * scale;

    ctx.clearRect(0, 0, w, h);

    // The air (to 100 km), faint: the mountain pokes out of it.
    ctx.beginPath();
    ctx.arc(X(0), Y(0), (R + AIR) * scale, 0, 2 * Math.PI);
    ctx.fillStyle = withAlpha(c.vel, 0.08);
    ctx.fill();

    // The Earth.
    ctx.beginPath();
    ctx.arc(X(0), Y(0), R * scale, 0, 2 * Math.PI);
    ctx.fillStyle = c.body;
    ctx.fill();
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = c.bodyEdge;
    ctx.stroke();

    // The mountain, to scale.
    ctx.beginPath();
    const n = 24;
    for (let i = 0; i <= n; i++) {
      const phi = -MOUNTAIN_HALF + (2 * MOUNTAIN_HALF * i) / n;
      const rr = R + mountainTop(phi);
      const x = rr * Math.sin(phi), y = rr * Math.cos(phi);
      if (i === 0) ctx.moveTo(X(x), Y(y)); else ctx.lineTo(X(x), Y(y));
    }
    ctx.closePath();
    ctx.fillStyle = withAlpha(c.soft, 0.55);
    ctx.fill();
    ctx.strokeStyle = c.soft;
    ctx.lineWidth = 1;
    ctx.stroke();

    // The cannon on top: a few pixels, whatever the zoom.
    const px = X(0), py = Y(R0);
    const cs = Math.max(3, Math.min(9, 420e3 * scale * 0.06));
    ctx.fillStyle = c.ink;
    ctx.fillRect(px - cs * 0.6, py - cs * 0.55, cs * 2.2, cs * 0.9);

    // Earlier shots, faint.
    for (const s of this.shots) this.trace(s, withAlpha(c.ink, 0.22), 1.25, X, Y);

    const s = this.shot;
    if (s) {
      this.trace(s, withAlpha(c.ink, 0.8), 2, X, Y);
      const b = s.body;
      if (s.state === "landed") {
        cross(ctx, X(b.x), Y(b.y), 5, c.force);
      } else {
        // The pull of gravity (coral) towards the centre, ∝ 1/r²; the velocity (blue) along the path.
        const r = Math.hypot(b.x, b.y);
        const unit = Math.min(w, h);
        // (At least 7 px, so its direction shows even far out, where the pull is truly tiny.)
        const fLen = Math.max(7, unit * 0.1 * (R0 * R0) / (r * r));
        const vLen = unit * 0.14 * Math.hypot(b.vx, b.vy) / 7660;
        const bx = X(b.x), by = Y(b.y);
        if (s.state !== "escaped") Grav.arrow(ctx, bx, by, bx - (b.x / r) * fLen, by + (b.y / r) * fLen, c.force, 2.5);
        const sp = Math.hypot(b.vx, b.vy) || 1;
        Grav.arrow(ctx, bx, by, bx + (b.vx / sp) * vLen, by - (b.vy / sp) * vLen, c.vel, 2.5);
        ctx.beginPath();
        ctx.arc(bx, by, 4.5, 0, 2 * Math.PI);
        ctx.fillStyle = c.ink;
        ctx.fill();
      }
    }

    this.scaleBar(ctx, w, h, scale, c);
  };

  /** Draws a shot's path. */
  Cannon.prototype.trace = function (s, color, width, X, Y) {
    const { ctx } = this.surface;
    const pts = s.points;
    if (pts.length < 2 && !s.body) return;
    ctx.beginPath();
    ctx.moveTo(X(pts[0][0]), Y(pts[0][1]));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(X(pts[i][0]), Y(pts[i][1]));
    if (s.lap === null && s.state !== "landed") ctx.lineTo(X(s.body.x), Y(s.body.y));
    if (s.lap !== null) ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.stroke();
  };

  /** A scale bar in round kilometres, bottom right. */
  Cannon.prototype.scaleBar = function (ctx, w, h, scale, c) {
    const target = Math.min(w * 0.28, 120) / scale; // metres
    const p = Math.pow(10, Math.floor(Math.log10(target)));
    const nice = [1, 2, 5].map((m) => m * p).filter((m) => m <= target).pop() || p;
    const len = nice * scale;
    const x1 = w - 14, x0 = x1 - len, y = h - 16;
    ctx.strokeStyle = c.muted;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x0, y - 4); ctx.lineTo(x0, y); ctx.lineTo(x1, y); ctx.lineTo(x1, y - 4);
    ctx.stroke();
    ctx.font = "500 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.textAlign = "right";
    // A halo in the background colour keeps the label readable over a path.
    ctx.lineWidth = 4;
    ctx.strokeStyle = c.sunk;
    ctx.strokeText(`${Grav.grouped(nice / 1000)} km`, x1, y - 7);
    ctx.fillStyle = c.muted;
    ctx.fillText(`${Grav.grouped(nice / 1000)} km`, x1, y - 7);
  };

  /* ------------------------------------------------------------ words and numbers */

  Cannon.prototype.updateReadouts = function () {
    const s = this.shot;
    const o = this.out;
    if (!s) {
      o.speed.textContent = "—"; o.height.textContent = "—"; o.time.textContent = "—";
      this.tagEl.textContent = "";
      return;
    }
    const b = s.body;
    const r = Math.hypot(b.x, b.y);
    o.speed.textContent = `${(Math.hypot(b.vx, b.vy) / 1000).toFixed(2)} km/s`;
    o.height.textContent = `${Grav.grouped(Math.max(0, r - R) / 1000)} km`;
    o.time.textContent = b.t < 5400 ? `${Math.floor(b.t / 60)} min` : Grav.duration(b.t);
    const warp = this.warp();
    this.tagEl.textContent = s.state === "landed" || s.state === "escaped"
      ? "" : `time ×${Grav.grouped(Number(warp.toPrecision(2)))}`;
  };

  /** Says in words what just happened. */
  Cannon.prototype.describe = function () {
    const s = this.shot;
    if (!s) return;
    const b = s.body;
    const vKm = (s.v0 / 1000).toFixed(2);
    if (s.state === "landed") {
      const where = s.onMountain ? "on the mountainside" : `${Grav.grouped(R * s.angle / 1000)} km away`;
      this.setResult(`At ${vKm} km/s it falls back to the ground ${where}, after ${Grav.duration(b.t)}.`);
    } else if (s.state === "orbit") {
      const round = (s.rMax - s.rMin) / s.rMax < 0.002;
      const shape = round
        ? "A circle: it stays at the same height all the way round."
        : `An ellipse: it swings out to ${Grav.grouped((s.rMax - R) / 1000)} km above the ground and comes back.`;
      this.setResult(`At ${vKm} km/s it never lands. ${shape} One lap takes ${Grav.duration(s.lap)}.`);
    } else if (s.state === "escaped") {
      const vInf = Math.sqrt(Math.max(0, 2 * P.energy(b)));
      this.setResult(`At ${vKm} km/s it escapes. Gravity slows it, but never enough to turn it back: far away it is still going ${(vInf / 1000).toFixed(1)} km/s.`);
    } else {
      const r = Math.hypot(b.x, b.y);
      const out = b.x * b.vx + b.y * b.vy > 0;
      this.setResult(out ? `Climbing: ${Grav.grouped((r - R) / 1000)} km up…` : "Falling…", false);
    }
  };

  /* ------------------------------------------------------------ helpers */

  /**
   * The box around the whole orbit for a launch at speed v, if the ball comes back round
   * (faster than a circle, slower than escape). Launched level from r0, r0 is its nearest point,
   * so the orbit's long axis is vertical: it reaches 2a − r0 on the far side, and is 2b wide.
   */
  function predictBox(v) {
    const E = v * v / 2 - GM / R0;
    if (E >= 0 || v <= P.circularSpeed(GM, R0)) return null;
    const a = -GM / (2 * E);
    const rFar = 2 * a - R0;
    const e = (rFar - R0) / (rFar + R0);
    const b = a * Math.sqrt(1 - e * e);
    return { minX: -b, maxX: b, minY: -rFar, maxY: R0 };
  }

  function withAlpha(color, a) {
    if (color.startsWith("#") && color.length === 7) {
      const n = parseInt(color.slice(1), 16);
      return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
    }
    return color;
  }

  function cross(ctx, x, y, s, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s);
    ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s);
    ctx.stroke();
    ctx.restore();
  }

  /* ------------------------------------------------------------ start */

  function start() {
    const el = document.querySelector('[data-lab="cannon"]');
    if (!el) return;
    const lab = new Cannon(el);
    window.GravLabs = window.GravLabs || {};
    // For the automated tests: fire, run a stretch of simulated time at once, read the outcome.
    window.GravLabs.cannon = {
      fire: (kms) => lab.fire(kms * 1000),
      run: (seconds) => { lab.advance(seconds); lab.describe(); lab.updateReadouts(); lab.draw(); },
      state: () => {
        const s = lab.shot;
        return s && { state: s.state, lap: s.lap, rMax: s.rMax, rMin: s.rMin, t: s.body.t, angle: s.angle, energy: P.energy(s.body), result: lab.resultEl.textContent };
      },
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

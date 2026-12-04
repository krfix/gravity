/*
 * What every page shares: the light/dark switch, formulas (KaTeX), the gentle reveal of
 * steps, the reading-progress line, offline support, and small helpers for the drawings.
 *
 * Plain script, loaded with `defer` after katex.min.js and auto-render.min.js.
 * Defines globalThis.Grav.
 */
(function () {
  "use strict";

  const root = document.documentElement;
  const THEME_KEY = "grav-theme";
  const themeListeners = [];
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------ theme */

  /** "light" or "dark": the reader's choice, otherwise the device's. */
  function theme() {
    const chosen = root.getAttribute("data-theme");
    if (chosen === "light" || chosen === "dark") return chosen;
    return darkQuery.matches ? "dark" : "light";
  }

  function setTheme(t) {
    root.setAttribute("data-theme", t);
    try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* private mode: just this visit */ }
    themeChanged();
  }

  function themeChanged() {
    const btn = document.querySelector("[data-theme-toggle]");
    if (btn) {
      const next = theme() === "dark" ? "light" : "dark";
      btn.setAttribute("aria-label", `Switch to ${next} mode`);
      btn.setAttribute("title", `Switch to ${next} mode`);
      btn.dataset.current = theme();
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", getComputedStyle(root).getPropertyValue("--bg").trim());
    for (const fn of themeListeners) fn(theme());
  }

  darkQuery.addEventListener("change", themeChanged);

  /** Call fn whenever the look changes (drawings re-read their colours). */
  function onThemeChange(fn) { themeListeners.push(fn); }

  /** The drawing colours of the current theme, read from the CSS variables. */
  function colors() {
    const s = getComputedStyle(root);
    const v = (n) => s.getPropertyValue(n).trim();
    return {
      bg: v("--bg"), raised: v("--bg-raised"), sunk: v("--bg-sunk"),
      ink: v("--ink"), soft: v("--ink-soft"), muted: v("--muted"),
      rule: v("--rule"), ruleStrong: v("--rule-strong"),
      body: v("--body-fill"), bodyEdge: v("--body-edge"),
      force: v("--force"), vel: v("--vel"), acc: v("--acc"),
      mass: v("--mass"), dist: v("--dist"), area: v("--area"),
    };
  }

  /* ------------------------------------------------------------ formulas */

  /*
   * Colour macros, so a quantity has the same colour in every formula as in the drawings:
   *   \qF{F} force   \qv{v} velocity   \qa{a} acceleration
   *   \qm{M} mass    \qr{r} distance   \qA{A} area
   * \chk{key}{7.66} shows 7.66 (marked data-check="key"); the automated check
   * (tests/check_answers.mjs) recalculates the answer and fails if the number shown is wrong.
   * \unit{km/s} writes a unit with the right thin space.
   */
  const MACROS = {
    "\\qF": "\\htmlClass{q-force}{#1}",
    "\\qv": "\\htmlClass{q-vel}{#1}",
    "\\qa": "\\htmlClass{q-acc}{#1}",
    "\\qm": "\\htmlClass{q-mass}{#1}",
    "\\qr": "\\htmlClass{q-dist}{#1}",
    "\\qA": "\\htmlClass{q-area}{#1}",
    "\\chk": "\\htmlData{check=#1}{#2}",
    "\\unit": "\\,\\mathrm{#1}",
  };

  function renderMath(el) {
    if (typeof renderMathInElement !== "function") return;
    renderMathInElement(el, {
      delimiters: [
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false },
      ],
      macros: MACROS,
      trust: (ctx) => ctx.command === "\\htmlClass" || ctx.command === "\\htmlData",
      strict: false,
      throwOnError: false,
      ignoredClasses: ["no-math"],
    });
  }

  /* ------------------------------------------------------------ numbers */

  /** 1234567.8 → "1,234,568" (rounded to whole numbers unless digits given). */
  function grouped(x, digits = 0) {
    return x.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  /** x to n significant figures, as plain text with thousands separators (no exponents). */
  function sig(x, n) {
    if (x === 0 || !isFinite(x)) return String(x);
    const p = Math.floor(Math.log10(Math.abs(x)));
    const digits = Math.max(0, n - 1 - p);
    const r = Number(x.toPrecision(n));
    return grouped(r, digits);
  }

  /** A duration in seconds, in the friendliest unit. */
  function duration(s) {
    const min = s / 60, h = s / 3600, d = s / 86400;
    if (min < 120) return `${sig(min, 3)} min`;
    if (h < 72) return `${sig(h, 3)} hours`;
    return `${sig(d, 3)} days`;
  }

  /* ------------------------------------------------------------ drawings */

  /**
   * Keeps a canvas sharp at the screen's pixel density and the size of its box.
   * draw(ctx, width, height) is called with CSS pixel units after each resize.
   */
  function fitCanvas(canvas, draw) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    function resize() {
      const box = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      w = box.width; h = box.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(ctx, w, h);
    }
    // The observer also reports the first size, after the caller has finished setting up.
    new ResizeObserver(resize).observe(canvas);
    return { ctx, size: () => ({ w, h }), redraw: () => draw(ctx, w, h) };
  }

  /** An arrow from (x1,y1) to (x2,y2), with a head scaled to the line width. */
  function arrow(ctx, x1, y1, x2, y2, color, width = 2.5) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 1) return;
    const head = Math.min(len * 0.45, 5 + width * 2.6);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = width; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - Math.cos(ang) * head * 0.6, y2 - Math.sin(ang) * head * 0.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
    ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /** The Sun in a drawing: a disc with eight short rays (a shape, not a colour: colours mean quantities). */
  function sun(ctx, x, y, r, color) {
    ctx.save();
    ctx.fillStyle = color; ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, r * 0.22); ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill();
    for (let k = 0; k < 8; k++) {
      const t = k * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(t) * r * 1.6, y + Math.sin(t) * r * 1.6);
      ctx.lineTo(x + Math.cos(t) * r * 2.15, y + Math.sin(t) * r * 2.15);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Runs fn(isVisible) when an element comes into or leaves view (simulations pause off screen). */
  function whenVisible(el, fn) {
    if (!("IntersectionObserver" in window)) { fn(true); return; }
    new IntersectionObserver((entries) => { for (const e of entries) fn(e.isIntersecting); }, { threshold: 0.05 }).observe(el);
  }

  /** Paints a range slider's filled part (Safari and Chrome have no built-in fill). */
  function sliderFill(input) {
    const p = (input.value - input.min) / (input.max - input.min) * 100;
    input.style.setProperty("--fill", `${p}%`);
  }

  /* ------------------------------------------------------------ page start */

  function start() {
    root.classList.add("js");

    const toggle = document.querySelector("[data-theme-toggle]");
    if (toggle) toggle.addEventListener("click", () => setTheme(theme() === "dark" ? "light" : "dark"));
    themeChanged();

    renderMath(document.body);
    document.querySelectorAll(".math-pending").forEach((el) => el.classList.remove("math-pending"));

    // Steps arrive gently as they scroll into view (not under Reduce Motion or automated testing).
    const steps = document.querySelectorAll(".step");
    if (!reduceMotion.matches && !navigator.webdriver && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) if (e.isIntersecting) { e.target.classList.add("seen"); io.unobserve(e.target); }
      }, { rootMargin: "0px 0px -8% 0px" });
      steps.forEach((s, i) => { if (i > 0) { s.classList.add("reveal"); io.observe(s); } });
    }

    // A thin line at the top shows how far through the page you are.
    const bar = document.querySelector(".progress");
    if (bar) {
      const update = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.setProperty("--p", max > 0 ? Math.min(1, window.scrollY / max) : 0);
      };
      window.addEventListener("scroll", update, { passive: true });
      update();
    }

    document.querySelectorAll('input[type="range"]').forEach((r) => {
      sliderFill(r);
      r.addEventListener("input", () => sliderFill(r));
    });

    // Offline: keep the site on this device once it has loaded (only over http/https).
    if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !navigator.webdriver) {
      const sw = document.querySelector('meta[name="grav-sw"]');
      if (sw) navigator.serviceWorker.register(sw.content).catch(() => { /* fine: online only */ });
    }
  }

  window.Grav = Object.freeze({
    theme, onThemeChange, colors, renderMath, grouped, sig, duration,
    fitCanvas, arrow, sun, whenVisible, sliderFill,
    reduceMotion: () => reduceMotion.matches,
    C: window.GRAV_CONSTANTS,
    P: window.GravPhysics,
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

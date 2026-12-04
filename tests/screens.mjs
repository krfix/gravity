/*
 * Opens every page in Chromium, as an iPhone and as a desktop, in light and dark, and checks:
 * no errors, every formula drawn, nothing wider than the screen, touch targets big enough;
 * then drives the cannon and the orbit calculator and compares what they say with the
 * independent calculation in tests/answers.mjs. Screenshots go to test-output/.
 *
 *   NODE_PATH="$(npm root -g)" node tests/screens.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { ROOT } from "./constants.mjs";
import { LIVE } from "./answers.mjs";
import { serve } from "./serve.mjs";

const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");
const OUT = path.join(ROOT, "test-output");
fs.mkdirSync(OUT, { recursive: true });

const server = await serve(8123);
const BASE = "http://localhost:8123/";
const browser = await chromium.launch();
const failures = [];
const fail = (m) => failures.push(m);
const pages = fs.readdirSync(path.join(ROOT, "site")).filter((f) => f.endsWith(".html"));

const SETUPS = [
  { name: "phone", options: { ...devices["iPhone 13"] } },
  { name: "small", options: { ...devices["iPhone SE"] } },
  { name: "desktop", options: { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 } },
];

/** "92.8 min" etc., the way the site writes a duration (3 significant figures). */
function sig(x, n) {
  const d = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(x))));
  return Number(x.toPrecision(n)).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}
function duration(s) {
  const min = s / 60, h = s / 3600, d = s / 86400;
  if (min < 120) return `${sig(min, 3)} min`;
  if (h < 72) return `${sig(h, 3)} hours`;
  return `${sig(d, 3)} days`;
}

for (const setup of SETUPS) {
  for (const scheme of ["light", "dark"]) {
    const ctx = await browser.newContext({ ...setup.options, colorScheme: scheme, reducedMotion: "no-preference" });
    for (const file of pages) {
      const page = await ctx.newPage();
      const errors = [];
      page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.goto(BASE + file, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const where = `${file} (${setup.name}, ${scheme})`;

      if (errors.length) fail(`${where}: errors: ${errors.join(" | ")}`);
      const report = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const out = { katexErrors: document.querySelectorAll(".katex-error").length, rawTex: 0, wide: [], small: [], pending: 0 };
        out.pending = document.querySelectorAll(".math-pending").length;
        // Unrendered TeX left in the text.
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        // (KaTeX keeps the TeX source in a hidden copy for screen readers: not on screen.)
        while (walker.nextNode()) {
          if (walker.currentNode.parentElement.closest(".katex-mathml")) continue;
          if (/\\\(|\\\[|\\chk|\\frac/.test(walker.currentNode.nodeValue)) out.rawTex++;
        }
        if (document.documentElement.scrollWidth > vw + 1) out.wide.push(`page is ${document.documentElement.scrollWidth}px wide`);
        for (const el of document.querySelectorAll("main *, header *")) {
          if (el.closest(".katex-display, .katex-mathml, .table-wrap, svg")) continue;
          const r = el.getBoundingClientRect();
          if (r.width && (r.right > vw + 1 || r.left < -1)) out.wide.push(`${el.tagName.toLowerCase()}.${el.className} (${Math.round(r.left)}–${Math.round(r.right)})`);
        }
        out.mathWide = [...document.querySelectorAll(".katex-display")].filter((d) => d.scrollWidth > d.clientWidth + 2)
          .map((d) => `${d.querySelector("annotation")?.textContent.slice(0, 50)}… (${d.scrollWidth} > ${d.clientWidth}px)`);
        for (const el of document.querySelectorAll("button, summary, input[type=range], .header-links a")) {
          const r = el.getBoundingClientRect();
          if (r.width && (r.height < 40 || r.width < 40)) out.small.push(`${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 20)}" ${Math.round(r.width)}×${Math.round(r.height)}`);
        }
        return out;
      });
      if (report.katexErrors) fail(`${where}: ${report.katexErrors} formula(s) failed to draw`);
      if (report.rawTex) fail(`${where}: ${report.rawTex} piece(s) of raw TeX left on screen`);
      if (report.pending) fail(`${where}: ${report.pending} formula block(s) still hidden`);
      if (report.wide.length) fail(`${where}: wider than the screen: ${report.wide.slice(0, 5).join("; ")}`);
      if (report.mathWide.length && setup.name === "phone") fail(`${where}: formulas wider than the screen (they scroll): ${report.mathWide.join("; ")}`);
      if (report.small.length && setup.name !== "desktop") fail(`${where}: small touch targets: ${report.small.slice(0, 5).join("; ")}`);

      // Open every hidden answer, so the screenshots show them too.
      await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));

      if (file === "orbits.html" && scheme === "light" && setup.name === "phone") await labChecks(page, where);
      if (file === "kepler.html" && scheme === "light" && setup.name === "phone") await keplerChecks(page, where);
      if (file === "kepler.html") {
        await page.locator('[data-lab="ellipse"] [data-orbit="Mars"]').click();
        await page.locator('[data-lab="ellipse"]').scrollIntoViewIfNeeded();
        await page.waitForTimeout(3000);
        await page.locator('[data-lab="ellipse"]').screenshot({ path: path.join(OUT, `ellipse-${setup.name}-${scheme}.png`) });
        await page.locator('[data-lab="areas"] [data-orbit="comet"]').click();
        await page.locator('[data-lab="areas"]').scrollIntoViewIfNeeded();
        await page.waitForTimeout(9000);
        await page.locator('[data-lab="areas"]').screenshot({ path: path.join(OUT, `areas-${setup.name}-${scheme}.png`) });
      }
      if (file === "orbits.html") {
        // Fire a shot the reader's way (tap a chip) and let it fly, for the screenshot.
        await page.locator('[data-role="preset"][data-speed="9.5"]').scrollIntoViewIfNeeded();
        await page.locator('[data-role="preset"][data-speed="9.5"]').tap?.().catch(() => {});
        await page.locator('[data-role="preset"][data-speed="9.5"]').click();
        await page.waitForTimeout(4500);
        await page.locator('[data-lab="cannon"]').screenshot({ path: path.join(OUT, `cannon-${setup.name}-${scheme}.png`) });
        await page.locator('[data-lab="orbit-calc"]').scrollIntoViewIfNeeded();
        await page.waitForTimeout(400);
        await page.locator('[data-lab="orbit-calc"]').screenshot({ path: path.join(OUT, `calc-${setup.name}-${scheme}.png`) });
      }
      await page.screenshot({ path: path.join(OUT, `${file.replace(".html", "")}-${setup.name}-${scheme}.png`), fullPage: true });
      await page.close();
    }
    await ctx.close();
  }
}

/** Section 1's two pictures must agree with the geometry and with Kepler's second law. */
async function keplerChecks(page, where) {
  const has = (text, x, n) => text.includes(sig(x, n));
  // Two pins and a string: r₁ + r₂ = 2a wherever the pencil is; each real orbit's sentence.
  for (const [name, want] of Object.entries(LIVE.ellipse)) {
    await page.evaluate((n) => GravLabs.ellipse.set(n), name);
    for (const E of [0, 1, 2.5, 4]) {
      const got = await page.evaluate((x) => GravLabs.ellipse.at(x), E);
      const r1 = 1 + want.e * Math.cos(E), r2 = 1 - want.e * Math.cos(E);
      if (got.r1 !== `${r1.toFixed(2)} a` || got.r2 !== `${r2.toFixed(2)} a` || got.sum !== "2.00 a")
        fail(`${where}: string at ${name}, E = ${E}: ${got.r1}, ${got.r2}, ${got.sum}; should be ${r1.toFixed(2)}, ${r2.toFixed(2)}, 2.00`);
      if (!has(got.note, want.e, 3)) fail(`${where}: ${name}'s note doesn't give e = ${sig(want.e, 3)}: "${got.note}"`);
      if (want.offMkm && !has(got.note, want.offMkm, 3)) fail(`${where}: ${name}'s note should say ${sig(want.offMkm, 3)} million km: "${got.note}"`);
      if (want.nearMkm && !(has(got.note, want.nearMkm, 3) && has(got.note, want.farMkm, 3))) fail(`${where}: Mercury's note: "${got.note}"`);
      if (want.ratio && !has(got.note, want.ratio, 2)) fail(`${where}: Halley's note should say ${sig(want.ratio, 2)} times: "${got.note}"`);
    }
  }
  // Equal areas: one lap of each preset; every month 1/12 of the ellipse, and back at the start.
  for (const [name, e] of Object.entries(LIVE.areas)) {
    const got = await page.evaluate((n) => { GravLabs.areas.set(n); return GravLabs.areas.lap(); }, name);
    const worst = Math.max(...got.shares.map((x) => Math.abs(x * 12 - 1)));
    if (got.shares.length !== 12 || worst > 1e-3) fail(`${where}: equal areas at ${name}: ${got.shares.length} months, off by up to ${(worst * 100).toFixed(3)} %`);
    if (got.back > 1e-3) fail(`${where}: equal areas at ${name}: not back at the start after a year (${got.back})`);
    if (got.area !== "8.33% of all") fail(`${where}: equal areas at ${name} shows "${got.area}"`);
    if (!has(got.note, (1 + e) / (1 - e), 3)) fail(`${where}: equal areas note for ${name}: "${got.note}", ratio should be ${sig((1 + e) / (1 - e), 3)}`);
  }
}

/** The interactive pieces must agree with the independent calculation. */
async function labChecks(page, where) {
  // Orbit calculator: each real orbit.
  for (const o of LIVE.orbitCalc) {
    const got = await page.evaluate((km) => { GravLabs.orbitCalc.set(km); return GravLabs.orbitCalc.read(); }, o.km);
    const wantSpeed = `${sig(o.speed, 3)} km/s`;
    const wantPeriod = duration(o.periodS);
    if (got.speed !== wantSpeed) fail(`${where}: calculator at ${o.km} km shows speed ${got.speed}, should be ${wantSpeed}`);
    if (got.period !== wantPeriod) fail(`${where}: calculator at ${o.km} km shows one lap ${got.period}, should be ${wantPeriod}`);
  }
  // Cannon: circle, falling back, escaping, and the ellipse just under escape speed.
  const run = (kms, seconds) => page.evaluate(([v, s]) => {
    GravLabs.cannon.fire(v);
    for (let t = 0; t < s && !["landed", "escaped"].includes(GravLabs.cannon.state().state); t += 20000) {
      GravLabs.cannon.run(20000);
      const st = GravLabs.cannon.state();
      if (st.lap !== null) break;
    }
    return GravLabs.cannon.state();
  }, [kms, seconds]);

  const circle = await run(7.66, 20000);
  const T = LIVE.cannon.circleLapS;
  if (circle.state !== "orbit" || Math.abs(circle.lap - T) / T > 1e-3) fail(`${where}: cannon at 7.66 km/s: ${circle.state}, lap ${circle.lap} s, should orbit in ${T.toFixed(0)} s`);
  if (!circle.result.includes(duration(T)) || !circle.result.includes("circle")) fail(`${where}: cannon at 7.66 says "${circle.result}"`);

  const fall = await run(5, 20000);
  if (fall.state !== "landed") fail(`${where}: cannon at 5 km/s: ${fall.state}, should land`);

  const esc = await run(11.5, 3e6);
  if (esc.state !== "escaped") fail(`${where}: cannon at 11.5 km/s: ${esc.state}, should escape`);

  const ell = await run(10.7, 2e7);
  if (ell.state !== "orbit") fail(`${where}: cannon at 10.7 km/s: ${ell.state}, should come back round (escape is ${LIVE.cannon.escapeKms.toFixed(2)})`);
  await page.evaluate(() => document.querySelector('[data-role="clear"]').click());
}

await browser.close();
server.close();
if (failures.length) { console.error(`Screens: ${failures.length} problem(s)\n  ` + failures.join("\n  ")); process.exit(1); }
console.log(`Screens: ${pages.length} pages × ${SETUPS.length} screens × light and dark all fine; interactive pieces agree with the calculation. Screenshots in test-output/.`);

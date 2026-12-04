/*
 * Offline: load the site once, cut the network, and check that every page still opens with its
 * formulas and simulations working.
 *
 *   NODE_PATH="$(npm root -g)" node tests/offline_test.mjs
 */
import { createRequire } from "node:module";
import { serve } from "./serve.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const server = await serve(8125);
const browser = await chromium.launch();
const ctx = await browser.newContext();
// The site skips its offline worker under automation; pretend to be a person here.
await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }));
const page = await ctx.newPage();
await page.goto("http://localhost:8125/", { waitUntil: "networkidle" });
await page.evaluate(() => navigator.serviceWorker.ready);
await page.reload({ waitUntil: "networkidle" });
await ctx.setOffline(true);
const failures = [];
for (const p of ["", "kepler.html", "orbits.html", "constants.html"]) {
  const errors = [];
  page.removeAllListeners("pageerror");
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("http://localhost:8125/" + p, { waitUntil: "load" });
  await page.waitForTimeout(400);
  const ok = await page.evaluate(() => ({
    title: document.title,
    katex: document.querySelectorAll(".katex").length,
    errors: document.querySelectorAll(".katex-error").length,
    labs: typeof window.GravLabs === "object" ? Object.keys(window.GravLabs).length : 0,
  }));
  if (!ok.title || ok.errors || errors.length) failures.push(`${p || "index"} offline: ${JSON.stringify(ok)} ${errors.join(" ")}`);
  if (p === "orbits.html" && (ok.katex < 50 || ok.labs !== 2)) failures.push(`orbits offline: ${JSON.stringify(ok)}`);
  if (p === "kepler.html" && (ok.katex < 40 || ok.labs !== 2)) failures.push(`kepler offline: ${JSON.stringify(ok)}`);
  console.log(`offline ${p || "index.html"}: ${ok.title} · ${ok.katex} formulas · ${ok.labs} simulations`);
}
await browser.close();
server.close();
if (failures.length) { console.error("Offline: " + failures.join("\n")); process.exit(1); }
console.log("Offline: every page opens without a network.");

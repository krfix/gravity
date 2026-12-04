/*
 * Housekeeping checks on the site's files:
 * - every local link and file a page names exists;
 * - the offline worker (sw.js) keeps every file of the site;
 * - every page carries the same header, the credit and the link to the free Lectures;
 * - at most two quotes from Feynman across the whole site (copyright rule), and no photos;
 * - the cannon's slider marks sit at the speeds the page names.
 *
 *   node tests/check_site.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { SITE } from "./constants.mjs";
import { LIVE } from "./answers.mjs";

const failures = [];
const fail = (m) => failures.push(m);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(path.join(dir, d.name)) : [path.relative(SITE, path.join(dir, d.name))]);
}
const files = walk(SITE).map((f) => f.split(path.sep).join("/"));
const pages = files.filter((f) => f.endsWith(".html"));

// Offline list.
const sw = fs.readFileSync(path.join(SITE, "sw.js"), "utf8");
const precache = new Set([...sw.matchAll(/^\s*"([^"]+)",?$/gm)].map((m) => m[1]));
for (const f of files) {
  const optional = f.startsWith("vendor/katex/fonts/") || /LICENSE|OFL/.test(f) || f === "sw.js";
  if (!optional && !precache.has(f)) fail(`sw.js: ${f} is not kept for offline use (add it to PRECACHE)`);
}
for (const f of precache) if (f !== "./" && !files.includes(f)) fail(`sw.js: PRECACHE names ${f}, which doesn't exist`);

let quotes = 0;
const header = (html) => (html.match(/<header class="site-header">[\s\S]*?<\/header>/) || [""])[0].replace(/ aria-current="page"/g, "");
const firstHeader = header(fs.readFileSync(path.join(SITE, pages[0]), "utf8"));

for (const page of pages) {
  const html = fs.readFileSync(path.join(SITE, page), "utf8");
  for (const m of html.matchAll(/(?:href|src)="([^"#:]+)(?:#[^"]*)?"/g)) {
    const target = m[1];
    if (!files.includes(path.posix.normalize(target))) fail(`${page}: links to ${target}, which doesn't exist`);
  }
  if (header(html) !== firstHeader) fail(`${page}: its header differs from ${pages[0]}'s`);
  if (!html.includes("not affiliated with Caltech")) fail(`${page}: the footer's credit is missing`);
  if (!html.includes("feynmanlectures.caltech.edu")) fail(`${page}: no link to the free Lectures`);
  if (/<img\b/.test(html)) fail(`${page}: has a photo (<img>); the site draws its own pictures`);
  if (!/<meta name="viewport"/.test(html)) fail(`${page}: no viewport meta`);
  quotes += (html.match(/<blockquote class="quote"/g) || []).length;
}
if (quotes > 2) fail(`${quotes} quotes from Feynman across the site; the limit is two`);

// The cannon's marks.
const orbits = fs.readFileSync(path.join(SITE, "orbits.html"), "utf8");
const ticks = [...orbits.matchAll(/data-tick="([\d.]+)">(\w+)</g)].map((m) => [Number(m[1]), m[2]]);
for (const [v, name] of ticks) {
  const want = name === "circle" ? LIVE.cannon.circleKms : LIVE.cannon.escapeKms;
  if (Math.abs(v - want) > 0.005) fail(`orbits.html: the "${name}" mark is at ${v} km/s; it should be at ${want.toFixed(3)}`);
}
if (ticks.length !== 2) fail(`orbits.html: expected 2 slider marks, found ${ticks.length}`);

if (failures.length) { console.error(`Site: ${failures.length} problem(s)\n  ` + failures.join("\n  ")); process.exit(1); }
console.log(`Site: ${pages.length} pages, ${files.length} files, links, offline list, credits and quotes (${quotes}) all fine.`);

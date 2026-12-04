/*
 * The accuracy check: every number a page marks as checked is recalculated from the constants
 * (tests/answers.mjs) and must be exactly what the page shows, rounded to the intended
 * significant figures. Also fails if a page shows a decimal number that nothing checks.
 *
 *   node tests/check_answers.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { SITE } from "./constants.mjs";
import { ANSWERS } from "./answers.mjs";

const failures = [];
const used = new Set();
const checkedTexts = new Set();
let count = 0;

/** Reads a {…} group starting at s[i] === "{", allowing nested braces. Returns [content, end]. */
function group(s, i) {
  if (s[i] !== "{") throw new Error(`expected { at ${i}`);
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "{") depth++;
    else if (s[j] === "}" && --depth === 0) return [s.slice(i + 1, j), j + 1];
  }
  throw new Error("unbalanced braces");
}

const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };

/**
 * "6{,}371" → 6371; "7.66\times10^{3}" → 7660; "1.46 × 10⁻⁷" → 1.46e-7; "28,000" → 28000.
 * Returns the value and the mantissa as written (for counting significant figures).
 */
function parseShown(raw) {
  let t = raw.replace(/\{,\}/g, "").replace(/\\,/g, "").replace(/[,   \s]/g, "");
  t = t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => "^{" + [...m].map((c) => SUP[c]).join("") + "}");
  const m = t.match(/^(-?\d+(?:\.\d+)?)(?:(?:\\times|×)10\^\{?(-?\d+)\}?)?$/);
  if (!m) return null;
  return { value: Number(m[1]) * Math.pow(10, Number(m[2] || 0)), mantissa: m[1] };
}

function check(file, key, raw) {
  count++;
  used.add(key);
  const a = ANSWERS[key];
  const where = `${file}: ${key} = "${raw}"`;
  if (!a) { failures.push(`${where}: no such key in tests/answers.mjs`); return; }
  const shown = parseShown(raw);
  if (!shown) { failures.push(`${where}: can't read this number`); return; }
  checkedTexts.add(shown.mantissa);
  const want = Number(a.value().toPrecision(a.sig));
  if (Math.abs(shown.value - want) > Math.abs(want) * 1e-9) {
    failures.push(`${where}: should be ${want} (exactly ${a.value()}, ${a.sig} significant figures)`);
    return;
  }
  if (shown.mantissa.includes(".")) {
    const digits = shown.mantissa.replace("-", "").replace(".", "").replace(/^0+/, "").length;
    if (digits !== a.sig) failures.push(`${where}: shows ${digits} significant figures, meant ${a.sig}`);
  }
}

const pages = fs.readdirSync(SITE).filter((f) => f.endsWith(".html"));
const texts = {};
for (const file of pages) {
  const html = fs.readFileSync(path.join(SITE, file), "utf8");

  // In formulas: \chk{key}{number}
  let i = 0;
  while ((i = html.indexOf("\\chk{", i)) !== -1) {
    const [key, j] = group(html, i + 4);
    const [raw, k] = group(html, j);
    check(file, key, raw);
    i = k;
  }
  // In text: <span data-check="key">number</span>
  for (const m of html.matchAll(/data-check="([\w-]+)"[^>]*>([^<]*)</g)) check(file, m[1], m[2]);

  // The text a reader sees (no scripts, styles or tag attributes), for the unmarked-number scan.
  texts[file] = html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<output[\s\S]*?<\/output>/g, " ") // a slider's own setting, not an answer
    .replace(/<svg[\s\S]*?<\/svg>/g, (svg) => svg.replace(/<[^>]*>/g, " "))
    .replace(/<[^>]*>/g, " ");
}

// A decimal number a reader can see must be one that some mark checks (the same digits).
for (const [file, text] of Object.entries(texts)) {
  for (const m of text.matchAll(/(?<![\w.])\d+\.\d+(?![\w.])/g)) {
    if (!checkedTexts.has(m[0])) failures.push(`${file}: "${m[0]}" is shown but no check covers it (mark it with \\chk or data-check)`);
  }
}

for (const key of Object.keys(ANSWERS)) {
  if (!used.has(key)) failures.push(`tests/answers.mjs: ${key} is never shown on any page`);
}

if (failures.length) {
  console.error(`Answers: ${failures.length} problem(s)\n  ` + failures.join("\n  "));
  process.exit(1);
}
console.log(`Answers: all ${count} checked numbers are right (${Object.keys(ANSWERS).length} different values, ${pages.length} pages).`);

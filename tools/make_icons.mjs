// Draws the PNG icons from site/icons/icon.svg (run after changing it):
//   node tools/make_icons.mjs
// apple-touch-icon.png is square-cornered: iOS rounds the corners itself.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { SITE } from "../tests/constants.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const svg = fs.readFileSync(path.join(SITE, "icons/icon.svg"), "utf8");
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, square] of [["icon-192.png", 192, false], ["icon-512.png", 512, false], ["apple-touch-icon.png", 180, true]]) {
  const s = square ? svg.replace('rx="112"', 'rx="0"') : svg;
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${s.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.screenshot({ path: path.join(SITE, "icons", name), omitBackground: !square });
}
await browser.close();
console.log("Icons drawn.");

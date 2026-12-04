// Loads site/js/constants.js (a plain browser script) into Node, so the checks use exactly the
// values the site uses.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SITE = path.join(ROOT, "site");

export function loadScript(rel, ctx = {}) {
  const sandbox = vm.createContext(Object.assign({ globalThis: undefined }, ctx));
  sandbox.globalThis = sandbox;
  vm.runInContext(fs.readFileSync(path.join(SITE, rel), "utf8"), sandbox, { filename: rel });
  return sandbox;
}

export const C = loadScript("js/constants.js").GRAV_CONSTANTS;

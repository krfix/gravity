/*
 * The Constants page: one row per value in js/constants.js, with its symbol, value, unit,
 * source and any note. Nothing is typed twice: the table is built from the same list the
 * simulations and the automated check use.
 */
(function () {
  "use strict";

  /** 3.844e8 → "3.844\\times10^{8}" for KaTeX, with as many digits as the value was written with. */
  function texNumber(x) {
    if (x === 0) return "0";
    const exp = Math.floor(Math.log10(Math.abs(x)));
    if (exp >= -2 && exp <= 5) return Grav.grouped(x, decimals(x)).replace(/,/g, "{,}");
    // Significant digits as written: "6.371e6" is stored as 6371000, so integer zeros don't count.
    let m = String(x).replace(/e.*$/i, "");
    if (!m.includes(".")) m = m.replace(/0+$/, "");
    const digits = m.replace(".", "").replace(/^-?0+/, "").length;
    const mant = (x / Math.pow(10, exp)).toPrecision(Math.max(1, digits));
    return `${mant}\\times10^{${exp}}`;
  }

  function decimals(x) {
    const s = String(x);
    return s.includes(".") ? s.split(".")[1].length : 0;
  }

  function start() {
    const body = document.querySelector('[data-role="constants"]');
    if (!body || !window.GRAV_CONSTANTS || typeof katex === "undefined") return;
    body.textContent = "";
    for (const c of window.GRAV_CONSTANTS.list) {
      const tr = document.createElement("tr");

      const q = document.createElement("td");
      const sym = document.createElement("span");
      katex.render(c.symbol, sym, { throwOnError: false });
      q.append(sym, document.createTextNode(` ${c.name}`));

      const v = document.createElement("td");
      v.className = "v";
      const unit = c.unit === "days" ? "\\ \\text{days}" : `\\ \\mathrm{${c.unit}}`;
      katex.render(`${c.tex || texNumber(c.value)}${unit}`, v, { throwOnError: false });

      const s = document.createElement("td");
      const a = document.createElement("a");
      a.href = c.link;
      a.rel = "noopener";
      a.textContent = c.source;
      s.append(a);
      if (c.note) {
        const n = document.createElement("span");
        n.className = "note";
        n.textContent = c.note;
        s.append(n);
      }
      tr.append(q, v, s);
      body.append(tr);
    }

    // The planets: distance and eccentricity from JPL, periods from NASA (sources under the table).
    const planets = document.querySelector('[data-role="planets"]');
    if (planets) {
      planets.textContent = "";
      for (const p of window.GRAV_CONSTANTS.planets) {
        const tr = document.createElement("tr");
        for (const [text, cls] of [[p.name, ""], [String(p.a), "v"], [String(p.e), "v"], [Grav.grouped(p.T, decimals(p.T)), "v"]]) {
          const td = document.createElement("td");
          td.textContent = text;
          if (cls) td.className = cls;
          tr.append(td);
        }
        planets.append(tr);
      }
      const src = window.GRAV_CONSTANTS.planetSources;
      const line = document.querySelector('[data-role="planet-sources"]');
      line.append("Distances and eccentricities: ");
      for (const [k, sep] of [["elements", "; years (once round relative to the stars): "], ["periods", "."]]) {
        const a = document.createElement("a");
        a.href = src[k].link; a.rel = "noopener"; a.textContent = src[k].source;
        line.append(a, sep);
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

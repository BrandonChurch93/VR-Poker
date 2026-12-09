// Outside the repo (B4844 (1)). Opens seven.html (no file of the game) with the launcher the six card jobs used
// (tools/lib/browser.mjs of the row tree, through whatever VRPOKER_BROWSER names), runs it, writes what it reads.
// ROW=<tree with tools/lib> node seven.mjs <url of seven.html> <out.json>   env BIG=<count of large textures> ROUNDS=<n>
import fs from "node:fs";
const [url, outJson] = process.argv.slice(2); const ROW = process.env.ROW || process.cwd();
const out = { url, started: new Date().toISOString() };
try {
  const { launch } = await import(`${ROW}/tools/lib/browser.mjs`);
  const { browser, page } = await launch({ width: 2720, height: 1530, frameLimit: true });
  out.browser = browser.version(); const lines = [];
  page.on("pageerror", (e) => lines.push("pageerror: " + String(e).slice(0, 260)));
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") lines.push(m.type() + ": " + m.text().slice(0, 260)); });
  const t0 = Date.now();
  await page.goto(url, { waitUntil: "load", timeout: 60000 });
  out.read = await page.evaluate((o) => window.seven(o), { big: Number(process.env.BIG || 0), rounds: Number(process.env.ROUNDS || 2) });
  out.seconds = Number(((Date.now() - t0) / 1000).toFixed(2)); out.pageLines = lines.slice(0, 12);
  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]);
} catch (e) { out.error = String(e).split("\n").slice(0, 3).join(" | ").slice(0, 600); }
out.ended = new Date().toISOString(); fs.writeFileSync(outJson, JSON.stringify(out));
// one line: how many pictures read empty (0 at every px), right (no px 0, the drawn half between), other
let empty = 0, right = 0, other = 0, errs = 0, notComplete = 0, copies = 0, copiesSame = 0, copiesEmpty = 0, copyErrors = 0;
const one = (r) => { if (!r.tex) return; const all = r.size * r.size; if (r.status !== 36053) notComplete++; if (r.errors) errs++; if (r.copy) { copies++; const c = Array.isArray(r.copy) ? r.copy : r.copy.r; if (!Array.isArray(r.copy)) copyErrors++; if (JSON.stringify(c) === JSON.stringify(r.tex)) copiesSame++; if (c[0] === all) copiesEmpty++; } if (r.tex[0] === all) empty++; else if (r.tex[0] === 0 && r.tex[2] > 0) right++; else other++; };
for (const s of (out.read && out.read.series) || []) { if (s.errors) errs++; for (const r of s.rows) { if (r.maps) r.maps.forEach(one); else if (r.alive) { empty += r.empty.length; right += r.right; other += r.other.length; notComplete += r.statusNot; } else one(r); } }
console.log(`SEVEN ${JSON.stringify({ drawer: out.read && out.read.drawer, seconds: out.seconds, made: out.read && out.read.made, empty, right, other, copies, copiesSame, copiesEmpty, copyErrors, errs, notComplete, lost: out.read && out.read.lost, error: out.error || (out.read && out.read.error) || null, pageLines: (out.pageLines || []).length })}`);
process.exit(0);

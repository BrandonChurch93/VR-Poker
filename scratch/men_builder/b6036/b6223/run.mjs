// B6223: the dev server (its cache in /dev/shm) and the workspace's own browser, one page, one sheet.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { launch } from "../../../../../tools/lib/browser.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..", "..");
const S = "/dev/shm/men_builder-b6106";
const t0 = Date.now();
const server = await createServer({ root: ROOT, cacheDir: `${S}/vite`, logLevel: "warn", server: { port: 5199, strictPort: true, host: "127.0.0.1" } });
await server.listen();
console.log(`server up ${((Date.now() - t0) / 1000).toFixed(1)} s`);
const { page, consoleLines, close } = await launch({ width: 2720, height: 1530 });
const bad = [];
page.on("response", (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
page.on("console", (m) => { if (m.type() === "error") bad.push(`console error at ${m.location().url}: ${m.text().slice(0, 120)}`); });
page.on("requestfailed", (r) => bad.push(`failed ${r.url()}`));
let code = 0;
try {
  await page.goto("http://127.0.0.1:5199/src/scenes/vince/built/zz_b6223.html", { timeout: 120000 });
  await page.waitForFunction(() => window.b6223 && (window.b6223.done || window.b6223.error), null, { timeout: 420000, polling: 500 });
  const got = await page.evaluate(() => { const { sheet, ...rest } = window.b6223; return { rest, sheet }; });
  if (got.rest.error) { code = 1; console.log(`PAGE ERROR ${got.rest.error}`); }
  else {
    writeFileSync(`${S}/b6223.sheet.png`, Buffer.from(got.sheet.split(",")[1], "base64"));
    writeFileSync(`${S}/b6223.page.json`, JSON.stringify(got.rest, null, 1));
    const r = got.rest;
    console.log(`B6223P stage | ${r.stage}`);
    console.log(`B6223P view | ${r.view}`);
    console.log(`B6223P table drawn from | ${r.tableWorld}`);
    console.log(`B6223P glass | ${r.glass} | names: ${r.glassNames.join("; ")}`);
    console.log(`B6223P crop | ${r.crop} | arm points ${r.armPoints} | sheet ${r.sheetSize}, ${(Buffer.from(got.sheet.split(",")[1], "base64").length / 1e6).toFixed(2)} MB`);
    for (const f of r.rows) console.log(`B6223P ${f.row} | ${f.tag} | ${f.now} | R ${f.mm === null ? "-" : f.mm.toFixed(2)} mm | ${f.px === null ? "-" : f.px.toFixed(2)} px | at ${f.at[0].toFixed(1)} ${f.at[1].toFixed(1)} | ${f.kept ? (f.drawn ? "drawn" : "counted, not drawn") : "ref"}`);
  }
} catch (e) { code = 1; console.log(`RUN ERROR ${e.message}`); }
for (const l of consoleLines.filter((l) => /^(error|pageerror|warning)/.test(l)).slice(0, 25)) console.log(`  page ${l.slice(0, 300)}`);
for (const l of bad.slice(0, 12)) console.log(`  not found ${l}`);
console.log(`END ${((Date.now() - t0) / 1000).toFixed(1)} s, exit ${code}`);
await close().catch(() => {});
await server.close().catch(() => {});
process.exit(code);

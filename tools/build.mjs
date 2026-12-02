#!/usr/bin/env node
// npm run build
// The whole static site in dist/ from a clean clone with only the repo's packages: relative paths, no
// server code, no Blender and no Python (kit/05-ARCHITECTURE.md, Hosting and the live address).
// First the startup validation runs with what is on disk, so a bad config stops the build loudly.
// Then the sizes are printed against budgets.site; a file over the hosted limit fails the build.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { build, createServer } from "vite";
import { root, config, at, workDir, commit, mountainTime } from "./lib/paths.mjs";
import { diskFacts } from "./lib/facts.mjs";

const cfg = config();
const t0 = process.hrtime.bigint();
const secs = () => Number(process.hrtime.bigint() - t0) / 1e9;

const loader = await createServer({ root, logLevel: "error", appType: "custom", server: { middlewareMode: true, hmr: false, ws: false } });
let problems = "";
try {
  const { assertConfig } = await loader.ssrLoadModule("/src/core/validate.ts");
  assertConfig(cfg, diskFacts(cfg));
} catch (e) {
  problems = e instanceof Error ? e.message : String(e);
}
await loader.close();
if (problems) {
  console.error(`Build stopped: the config is not valid.\n${problems}`);
  process.exit(1);
}
console.log("Config: valid with what is on disk.");

await build({ root, logLevel: "warn" });

const dist = at("dist");
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) walk(p);
    else files.push({ file: relative(dist, p), bytes: s.size });
  }
};
walk(dist);
files.sort((x, y) => y.bytes - x.bytes);
const mb = (b) => (b / 1e6).toFixed(2) + " MB";
const total = files.reduce((n, f) => n + f.bytes, 0);
const html = readFileSync(join(dist, "index.html"), "utf8");
const asked = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
const absolute = asked.filter((u) => /^(\/|https?:)/.test(u));
const code = asked.map((u) => files.find((f) => f.file === u.replace(/^\.\//, ""))).filter(Boolean);
const codeBytes = code.reduce((n, f) => n + f.bytes, 0) + Buffer.byteLength(html);
const b = cfg.budgets.site;
const fails = [];
if (files[0].bytes > b.largestFileMb * 1e6) fails.push(`the largest file, ${files[0].file}, is ${mb(files[0].bytes)}, over budgets.site.largestFileMb (${b.largestFileMb})`);
if (total > b.totalMb * 1e6) fails.push(`the site is ${mb(total)}, over budgets.site.totalMb (${b.totalMb})`);
if (codeBytes > b.firstLoadMb * 1e6) fails.push(`the page and the code it asks for at once are ${mb(codeBytes)}, over budgets.site.firstLoadMb (${b.firstLoadMb})`);
if (absolute.length) fails.push(`index.html asks for paths that are not relative: ${absolute.join(", ")}`);

console.log(`Site: dist/, ${files.length} files, ${mb(total)} of ${b.totalMb} MB.`);
console.log(`Largest file: ${files[0].file}, ${mb(files[0].bytes)} of ${b.largestFileMb} MB.`);
console.log(`The page and the code it asks for at once: ${mb(codeBytes)} of ${b.firstLoadMb} MB (what the game then loads is measured by hostcheck).`);
for (const f of files.slice(0, 6)) console.log(`  ${mb(f.bytes).padStart(9)}  ${f.file}`);
writeFileSync(join(workDir("build"), "build.json"), JSON.stringify({ made: mountainTime(), commit: commit(), files: files.length, totalBytes: total, largest: files[0], firstCodeBytes: codeBytes, seconds: secs(), fails, list: files }, null, 2) + "\n");
if (fails.length) {
  for (const f of fails) console.error(`Build failed: ${f}.`);
  process.exit(1);
}
console.log(`Build done in ${secs().toFixed(1)} s.`);

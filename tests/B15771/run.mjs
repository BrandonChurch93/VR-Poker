// One writer-only process. No browser, mixer, audio context, capture frames or downloads.
import { execFileSync } from "node:child_process";
import { existsSync, statfsSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const base = "c69f231d063abafb53430f3dfd9cfc36d78a1c8b";
const free = () => {
  const { bsize, bavail } = statfsSync(".");
  if (bsize * bavail <= 5 * 2 ** 30) throw Error("not over 5 GiB");
  return bsize * bavail;
};
const path = resolve(process.argv[2] || ".");
if (existsSync(path) || path.startsWith(process.cwd() + sep)) throw Error("new path outside repo required");
const report = { base, head: git("rev-parse", "HEAD"), tree: git("rev-parse", "HEAD^{tree}"),
  node: process.version, free: free(), identities: {}, routes: [] };
if (git("status", "--porcelain") || git("rev-parse", "HEAD^") !== base ||
  git("diff", "--name-only", base, "HEAD").split("\n").some(p => !p.startsWith("tests/B15771/"))) throw Error("base drift");
for (const p of ["public/audio/manifest.json","src/sound/player.ts","src/sound/system.ts","src/talk/system.ts","src/talk/engine.ts",
  "src/shop/system.ts","script/moments.json","config/showcase.json","audio/FORMAT.json"]) {
  report.identities[p] = git("rev-parse", base + ":" + p);
  if (git("hash-object", p) !== report.identities[p]) throw Error("file drift " + p);
}
for (const id of ["D1.r03","D1.11","C14.07"]) for (const set of ["opus","mp3"]) {
  const path = "public/audio/" + set + "/voice/" + id + (set === "opus" ? ".ogg" : ".mp3");
  report.identities[path] = git("rev-parse", base + ":" + path);
}
// Bundle the two entry points' shared state once. Preserve the list reader's file URL.
const code = await build({ entryPoints: ["tests/B15771/writer.ts"], write: false, bundle: true,
  platform: "node", format: "cjs", target: "node20",
  define: { "import.meta.url": JSON.stringify(pathToFileURL(resolve("src/sound/testing/listread.ts")).href) },
  plugins: [{ name: "leave-lazy", setup(b) {
    b.onResolve({ filter: /.*/ }, a => a.kind === "dynamic-import" ? { path: a.path, external: true } : undefined);
  } }] });
const mod = { exports: {} };
new Function("module", "exports", "require", code.outputFiles[0].text)(mod, mod.exports, createRequire(import.meta.url));
report.list = await mod.exports.prepare();
for (const spec of [
  { id: "D1.r03", speaker: "Sal", action: 80, horizon: 150, marked: false },
  { id: "D1.11", speaker: "Donnie", action: 130, horizon: 205, marked: true },
]) {
  const route = { spec, free: free(), faults: [] };
  report.routes.push(route);
  const start = performance.now();
  try { mod.exports.trace(route); }
  catch (e) { route.faults.push(String(e.stack || e)); }
  route.ms = performance.now() - start;
  console.log(spec.id, route.ms, route.tick, route.target, route.stop, route.faults);
}
report.passed = report.routes.every(r => !r.faults.length) && !git("status", "--porcelain");
writeFileSync(path, JSON.stringify(report, null, 2) + "\n", { flag: "wx" });
if (!report.passed) process.exitCode = 1;

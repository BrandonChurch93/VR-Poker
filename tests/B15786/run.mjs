// Standalone one-worker model; no page, game build, access to media, or output files in the checkout.
import { build } from "esbuild";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { statfsSync, writeFileSync } from "node:fs";
const git = (...args) => execFileSync("git", args, { encoding:"utf8" }).trim();
const base = "09a7d21af6803e885878c3ddf790945e28658a61";
const { bsize, bavail } = statfsSync(".");
const report = { base, head: git("rev-parse","HEAD"), tree: git("rev-parse","HEAD^{tree}"),
  free: bsize*bavail, paths: {}, cases: [], node: process.version };
if (report.free <= 5*2**30 || git("status","--porcelain") ||
    git("diff","--name-only",base,"HEAD").split("\n").some(p=>!p.startsWith("tests/B15786/") && p!=="src/sound/visibility.ts"))
  throw Error("space or scope");
for (const file of ["tests/B15786/run.mjs","tests/B15786/restore.ts","src/sound/visibility.ts","src/sound/index.ts",
  "src/sound/player.ts","src/ui/page/seat-visibility.ts","src/sound/testing/fake-audio.ts","src/sound/testing/night.ts"]) {
  report.paths[file] = git("rev-parse","HEAD:"+file);
  if (git("hash-object",file)!==report.paths[file]) throw Error("drift "+file);
}
const code = await build({entryPoints:["tests/B15786/restore.ts"], write:false, bundle:true,
  format:"cjs", platform:"node", target:"node20", plugins:[{name:"no-lazy",setup(b){
    b.onResolve({filter:/.*/}, a=>a.kind==="dynamic-import"?{path:a.path,external:true}:undefined);
  }}]});
const mod = {exports:{}};
new Function("module","exports","require",code.outputFiles[0].text)(mod,mod.exports,createRequire(import.meta.url));
await mod.exports.run(report.cases);
report.passed = report.cases.length===9 && report.cases.every(c=>!c.faults.length);
if (git("status","--porcelain")) throw Error("dirty");
if (!/^\/tmp\/B15786-(first|second)\.json$/.test(process.argv[2])) throw Error("receipt path");
writeFileSync(process.argv[2], JSON.stringify(report,null,2)+"\n", {flag:"wx"});
for (const c of report.cases) console.log(c.name,c.calls,c.state,c.faults);
if (!report.passed) process.exitCode=1;

// Run from the root. Single-process scheduler model; no site server, audio output or real decoder.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { statfsSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const git = (...args)=>execFileSync("git",args,{encoding:"utf8"}).trim();
const base="4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487";
const head=git("rev-parse","HEAD");
const free=()=>{
  const {bsize,bavail}=statfsSync(".");
  if(bsize*bavail<=5*2**30) throw Error("space");
  return bsize*bavail;
};
if (git("status","--porcelain") || git("rev-parse",base+"^{tree}")!=="c140061cfed4e5c603cd09c24ab50f5b584045e9" ||
    git("diff","--name-only",base,head).split("\n").some(p=>!p.startsWith("tests/B15792/") && p!=="src/sound/player.ts"))
  throw Error("scope");
const report={base,head,tree:git("rev-parse","HEAD^{tree}"),node:process.version,free:free(),paths:{},assets:{},cases:[]};
for(const p of ["src/sound/player.ts","src/sound/index.ts","src/sound/visibility.ts","src/sound/tuning.ts",
  "src/ui/page/seat-visibility.ts","src/scenes/room/street.ts","src/scenes/room/room.ts","src/sound/loader.ts",
  "config/showcase.json","sound/sounds.json","tests/B15792/run.mjs","tests/B15792/pass.ts"]){
  report.paths[p]=git("rev-parse",head+":"+p);
  if(git("hash-object",p)!==report.paths[p]) throw Error("drift "+p);
}
const blob=p=>{
  const b=execFileSync("git",["cat-file","blob",base+":public/"+p],{maxBuffer:8*2**20});
  report.assets[p]=createHash("sha256").update(b).digest("hex");
  return Uint8Array.from(b).buffer;
};
const manifest=JSON.parse(new TextDecoder().decode(blob("audio/manifest.json")));
const code=await build({entryPoints:["tests/B15792/pass.ts"],bundle:true,write:false,platform:"node",format:"cjs",target:"node20",
  define:{"import.meta.url":JSON.stringify(pathToFileURL(resolve("tests/B15792/pass.ts")).href),"import.meta.env.BASE_URL":JSON.stringify("/")},
  plugins:[{name:"isolate",setup(b){b.onResolve({filter:/.*/},a=>a.kind==="dynamic-import"?{path:a.path,external:true}:undefined)}}]});
const mod={exports:{}};
new Function("module","exports","require",code.outputFiles[0].text)(mod,mod.exports,createRequire(import.meta.url));
await mod.exports.run(manifest,blob,free,report.cases);
report.passed=report.cases.length===16 && report.cases.every(c=>!c.faults.length);
if(git("status","--porcelain") || !/^\/tmp\/B15792-(first|second)\.json$/.test(process.argv[2])) throw Error("output");
writeFileSync(process.argv[2],JSON.stringify(report,null,2)+"\n",{flag:"wx"});
for(const c of report.cases) console.log(c.codec,c.id,c.age,c.offset,c.faults);
if(!report.passed) process.exitCode=1;

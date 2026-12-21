import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { build } from "vite";
import { launch } from "../../tools/lib/browser.mjs";
import { serveDirs } from "../../tools/lib/frozen.mjs";

const root = resolve("tests/B16918"), dir = mkdtempSync(join(tmpdir(),"b16918-"));
const read = file => { assert.equal(realpathSync(file),resolve(file)); return readFileSync(file); };
const sha = f => createHash("sha256").update(read(f)).digest("hex");
const selected = JSON.parse(read(join(root,"selection.json")));
const stage=resolve("out/work/B16918-stage"), file=join(stage,"capsule.json");
assert.equal(sha(file),"9e3016863bb66d88d0bd8acbf35f2747ea0ebb99d18f0971090ce6be54e6af83");
const {proposals,inputs,output}=JSON.parse(read(file));
assert.deepEqual(inputs.selected,selected);
assert.equal(sha("public/audio/manifest.json"),inputs.manifest);
assert.equal(sha("public/faces/index.json"),inputs.index);
for(const [path,digest] of Object.entries(output)){
  const target=resolve(stage,path);
  assert.ok(target.startsWith(stage+sep));
  assert.equal(sha(target),digest);
}
const {items}=JSON.parse(read(join(stage,"public/audio/manifest.json")));
const rows=proposals.map(proposal=>({proposal,item:items[proposal.id]}));
const roots=[join(stage,"public")];
// Expose the existing alias selector to this temporary bundle only. Reset
// it before each comparison. The production register stays empty.
await build({configFile:false,logLevel:"error",publicDir:false,plugins:[{
  name:"private-visual-control", enforce:"pre",
  transform(code,id) {
    if (!id.endsWith("/src/faces/gesture-pulse.ts")) return;
    const line = "const aliases = gestureAliases();";
    assert.ok(code.includes(line));
    return code.replace(line,"let aliases = gestureAliases(); export function testGrant(rows) { aliases = gestureAliases(rows); }");
  },
}],build:{outDir:dir,emptyOutDir:false,minify:false,target:"es2022",
  lib:{entry:join(root,"native.js"),formats:["iife"],name:"Joined",fileName:()=>"native.js"}}});
const server = await serveDirs([dir,root,resolve("public"),...roots]);
const results = [];
try {
  const session = await launch({width:320,height:180});
  try {
    console.log("Chromium",session.browser.version());
    await session.page.goto(server.address);
    for (const row of rows) {
      for (const codec of ["opus","mp3"]) {
        try {
          const out = await session.page.evaluate(x=>window.measure(x),{...row,codec});
          console.log(JSON.stringify(out)); results.push(out);
        } catch (e) { console.error(row.proposal.id,codec,e.message); }
      }
    }
    console.log("pageerrors",session.consoleLines.filter(l=>l.startsWith("pageerror:")));
  } finally { await session.close(); }
} finally { await server.close(); }
assert.equal(results.length,26);
for(const row of results) {
  assert.ok(row.winnerOk && row.absentOk && row.frames===row.expected && row.adjustedDb<=-1 && row.rows.length===3 &&
    row.rows.every(x=>x.ok),JSON.stringify(row));
}

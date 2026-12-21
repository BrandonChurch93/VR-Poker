// Diagnostic only. The five-cut batch was refused. Never mint, load or
// substitute a batch capsule here. Check independent per-cut receipts.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { build } from "vite";
import { launch } from "../../tools/lib/browser.mjs";
import { serveDirs } from "../../tools/lib/frozen.mjs";

const root = resolve("tests/B16876"), dir = mkdtempSync(join(tmpdir(),"b16876-"));
const read = file => { assert.equal(realpathSync(file),resolve(file)); return readFileSync(file); };
const sha = f => createHash("sha256").update(read(f)).digest("hex");
const selected = JSON.parse(read(join(root,"selection.json")));
const traces = "out/work/B16876-night.json";
assert.equal(sha(traces),"7c9df0ff03b174bafc466feb0bf0cbd45fb1832558208ee7f37102d3d81711d5");
const windows = JSON.parse(read(traces));
const pins = [
  "68c5c23fe68d80c72f5b13049566a1fb37c9a3308c46ec8e7ea0b54af88e33e8",
  "0d6cd58cf3029470b33d152445c943b2d78cb3aacb5611497aee5e95e848f97e",
  "c6bb5e810516c7ccb3d19a8cf0612ae80156f3292675be1813580b085bde6694",
  "dde7cd559023193ec6be63274d8d4d34016147c5d773723afe340e3528e29897",
  "ca0ccbef034073b30492cb6a38ac7ef90cc391738d1730b9244e15d6c3efa3bf",
];
const roots = [], rows = [];
for (const [i,r] of selected.entries()) {
  const stage = resolve("out/work/B16876-stage-"+r.id);
  assert.match(r.id,/^F1\.\d\d$/);
  const receipt = join(stage,"receipt.json");
  assert.equal(sha(receipt),pins[i]);
  const {inputs,output,proposal} = JSON.parse(read(receipt));
  assert.equal(inputs.wav,r.wav);
  assert.equal(inputs.json,r.json);
  assert.equal(inputs.manifest,sha("public/audio/manifest.json"));
  assert.equal(inputs.index,sha("public/faces/index.json"));
  for (const [name,digest] of Object.entries(output)) {
    const file = resolve(stage,name);
    assert.ok(file.startsWith(stage+sep));
    assert.equal(sha(file),digest);
  }
  const {items} = JSON.parse(read(join(stage,"public/audio/manifest.json")));
  rows.push({proposal,item:items[r.id]});
  roots.push(join(stage,"public"));
}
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
      const cases = windows.filter(t=>t.id===row.proposal.id);
      for (const codec of ["opus","mp3"]) {
        try {
          const out = await session.page.evaluate(x=>window.measure(x),{...row,cases,codec});
          for (const result of out) { console.log(JSON.stringify(result)); results.push(result); }
        } catch (e) { console.error(row.proposal.id,codec,e.message); }
      }
    }
    console.log("pageerrors",session.consoleLines.filter(l=>l.startsWith("pageerror:")));
  } finally { await session.close(); }
} finally { await server.close(); }
assert.equal(results.length,14);
for (const row of results) {
  assert.deepEqual(row.privateStarts,[1,0,0]);
  assert.ok(row.eventsIdentical && row.ordinaryIdentical && row.controlsEqual);
  assert.ok(row.noGestureDelta===0 && row.output>0 && row.output<1 && row.effect>0);
  assert.ok(row.error<.00001 && row.after===0 && row.level>0);
  if (row.reply>=0) {
    assert.equal(row.release,240);
    assert.ok(row.replyStarted && row.keyRetired && row.speech>0);
  }
  if (row.id==="F1.07") {
    assert.deepEqual(row.baked,[10,10,10,10,10,10]);
    assert.deepEqual(row.smooth,[10,10,10,10,0,0]);
    assert.deepEqual(row.stepped,[10,10,10,10,0,0]);
  }
}
console.log("Native comparison passed; five-cut batch remains REFUSED.");

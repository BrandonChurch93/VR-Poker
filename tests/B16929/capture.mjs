import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync,writeFileSync,mkdtempSync, readFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { build } from "vite";
import { launch } from "../../tools/lib/browser.mjs";
import { serveDirs } from "../../tools/lib/frozen.mjs";

const root = resolve("tests/B16918"), dir = mkdtempSync(join(tmpdir(),"b16929-"));
const read = file => { assert.equal(realpathSync(file),resolve(file)); return readFileSync(file); };
const sha = f => createHash("sha256").update(read(f)).digest("hex");
const dest=resolve("out/work/B16929-three");
mkdirSync(dest);
for (const [name,pin] of Object.entries({
  "native.js":"32735934b43d42f49449d7581d8a9412b57d89a6e8a0a699aa165c37fe72be3a",
  "check.mjs":"72a05c74ee55de1512fdc69dc72bc2893d84b1f978b649c0028bb73ecdcf9289",
  "native.ndjson":"e449cd1bf3b0edb32da508b3d60d4108e49cc9e43b0383b88936f6dbd9618703"
})) assert.equal(sha(join(root,name)),pin);
const expected=read(join(root,"native.ndjson")).toString().trim().split("\n").map(JSON.parse).filter(r=>r.id==="F1.41");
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
const rows=proposals.filter(p=>p.id==="F1.41").map(proposal=>({proposal,item:items[proposal.id]}));
const roots=[join(stage,"public")];
// Expose the existing alias selector to this temporary bundle only. Reset
// it before each comparison. The production register stays empty.
await build({configFile:false,logLevel:"error",publicDir:false,plugins:[{
  name:"private-visual-control", enforce:"pre",
  transform(code,id) {
    if (id===join(root,"native.js")) {
      const mark="const b=await rendered;";
      assert.ok(code.includes(mark));
      return code.replace(mark,mark+`
      if(mode==="ready" && !trace.won && trace.id==="F1.41") {
        const left=b.getChannelData(0), right=b.getChannelData(1);
        const out=new Float32Array(left.length*2);
        for(let i=0;i<left.length;i++) {out[i*2]=left[i];out[i*2+1]=right[i];}
        const bytes=new Uint8Array(out.buffer);
        let s="";
        for(let i=0;i<bytes.length;i+=8192) s+=String.fromCharCode(...bytes.subarray(i,i+8192));
        (window.captured??=[]).push(btoa(s));
      }`);
    }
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
          const pin=expected.find(r=>r.codec===codec);
          const serialized=JSON.parse(JSON.stringify(out));
          console.log(JSON.stringify({serialized,allRowsMatch:JSON.stringify(pin)===JSON.stringify(serialized)}));
          assert.deepEqual({...serialized,rows:[]},{...pin,rows:[]});
          const buffers=await session.page.evaluate(()=>window.captured.splice(0));
          assert.equal(buffers.length,3);
          for(const i of codec==="opus"?[0,2]:[0]) {
            assert.deepEqual(serialized.rows[i],pin.rows[i]);
            const bytes=Buffer.from(buffers[i],"base64");
            assert.equal(bytes.length,4*48000*2*4);
            const f=join(dest,codec+(i?"-3":"-whole")+".f32le");
            writeFileSync(f,bytes,{flag:"wx"});
            const data=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
            const peak=data.reduce((v,x)=>Math.max(v,Math.abs(x)),0);
            assert.equal(peak,out.rows[i].output);
            console.log(JSON.stringify({f,sha256:sha(f),peak,db:20*Math.log10(peak),first:data.findIndex(x=>Math.abs(x)>1e-5)>>1,last:data.findLastIndex(x=>Math.abs(x)>1e-5)>>1,tail:data.slice(-48000).reduce((v,x)=>Math.max(v,Math.abs(x)),0)}));
          }
          results.push(out);
        } catch (e) { console.error(row.proposal.id,codec,e.message); }
      }
    }
    console.log("pageerrors",session.consoleLines.filter(l=>l.startsWith("pageerror:")));
  } finally { await session.close(); }
} finally { await server.close(); }
assert.equal(results.length,2);
for(const row of results) {
  assert.ok(row.winnerOk && row.absentOk && row.frames===row.expected && row.adjustedDb<=-1 && row.rows.length===3 &&
    row.rows.every(x=>x.ok),JSON.stringify(row));
}

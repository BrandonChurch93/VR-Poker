import assert from "node:assert/strict";
import {readFileSync as read,writeFileSync as write,mkdirSync} from "node:fs";
import {createHash} from "node:crypto";
import {transformSync} from "esbuild";
import {siteHash,serveDirs} from "../../tools/lib/frozen.mjs";
import {launch} from "../../tools/lib/browser.mjs";
import {install} from "./meter.mjs";
const [site,out]=process.argv.slice(2),before=siteHash(site);
const sha=b=>createHash("sha256").update(b).digest("hex");
assert.equal(before.sha256,"0d3419ed9e1128468e5e430a2b52de3629edd22f10aeaf93518fd55ead170d96");
const original=read("tests/B16943/inputs.json");
assert.equal(sha(original),"84864a774acd0b48a95ad2e81bec1cfa6d55ac8d837786172f4a20802c40933e");
const inputs=JSON.parse(original).filter(e=>e.target==="view"&&e.type!=="click"&&e.tick<6734);
const source=read("tools/emulator/xr-emulator.ts","utf8");
const subset=source.slice(source.indexOf("export const LOST_CONTEXT"),source.indexOf("export type Emulator ="));
const pump=transformSync(subset.replaceAll("export ","")+"\nwindow.__pump=installFramePump();",{loader:"ts",format:"iife"}).code;
assert(!/XRDevice|iwer|installEmulator/.test(pump));
const files=[];
for(const [dir,ext] of [["opus","ogg"],["mp3","mp3"]])for(const id of ["voice/G5.13","sfx/tonic.splash.2","sfx/tonic.grow.2"]){
  const file=dir+"/"+id+"."+ext,b=read("public/audio/"+file);
  files.push({file,bytes:b.length,voice:id.startsWith("voice"),sha256:sha(b)});
}
// One frame means one release of the normal animation callback. None is exported.
const times=new Set([4970,5090,6000,6110,6330,6434,6446,6450,6456,6465,6480,6510,6540,6570,6600,6630,6660,6690,6720,6734]);
const plan=Array.from(new Set([...times,...inputs.map(e=>e.tick)])).sort((a,b)=>a-b);
console.log({before,inputs:inputs.length,trace:sha(original),pump:sha(pump),meter:sha(read("tests/B16949/meter.mjs"))});
if(out==="--static")process.exit(0);
mkdirSync(out);
const server=await serveDirs([site]);
const {page,close,consoleLines}=await launch({width:960,height:540,frameLimit:true}).catch(async e=>{await server.close();throw e});
try{
  await page.addInitScript(install,files);
  await page.goto(server.address+"?seed=877&w=384&h=216");
  await page.locator("#sit").click({timeout:90000});
  await page.waitForFunction(()=>window.vrPoker.seated()&&document.body.dataset.page==="seated",null,{timeout:40000});
  const box=await page.locator("#view").boundingBox();
  console.log("seat",box);
  assert(box.x===0&&box.y===0&&box.width===960&&box.height===540);
  await page.evaluate("window.vrPoker.step(0);"+pump);
  await page.waitForFunction(()=>window.__pump.pending()>0,null,{polling:100,timeout:10000});
  let started=false;
  for(const t of plan){
    const draw=times.has(t)&&!(started&&[6450,6456,6465].includes(t));
    const status=await page.evaluate(a=>window.__advance(a),[t,draw]);
    if(status){
      console.log("frame",JSON.stringify(status));
      started=status.started;
      if(t===6330){
        console.log("warm",JSON.stringify(await page.evaluate(()=>window.__arm())));
        await page.waitForTimeout(900);
      }
    }
    for(const e of inputs.filter(e=>e.tick===t)){
      if(e.type==="pointermove")await page.mouse.move(e.x,e.y);
      else if(e.type==="pointerdown")await page.mouse.down();
      else if(e.type==="pointerup")await page.mouse.up();
      else await page.keyboard[e.type==="keydown"?"down":"up"](e.code==="Tab"?"Tab":e.code.slice(3).toLowerCase());
    }
  }
  // Allow for a held decode, the native ended callback and meter message delivery.
  await page.waitForTimeout(1800);
  console.log("measured",JSON.stringify(await page.evaluate(()=>window.__measure())));
  const r=await page.evaluate(()=>window.__report);
  console.log("starts",JSON.stringify(r.starts));
  const target=r.starts.filter(s=>s.info.file?.includes("G5.13"));
  assert.equal(target.length,1);const [voice]=target;
  assert.equal(voice.state,"running");assert.equal(voice.endState,"running");
  assert.equal(voice.rate,1);assert(!voice.loop);assert.equal(voice.args[1],0);
  assert.deepEqual(voice.stops,[]);assert.deepEqual(r.faults,[]);
  assert(r.inputs.length===inputs.length&&r.inputs.every(([tick,type,trusted],i)=>trusted&&tick===inputs[i].tick&&type===inputs[i].type));
  const m=r.metrics;
  assert(m.gaps.length===0&&m.decodedCorrelation>.99&&m.overall.correlation>.15&&m.overall.panner>1e-4);
  assert(Math.abs(m.sampleEnd-voice.ended)<.3);
  assert.equal(server.missing.length,0);
  console.log("PASS real context, not physical playback");
}catch(e){console.error(e);process.exitCode=1}
finally{
  try{
    const results=await page.evaluate(()=>({
      ...window.__report,events:window.vrPoker?.events?.().filter(e=>e.id==="G5.13"||e.id.startsWith("tonic.")),
      holding:window.vrPoker?.state?.()?.hands?.right?.holds
    }));
    results.warnings=consoleLines.filter(s=>/^(warning|error|pageerror):/.test(s));
    results.files=files;results.missing=server.missing;
    write(out+"/report.json",JSON.stringify(results)+"\n");
  }finally{await close();await server.close();assert.deepEqual(before,siteHash(site));console.log("site unchanged")}
}

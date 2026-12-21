// Run from clean standalone build; pass an unused evidence directory.
import {launch,closeBrowser} from "../../tools/lib/browser.mjs";
import {serveDirs,siteHash} from "../../tools/lib/frozen.mjs";
import {distMark} from "../../tools/lib/diststamp.mjs";
import {pngOf} from "../../tools/lib/page.mjs";
import {build} from "vite";
import {mkdirSync,readFileSync,statfsSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";

const base="3b019415c5284aa799a15e670c8e1b92620ef874";
const dir=process.argv[2];
const info=(...args)=>console.log(new Date().toISOString(),...args);
function reserve(stage){
  const {bavail,bsize}=statfsSync(".");
  info(stage,"free",bavail*bsize,"required",8*2**30);
  assert(bavail*bsize>=8*2**30);
}
const stamp=JSON.parse(readFileSync("dist.stamp.json"));
assert(stamp.commit===base&&!stamp.changes&&!stamp.embedded&&stamp.lobbyStill&&stamp.index===distMark("dist"));
assert.equal(execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),base);
const hash=siteHash("dist");
info(stamp,hash);
const cal=JSON.parse(readFileSync("tools/lib/gate-runs/d9c954f5a/emulator-seat/emulator_seat.json"))
  .sessions.find(s=>s.input==="controller").calibration;
const offsets=Object.fromEntries(["left","right"].map(s=>[s,cal[s].gripFromSetPose]));
reserve("pose evaluation bundle");
const built=await build({configFile:false,publicDir:false,build:{write:false,minify:false,target:"es2022",
  lib:{entry:"tests/B16505/poses.js",formats:["iife"],name:"PoseObserver"}}});
const code=(Array.isArray(built)?built[0]:built).output.find(c=>c.isEntry).code;
const served=await serveDirs(["dist"]);
const url=served.address+"?xr=emulator&seed=1987&tier=rough&w=640&h=360";
info(url);
const pause=()=>new Promise(r=>setTimeout(r,10));
const pose={p:[0,1.55,0],q:[-.08,0,0,Math.sqrt(1-.08**2)]};
async function session(mode){
  reserve(mode);
  mkdirSync(dir+"/"+mode,{recursive:true});
  const {page,browser,consoleLines}=await launch({width:896,height:504});
  const errors=[];
  page.setDefaultTimeout(180000);
  page.on("pageerror",err=>{errors.push(String(err));info("pageerror",String(err))});
  page.on("console",m=>{if(m.text().startsWith("VISIT "))info(mode,m.text())});
  page.on("request",r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(served.address))errors.push(r.url())});
  let boot=0;
  const pump=async(test,cap)=>{
    for(let i=0;i<cap;i++){
      if(await page.evaluate(test)){info("pumped",i);return;}
      await page.evaluate(()=>{window.vrPokerEmulator.pump(1)});
      await pause();
    }
    throw Error("pump cap "+cap);
  };
  const sit=async()=>{
    await page.evaluate(({mode,pose})=>{
      const e=window.vrPokerEmulator;
      e.input(mode);e.setHead(pose);e.pump(2);
    },{mode,pose});
    await page.click("#sit");
    await pump(()=>{
      const v=window.vrPoker,h=v.headset.state();
      return !!(h.seat&&h.head&&h.presenting&&v.seated()&&document.body.dataset.page==="seated");
    },6000);
    const planner=await page.evaluateHandle("(()=>{\n"+code+"\nreturn PoseObserver.visit;})()");
    return planner.evaluateHandle((init,args)=>init(args),{mode,offsets});
  };
  const still=async label=>{
    reserve(mode+" "+label);
    const {tick,before,after,png}=await page.evaluate(async()=>{
      const v=window.vrPoker,h=v.headset,before=h.state().frames,tick=v.state().tick;
      const img=h.still();
      window.vrPokerEmulator.pump(1);
      return {tick,before,after:h.state().frames,png:await img};
    });
    const bytes=pngOf(png),file=dir+"/"+mode+"/"+label+".png";
    assert(bytes.length>1000&&bytes.toString("ascii",1,4)==="PNG");
    writeFileSync(file,bytes,{flag:"wx"});
    info("STILL",JSON.stringify({file,tick,before,after,width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),
      sha256:createHash("sha256").update(bytes).digest("hex"),
      blob:execFileSync("git",["hash-object",file],{encoding:"utf8"}).trim()}));
  };
  try{
    info(mode,browser.version());
    await page.goto(url);
    await page.waitForFunction(()=>window.vrPoker&&window.vrPokerEmulator?true:false,undefined,{polling:100});
    await page.evaluate(async()=>void(await window.vrPoker.ready));
    await pump(()=>document.body.dataset.picture==="game",400);
    const profile=await page.evaluate(()=>window.vrPokerEmulator.profile);
    info(mode,profile);assert.equal(profile,"Meta Quest 3");
    const first=await sit();
    for(const label of ["seated","ante","lift","fold","award","next","hold","farewell"]){
      reserve(mode+" "+label);
      const s=await first.evaluate((run,x)=>run(x),label);
      info("STEP",mode,label,JSON.stringify(s));
      if(label!=="farewell")await still(label);
    }
    await pump(()=>{
      const v=window.vrPoker,h=v.headset.state();
      return !v.seated()&&!h.on&&!h.presenting&&document.body.dataset.page==="first";
    },2000);
    const off=await page.evaluate(()=>{
      const v=window.vrPoker,w=v.state(),tick=w.tick;
      window.vrPokerEmulator.pump(5);
      return {tick,after:v.state().tick,over:w.game.over,h:v.headset.state(),
        nights:JSON.parse(localStorage.getItem("vr-poker.memory"))?.nightsPlayed};
    });
    info("LOBBY",JSON.stringify(off));
    assert(off.tick===off.after&&off.over&&off.nights===1&&await page.isVisible("#sit")&&await page.isEnabled("#sit"));
    const second=await sit();
    const fresh=await second.evaluate(run=>run("fresh"));
    info("RESEAT",mode,JSON.stringify(fresh));
    await still("fresh");
    assert(!errors.length&&!served.missing.length);
    info("PASS",mode);
  }finally{
    info(mode,JSON.stringify({errors,missing:served.missing,console:consoleLines.filter(x=>/^(error|warning|pageerror)/.test(x))}));
    await closeBrowser(browser);
  }
}
try{
  await session("controller");
  await session("hand");
}finally{
  await served.close();
  assert.deepEqual(siteHash("dist"),hash);
}

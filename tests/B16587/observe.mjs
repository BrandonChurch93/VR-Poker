import {launch,closeBrowser} from "../../tools/lib/browser.mjs";
import {serveDirs,siteHash} from "../../tools/lib/frozen.mjs";
import {distMark} from "../../tools/lib/diststamp.mjs";
import {pngOf} from "../../tools/lib/page.mjs";
import {build} from "vite";
import {readFileSync,statfsSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
const dir="tests/B16587/",pin="aa9f20014f2d2a0b3a55342026e4b7c5f229ff35";
const tree="4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798";
const copy=process.env.VRPOKER_REFERENCE_COPY;
const git=(...args)=>execFileSync("git",args,{encoding:"utf8"}).trim();
const log=(kind,data)=>console.log(JSON.stringify({utc:new Date().toISOString(),kind,data}));
const reserve=stage=>{
  const {bavail,bsize}=statfsSync("."),free=bavail*bsize,required=6*2**30;
  assert.equal(copy,process.cwd()+"/out/work/approved-"+tree);
  assert.equal(git("hash-object",copy+"/MANIFEST.sha256"),"2711c8ef8df9cac46f3d4573daa3ab9b33e768d0");
  assert.equal(execFileSync("sha256sum",["--strict","-c","MANIFEST.sha256"],{cwd:copy,encoding:"utf8"}).trim().split("\n").length,15);
  log("reserve",{stage,free,required,verified:15});assert(free>=required);
};
const stamp=JSON.parse(readFileSync("dist.stamp.json")),site=siteHash("dist");
assert.equal(git("rev-parse","HEAD"),pin);
assert.equal(git("rev-parse","HEAD:references/approved"),tree);
assert(stamp.commit===pin&&!stamp.changes&&!stamp.embedded&&stamp.index===distMark("dist"));
assert.equal(site.sha256,"6be5e591dc18d65ba26fe26abb139413ea5da8867b95fc2ab9beeb4ea7f3d760");
const cal=JSON.parse(readFileSync("tools/lib/gate-runs/d9c954f5a/emulator-seat/emulator_seat.json"))
  .sessions.find(s=>s.input==="controller").calibration;
const offsets=Object.fromEntries(["left","right"].map(s=>[s,cal[s].gripFromSetPose]));
reserve("external pose closure");
const compiled=await build({configFile:false,publicDir:false,logLevel:"silent",build:{write:false,minify:false,target:"es2022",
  lib:{entry:dir+"pose.js",formats:["iife"],name:"VisitPlanner"}}});
const code=(Array.isArray(compiled)?compiled[0]:compiled).output.find(c=>c.isEntry).code;
const served=await serveDirs(["dist"]),url=served.address+"?xr=emulator&seed=1987&tier=rough&w=640&h=360";
log("identity",{stamp,site,url,tree});
reserve("browser");
const {page,browser}=await launch({width:896,height:504});
let errors=0,external=0,phase="boot";
const ids=new Map();
function id(key){
  if(!key)return null;
  if(!ids.has(key))ids.set(key,ids.size+1);
  return ids.get(key);
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
try{
  page.setDefaultTimeout(90000);
  page.on("pageerror",()=>errors++);
  page.on("request",r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(served.address))external++});
  page.on("console",m=>{if(m.text().startsWith("BOUNDARY "))log("press",JSON.parse(m.text().slice(9)))});
  const cdp=await page.context().newCDPSession(page);
  const graph=(op,...args)=>log("graph",[phase,op,...args]);
  for(const event of ["contextCreated","contextChanged"]){
    cdp.on("WebAudio."+event,({context:c})=>graph(event,id(c.contextId),c.contextType,c.contextState,c.sampleRate));
  }
  cdp.on("WebAudio.contextWillBeDestroyed",e=>graph("contextGone",id(e.contextId)));
  cdp.on("WebAudio.audioNodeCreated",({node:n})=>graph("node",id(n.contextId),id(n.nodeId),n.nodeType));
  cdp.on("WebAudio.audioNodeWillBeDestroyed",e=>graph("gone",id(e.nodeId)));
  for(const [event,op] of [["nodesConnected","+"],["nodesDisconnected","-"]]){
    cdp.on("WebAudio."+event,e=>graph(op,id(e.sourceId),id(e.destinationId),e.sourceOutputIndex,e.destinationInputIndex));
  }
  await cdp.send("WebAudio.enable");
  await page.goto(url);
  await page.waitForFunction(()=>!!(window.vrPoker&&window.vrPokerEmulator),undefined,{polling:100});
  await page.evaluate(async()=>void(await window.vrPoker.ready));
  const pump=async test=>{
    for(let i=0;i<4000;i++){
      if(await page.evaluate(test))return;
      await page.evaluate(()=>{window.vrPokerEmulator.pump(1)});
      await wait(10);
    }
    throw Error("pump cap");
  };
  await pump(()=>document.body.dataset.picture==="game");
  const profile=await page.evaluate(()=>{
    const e=window.vrPokerEmulator;e.input("controller");e.setHead({p:[0,1.55,0],q:[-.08,0,0,Math.sqrt(1-.08**2)]});e.pump(2);
    return e.profile;
  });
  log("browser",{profile,version:browser.version()});
  const objects=async (name,objectGroup)=>{
    const {result}=await cdp.send("Runtime.evaluate",{expression:name+".prototype",objectGroup});
    return (await cdp.send("Runtime.queryObjects",{prototypeObjectId:result.objectId,objectGroup})).objects.objectId;
  };
  const read=async(objectId,fn)=>{
    const r=await cdp.send("Runtime.callFunctionOn",{objectId,functionDeclaration:String(fn),returnByValue:true});
    return r.result.value??{unavailable:true};
  };
  const contexts=await objects("AudioContext","identity");
  const clock=async label=>log("clock",{label,...await read(contexts,function(){
    const v=window.vrPoker,h=v.headset.state(),w=v.state();
    return {ms:performance.now(),page:document.body.dataset.page,on:h.on,presenting:h.presenting,
      frame:h.frames,tick:w.tick,seated:v.seated(),over:w.game.over,nights:w.talk.memory.nightsPlayed,
      audio:Array.from(this,a=>({state:a.state,time:a.currentTime,rate:a.sampleRate}))};
  })});
  const inspect=async label=>{
    await clock(label);
    try{
      const sources=await read(await objects("AudioBufferSourceNode","snapshot"),function(){
        return Array.from(this,s=>({time:s.context.currentTime,loop:s.loop,begin:s.loopStart,end:s.loopEnd,
          duration:s.buffer?.duration,channels:s.buffer?.numberOfChannels,rate:s.playbackRate.value}));
      });
      const panners=await read(await objects("PannerNode","snapshot"),function(){
        return Array.from(this,p=>({model:p.panningModel,p:[p.positionX.value,p.positionY.value,p.positionZ.value]}));
      });
      const count=await read(await objects("AudioContext","snapshot"),function(){return this.length});
      log("snapshot",{label,count,sources,panners});
    }finally{await cdp.send("Runtime.releaseObjectGroup",{objectGroup:"snapshot"})}
  };
  const planner=await page.evaluateHandle("(()=>{\n"+code+"\nreturn VisitPlanner.visitor;})()");
  async function seated(){
    await pump(()=>{
      const v=window.vrPoker,h=v.headset.state();
      return !!(h.seat&&h.head&&h.presenting&&v.seated()&&document.body.dataset.page==="seated");
    });
    return planner.evaluateHandle((fn,arg)=>fn(arg),offsets);
  }
  async function task(handle,label){
    phase=label;
    const r=await handle.evaluate((fn,label)=>fn(label),label);
    log("visit",r);return r;
  }
  async function still(label){
    reserve(label);
    const r=await page.evaluate(async()=>{
      const v=window.vrPoker,h=v.headset,tick=v.state().tick,before=h.state().frames,img=h.still();
      window.vrPokerEmulator.pump(1);
      return {tick,before,after:h.state().frames,png:await img};
    });
    const bytes=pngOf(r.png),file=dir+label+".png";
    writeFileSync(file,bytes,{flag:"wx"});
    log("still",{label,tick:r.tick,before:r.before,after:r.after,width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),
      sha256:createHash("sha256").update(bytes).digest("hex"),blob:git("hash-object",file)});
  }
  phase="sit";await clock("before-first-Sit");await page.click("#sit");await clock("after-first-click");
  const one=await seated();await task(one,"placed");await inspect("initial");
  await task(one,"ante");await still("ante");await inspect("ante");
  await task(one,"hold");await still("hold");await inspect("hold");
  await task(one,"leave");await inspect("leave");
  for(let i=0;i<24;i++){
    const r=await task(one,"farewell");
    if(r.over)break;
    await inspect("line-"+i);
    if(i===23)throw Error("farewell cap");
  }
  await clock("before-end-pump");phase="exit";
  await pump(()=>{const v=window.vrPoker,h=v.headset.state();return !h.on&&!h.presenting&&!v.seated()&&document.body.dataset.page==="first"});
  await clock("first-lobby");phase="second-click";
  await page.click("#sit");await clock("after-second-click");
  phase="second-session";const two=await seated();
  await inspect("before-first-fresh-draw");
  const fresh=await task(two,"fresh");await inspect("fresh");await still("fresh");await inspect("fresh-after");
  assert(fresh.nights===1&&!fresh.over&&fresh.player===200);
}finally{
  await closeBrowser(browser);await served.close();
  log("end",{errors,external,missing:served.missing.length,site:siteHash("dist")});
}

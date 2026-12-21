import {launch,closeBrowser} from "../../tools/lib/browser.mjs";
import {serveDirs,siteHash} from "../../tools/lib/frozen.mjs";
import {distMark} from "../../tools/lib/diststamp.mjs";
import {readFileSync,statfsSync} from "node:fs";
import assert from "node:assert/strict";
const log=obj=>console.log(JSON.stringify({utc:new Date().toISOString(),...obj}));
const stamp=JSON.parse(readFileSync("dist.stamp.json")), site=siteHash("dist");
assert(stamp.commit==="3b019415c5284aa799a15e670c8e1b92620ef874"&&!stamp.changes&&!stamp.embedded&&stamp.index===distMark("dist"));
assert.equal(site.sha256,"a293e01ee4df18fc3f9e86ae3c5f256c10571be66169c7bb7544bc64ed3be1d6");
const served=await serveDirs(["dist"]);
const url=served.address+"?xr=emulator&seed=1987&tier=rough&w=640&h=360";
const {bavail,bsize}=statfsSync("."),free=bavail*bsize,required=11*2**29;
log({stamp,site,url,free,required});assert(free>=required);
const {browser,page}=await launch({width:896,height:504});
let errors=0,external=0;
page.on("pageerror",()=>errors++);
page.on("request",r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(served.address))external++});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
try{
  page.setDefaultTimeout(120000);
  await page.goto(url);
  await page.waitForFunction(()=>!!(window.vrPoker&&window.vrPokerEmulator),undefined,{polling:100});
  await page.evaluate(async()=>void(await window.vrPoker.ready));
  async function until(test){
    for(let i=0;i<4000;i++){
      if(await page.evaluate(test))return;
      await page.evaluate(()=>{window.vrPokerEmulator.pump(1)});
      await wait(10);
    }
    throw Error("pump cap");
  }
  await until(()=>document.body.dataset.picture==="game");
  const profile=await page.evaluate(()=>{
    const e=window.vrPokerEmulator;
    e.input("controller");e.setHead({p:[0,1.55,0],q:[0,0,0,1]});e.pump(2);
    return e.profile;
  });
  log({browser:browser.version(),profile});
  await page.click("#sit");
  await until(()=>{
    const v=window.vrPoker,h=v.headset.state();
    return !!(h.seat&&h.head&&h.presenting&&v.seated()&&document.body.dataset.page==="seated");
  });
  const cdp=await page.context().newCDPSession(page);
  const proto=await cdp.send("Runtime.evaluate",{expression:"AudioContext.prototype"});
  const {objects}=await cdp.send("Runtime.queryObjects",{prototypeObjectId:proto.result.objectId});
  async function audio(){
    const r=await cdp.send("Runtime.callFunctionOn",{objectId:objects.objectId,returnByValue:true,
      functionDeclaration:String(function(){
        if(this.length!==1)return {count:this.length};
        const a=this[0],l=a.listener;
        const vec=name=>["X","Y","Z"].map(axis=>l[name+axis].value);
        return {count:this.length,state:a.state,time:a.currentTime,rate:a.sampleRate,
          p:vec("position"),f:vec("forward"),u:vec("up")};
      })});
    assert(!r.exceptionDetails);
    return r.result.value;
  }
  const initial=await audio();log({initial});assert.equal(initial.count,1);
  async function sample(label,sign,n,forced=false){
    const rows=await page.evaluate(({sign,n,forced})=>{
      const v=window.vrPoker,e=window.vrPokerEmulator,out=[];
      if(forced)v.step(0);
      for(let i=0;i<n;i++){
        const before=v.state().tick,frame=v.headset.state().frames;
        const yaw=sign*.23;
        e.setHead({p:[sign*.045,1.55,0],q:[0,Math.sin(yaw/2),0,Math.cos(yaw/2)]});
        e.pump(1);
        const h=v.headset.state(),w=v.state();
        out.push({before,tick:w.tick,frame,after:h.frames,sign,xr:h.head,world:w.hands.head,
          presenting:h.presenting,seated:v.seated(),calls:v.stats().calls});
        if(before===w.tick&&h.frames===frame+1)break;
        sign=-sign;
      }
      return out;
    },{sign,n,forced});
    const a=await audio();
    await wait(45);
    const b=await audio();
    const stable=await page.evaluate(()=>({frame:window.vrPoker.headset.state().frames,tick:window.vrPoker.state().tick}));
    log({label,rows,a,b,stable});
    const last=rows.at(-1);
    assert(rows.every(r=>r.presenting&&r.seated&&r.after===r.frame+1&&r.calls>0));
    assert(stable.frame===last.after&&stable.tick===last.tick);
    assert(a.state==="running"&&b.state==="running"&&(b.time-a.time)*b.rate>=256);
    return last;
  }
  const first=await sample("live-control",1,1);
  let zero=first.before===first.tick?first:null;
  let sign=-first.sign;
  for(let i=0;i<4&&!zero;i++){
    const row=await sample("live-burst-"+i,sign,6);
    if(row.tick===row.before)zero=row;
    sign=-row.sign;
  }
  const check=await sample("live-control-after",zero?zero.sign:sign,1);
  if(!zero&&check.before!==check.tick)await sample("forced-step-0-only",-check.sign,1,true);
}finally{
  await closeBrowser(browser);await served.close();
  log({errors,external,missing:served.missing.length,after:siteHash("dist")});
}

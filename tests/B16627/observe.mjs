import {launch,closeBrowser} from "../../tools/lib/browser.mjs";
import {serveDirs,siteHash} from "../../tools/lib/frozen.mjs";
import {distMark} from "../../tools/lib/diststamp.mjs";
import {readFileSync,statfsSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
const dir="tests/B16627/",pin="b96002ce8a4c68de198988a499ba32a401c0e5ed";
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
assert.equal(git("rev-parse","HEAD^{tree}"),"9c25c47009c657aef8e1d4894e47c539eb17a9d7");
assert.equal(git("diff","--name-only",pin,"--","src","tools","config","sound","package.json","package-lock.json"),"");
assert.equal(git("rev-parse","HEAD:references/approved"),tree);
assert(stamp.commit===pin&&!stamp.changes&&!stamp.embedded&&stamp.index===distMark("dist"));
assert.equal(stamp.index,"dc7adfa60fe92c27fdd7085696d5a2d71bc80652a3ec8066298cc43351ccbd4a");

const served=await serveDirs(["dist"]),url=served.address+"?preset=night.later&seed=1987&tier=rough&w=960&h=540";
log("identity",{stamp,site,url,tree,observer:git("hash-object",dir+"observe.mjs")});
reserve("browser");
const {page,browser}=await launch({width:1280,height:720,frameLimit:true});
let errors=0,external=0,phase="boot";
const nodeIds=new Map();
function id(key){
  if(!key)return null;
  if(!nodeIds.has(key))nodeIds.set(key,nodeIds.size+1);
  return nodeIds.get(key);
}
try{
  page.setDefaultTimeout(90000);
  page.on("pageerror",()=>errors++);
  page.on("request",r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(served.address))external++});
  const cdp=await page.context().newCDPSession(page);
  const edges=[];
  const graph=(op,...args)=>{if(op==="+")edges.push([phase,...args]);log("graph",[phase,op,...args])};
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

  page.on("response",r=>{if(r.url().includes("/coins."))log("fetch",[r.url(),r.status()])});
  await page.goto(url);
  await page.waitForFunction(()=>window.vrPoker?.ready);
  await page.evaluate(async()=>{await window.vrPoker.ready;window.vrPoker.step(0)});
  await page.click("#sit");
  await page.waitForFunction(()=>window.vrPoker.seated()&&document.body.dataset.page==="seated");
  const box=await page.locator("#view").boundingBox();
  log("desktop",{box,version:browser.version()});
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

  const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
  const still=async label=>{
    await frame();
    const bytes=await page.screenshot({type:"png",timeout:20000});
    const file=dir+label+".png";writeFileSync(file,bytes,{flag:"wx"});
    log("still",{label,tick,width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),
      sha256:createHash("sha256").update(bytes).digest("hex"),blob:git("hash-object",file)});
  };
  let tick=0;
  const history=[];
  async function until(end,stop=""){
    assert(end>=tick);const r=await page.evaluate(({end,start,stop})=>{
      const v=window.vrPoker,w=v.state(),events=[];
      if(w.tick!==start)throw Error("unexpected tick "+w.tick);
      const holdings=()=>[w.hands.left.holds,w.hands.right.holds];
      for(;w.tick<end;){
        const before=w.tick,held=holdings();
        v.step(1);
        if(w.tick!==before+1)throw Error("clock drift");
        const sounds=w.sound.events.filter(s=>s.tick===before);
        const things=w.things.happened.filter(e=>/^(made\.|bought\.|glass.You)/.test(e.id));
        const trace=before>=2035&&before<2110?{v:w.hands.more.right.v,last:w.hands.more.right.lastHeld,
          letGo:w.hands.more.right.letGoAt,coins:w.things.list.filter(t=>t.kind==="quarter").map(t=>
          [t.id,t.where,t.heldBy,t.data.quarterThrow,t.data.quarterAt,t.p,t.v,t.asleep])}:undefined;
        if(trace||sounds.length||things.length||w.game.happenings.length||String(holdings())!==String(held)||w.hands.presses.length)
          events.push(structuredClone({before,trace,things,sounds,game:w.game.happenings,holds:holdings(),press:w.hands.presses}));
        if(stop==="crack"&&sounds.some(e=>e.id==="coins.break")||
           stop==="free"&&!w.hands.right.holds||
           stop==="land"&&things.some(e=>e.what==="landed"&&e.id.startsWith("made.")))break;
      }
      const g=w.things.list.find(t=>t.id==="glass.You"),view=w.game.view;
      return {tick:w.tick,events,holds:holdings(),autoplay:w.hands.autoplay,counts:w.shop.coinCount,
        funds:w.shop.card.dollars,pot:view?.potDollars,total:view?.totalDollars,seats:view?.seats,
        pending:w.game.pending,step:w.game.stepNumber,glass:g&&[g.p,g.data.quarters],
        loose:w.things.list.filter(t=>t.kind==="quarter").map(t=>[t.id,t.where,t.p,t.data.inGlass,t.heldBy,t.data.quarterWith,t.asleep]),
        bought:w.shop.bought?.map(b=>[b.uid,b.item]),at:performance.now()};
    },{start:tick,end,stop});
    tick=r.tick;history.push(...r.events);log("sample",{phase,...r});return r;
  }
  async function move(t,x,y){
    await until(t);log("input",[tick,"move",x,y]);
    await page.mouse.move(box.x+box.width*x/1280,box.y+box.height*y/720);
  }
  async function button(t,op){await until(t);log("input",[tick,op]);await page.mouse[op]()}
  const down=t=>button(t,"down"),up=t=>button(t,"up");
  async function key(k,t,u){
    await until(t);log("input",[tick,k,"down"]);await page.keyboard.down(k);
    await until(u);log("input",[tick,k,"up"]);await page.keyboard.up(k);
  }
  async function reach(t,x,y,u,v,release,shift=false){
    await move(t,x,y);await until(t+24);log("input",[tick,"e","down"]);await page.keyboard.down("e");
    await move(t+84,u,v);await move(t+106,u,v);await until(t+116);
    if(shift){log("input",[tick,"Shift","down"]);await page.keyboard.down("Shift")}
    await down(t+116);
    if(shift){log("input",[tick,"Shift","up"]);await page.keyboard.up("Shift")}
    await until(release);log("input",[tick,"e","up"]);await page.keyboard.up("e");
  }
  await inspect("sit");
  phase="order";
  await move(30,643.752,618.675);await down(45);await key("f",135,138);await key("Tab",186,189);await up(237);
  await move(292,748.513,399.878);await down(302);await up(306);
  await move(381,816.819,431.381);await down(391);await up(395);
  await move(470,791.216,452.458);await down(480);await up(484);
  await key("Tab",559,562);await down(610);await key("f",625,628);await move(676,647.547,621.038);await up(721);
  const paid=await until(1305);assert(paid.bought.some(b=>b[1]==="quarters")&&paid.funds===190);
  await reach(1305,760.082,541.528,837.519,600.618,1437);
  await move(1527,1004.638,691.693);await until(1587);await frame();await inspect("rail");
  phase="crack";
  await page.keyboard.down("t");log("input",[tick,"t","down"]);
  const crack=await until(1627,"crack");await frame();await inspect("strike");
  await until(1627);await page.keyboard.up("t");log("input",[tick,"t","up"]);
  await up(1687);await until(1747);await frame();await inspect("loose");
  phase="pickup";
  await reach(1747,978.735,683.103,1009.923,707.138,1885,true);
  const scoop=await until(1975),coin=scoop.holds[1];
  const ids=scoop.loose.filter(x=>x[4]==="right").map(x=>x[0]);
  log("group",{coin,ids});
  assert(coin?.startsWith("made.")&&ids.length>1&&ids.includes(coin));
  const pt=await page.evaluate(()=>window.vrPoker.mouseAt([.12,.74,.32]));
  log("felt",pt);assert(pt.every(n=>Math.abs(n)<1));
  await move(1975,(1+pt[0])*640,(1-pt[1])*360);
  const wheel=async dy=>{log("input",[tick,"wheel",dy]);await page.mouse.wheel(0,dy);await frame()};
  await until(2005);await wheel(-900);await until(2035);
  await still("raised");await inspect("raised");
  await wheel(900);await until(2038);
  // No audio interception: ask CDP to enumerate objects in the same renderer once
  // a real source has been reported in the release window, before the next draw
  // can drop short-lived node references. The audio clock continues throughout.
  const samples=[],seen=[];
  const prototypes=await Promise.all(["AudioNode","PannerNode","AudioBufferSourceNode"].map(async name=>{
    const {result}=await cdp.send("Runtime.evaluate",{expression:name+".prototype",objectGroup:"native"});
    return [name,result.objectId];
  }));
  const sampleNative=async(name,prototypeObjectId,trigger)=>{
    const {objects}=await cdp.send("Runtime.queryObjects",{prototypeObjectId,objectGroup:"native"});
    const data=await read(objects.objectId,function(){
      return Array.from(this,n=>{
        if(n instanceof AudioBufferSourceNode)return {type:"buffer",length:n.buffer?.length,
          rate:n.buffer?.sampleRate,channels:n.buffer?.numberOfChannels,duration:n.buffer?.duration,
          speed:n.playbackRate.value,loop:n.loop,time:n.context.currentTime,state:n.context.state};
        if(n instanceof PannerNode)return {type:"panner",model:n.panningModel,
          position:[n.positionX.value,n.positionY.value,n.positionZ.value],time:n.context.currentTime};
        return null;
      }).filter(Boolean);
    });
    log("native",{trigger,name,data});
  };
  cdp.on("WebAudio.audioNodeCreated",({node:n})=>{
    if(phase!=="release"||n.nodeType!=="AudioBufferSource")return;
    seen.push(id(n.nodeId));
    if(seen.length===1)for(const [name,oid] of prototypes)
      samples.push(sampleNative(name,oid,seen[0]).catch(error=>log("enumerationError",String(error))));
  });
  phase="release";
  await up(2038);
  const flight=await until(2080,"free");
  await still("flight");
  const first=await until(2160,"land");await frame();await Promise.all(samples);await inspect("first");
  await still("first");
  log("releaseSources",seen);await cdp.send("Runtime.releaseObjectGroup",{objectGroup:"native"});
  phase="rebound";
  const last=2338;
  for(let i=0;tick<last&&i<40;i++){
    const wave=await until(last,"land");await frame();
    log("wave",{tick:wave.tick,landings:wave.events.flatMap(e=>e.things.filter(t=>t.what==="landed"))});
  }
  const after=await until(last);await frame();await inspect("settled");await still("settled");
  const rows=await page.evaluate(()=>window.vrPoker.state().sound.events.filter(e=>e.tick>=1527));
  log("tail",rows);
  const released=flight.tick-1;
  const groupEvents=history.filter(e=>e.before>=released).flatMap(e=>e.things.filter(h=>ids.includes(h.id)).map(h=>({tick:e.before,...h})));
  const landings=groupEvents.filter(h=>h.what==="landed");
  const sounds=rows.filter(r=>r.id?.startsWith("coins."));
  const scatter=sounds.filter(r=>r.id==="coins.scatter");
  const effects=edges.filter(e=>["release","rebound"].includes(e[0])&&e[2]===11);
  log("result",{coin,ids,released,first:first.tick-1,landings,sounds,effects,crack:crack.tick-1});
  const stamps=flight.events.at(-1)?.trace?.coins.filter(c=>ids.includes(c[0]));
  assert(stamps?.length===ids.length&&stamps.every(c=>c[2]===null&&c[3]===coin&&c[4]===released));
  assert.equal(ids.length,6);
  assert(landings.length>0&&landings[0].on==="felt");
  assert.equal(landings[0].tick,first.tick-1);
  assert.equal(scatter.length,2);assert.equal(scatter[0].tick,crack.tick-1);
  assert.equal(scatter[1].tick,landings[0].tick);assert.deepEqual(scatter[1].at,landings[0].at);
  assert.equal(scatter[1].source,null);assert.notEqual(scatter[1].take,scatter[0].take);
  assert.equal(sounds.filter(s=>s.id==="coins.single").length,0);
  assert.equal(effects.length,1);
  assert.deepEqual(after.seats,scoop.seats);
  assert.deepEqual([after.funds,after.total,after.pot,after.pending.actor,after.pending.what],[190,800,30,"You","ante"]);
  assert.equal(siteHash("dist").sha256,site.sha256);
}finally{
  await closeBrowser(browser);await served.close();
  log("end",{errors,external,missing:served.missing.length,site:siteHash("dist")});
}

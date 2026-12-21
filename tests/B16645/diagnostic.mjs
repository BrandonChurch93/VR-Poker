import {score} from "./measure.mjs";
import {install} from "./diagnostic-install.mjs";
import {launch,closeBrowser} from "../../tools/lib/browser.mjs";
import {serveDirs,siteHash} from "../../tools/lib/frozen.mjs";
import {distMark} from "../../tools/lib/diststamp.mjs";
import {readFileSync,statfsSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
const dir="tests/B16645/",pin="9cfe5d1111fed91d0147a57e2ae3263c829ffce8";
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
assert.equal(git("rev-parse","HEAD^{tree}"),"023e8ed730906df6892def99f77ede9a0d1cb2ff");
assert.equal(git("diff","--name-only",pin,"--","src","tools","config","sound","package.json","package-lock.json"),"");
assert.equal(git("rev-parse","HEAD:references/approved"),tree);
assert.equal(site.sha256,"529b88f32a64405b9cfa48392e4647dc1d1644ad8277e2de4c920462416d9645");
assert(stamp.commit===git("rev-parse","HEAD^")&&!stamp.changes&&!stamp.embedded&&stamp.index===distMark("dist"));
assert.equal(stamp.index,"dc7adfa60fe92c27fdd7085696d5a2d71bc80652a3ec8066298cc43351ccbd4a");

const served=await serveDirs(["dist"]),url=served.address+"?preset=night.later&seed=1987&tier=rough&w=960&h=540";
log("identity",{stamp,site,url,tree,observer:git("hash-object",dir+"diagnostic.mjs")});
reserve("browser");
const {page,browser}=await launch({width:1280,height:720,frameLimit:true});
let errors=0,external=0,phase="boot";
const ids=new Map();
function id(key){
  if(!key)return null;
  if(!ids.has(key))ids.set(key,ids.size+1);
  return ids.get(key);
}
try{
  page.setDefaultTimeout(90000);
  page.on("pageerror",()=>errors++);
  page.on("request",r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(served.address))external++});
  const cdp=await page.context().newCDPSession(page);
  const graphRows=[];
  const graph=(op,...args)=>{
    graphRows.push([phase,op,...args]);log("graph",[phase,op,...args]);
  };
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
  const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
  const call=async(objectId,fn,values=[],byValue=true)=>{
    const result=await cdp.send("Runtime.callFunctionOn",{objectId,functionDeclaration:String(fn),
      arguments:values.map(value=>({value})),returnByValue:byValue,awaitPromise:true,objectGroup:"measurement"});
    if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||"measurement exception");
    return byValue?result.result.value:result.result.objectId;
  };
  const has=(op,a,b)=>graphRows.some(([,o,x,y])=>o===op&&a===x&&b===y);
  for(const [x,y] of [[4,19],[19,5],[5,6],[6,2]])assert(has("+",x,y));
  phase="meter";
  const guard=await objects("WaveShaperNode","measurement");
  const handle=await call(guard,install,[readFileSync(dir+"meter.js","utf8")],false);
  const quiet=await call(handle,function(){return this.quiet()});
  log("quiet",quiet);
  assert.equal(quiet.outputs,0);
  let tick=0;
  async function until(end,stop=""){
    assert(end>=tick);const r=await call(handle,function({end,start,stop}){
      const v=window.vrPoker,w=v.state(),events=[];
      if(w.tick!==start)throw Error("unexpected tick "+w.tick);
      const holdings=()=>[w.hands.left.holds,w.hands.right.holds];
      for(;w.tick<end;){
        const before=w.tick,held=holdings(),startFrame=this.frame();
        v.step(1);
        const endFrame=this.frame();
        if(w.tick!==before+1)throw Error("clock drift");
        const sounds=w.sound.events.filter(s=>s.tick===before);
        const things=w.things.happened.filter(e=>/^(made\.|bought\.|glass.You)/.test(e.id));
        if(sounds.length||things.length||w.game.happenings.length||String(holdings())!==String(held)||w.hands.presses.length)
          events.push(structuredClone({before,startFrame,endFrame,things,sounds,game:w.game.happenings,holds:holdings(),press:w.hands.presses}));
        if(stop==="crack"&&sounds.some(e=>e.id==="coins.break")||
           stop==="glass"&&things.some(e=>e.what==="landed"&&e.on==="glass.You"&&e.id.startsWith("made.")))break;
      }
      const g=w.things.list.find(t=>t.id==="glass.You"),view=w.game.view;
      return {tick:w.tick,events,holds:holdings(),autoplay:w.hands.autoplay,counts:w.shop.coinCount,
        funds:w.shop.card.dollars,pot:view?.potDollars,total:view?.totalDollars,seats:view?.seats,
        pending:w.game.pending,step:w.game.stepNumber,glass:g&&[g.p,g.data.quarters],
        loose:w.things.list.filter(t=>t.kind==="quarter").map(t=>[t.id,t.where,t.p,t.data.inGlass,t.heldBy]),
        bought:w.shop.bought?.map(b=>[b.uid,b.item]),at:performance.now()};
    },[{start:tick,end,stop}]);
    tick=r.tick;log("sample",{phase,...r});return r;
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
  async function reach(t,x,y,u,v,release){
    await move(t,x,y);await until(t+24);log("input",[tick,"e","down"]);await page.keyboard.down("e");
    await move(t+84,u,v);await move(t+106,u,v);await down(t+116);
    await until(release);log("input",[tick,"e","up"]);await page.keyboard.up("e");
  }

  phase="order";
  await move(30,643.752,618.675);await down(45);await key("f",135,138);await key("Tab",186,189);await up(237);
  await move(292,748.513,399.878);await down(302);await up(306);
  await move(381,816.819,431.381);await down(391);await up(395);
  await move(470,791.216,452.458);await down(480);await up(484);
  await key("Tab",559,562);await down(610);await key("f",625,628);await move(676,647.547,621.038);await up(721);
  const paid=await until(1305);assert(paid.bought.some(b=>b[1]==="quarters")&&paid.funds===190);
  await reach(1305,760.082,541.528,837.519,600.618,1437);
  await move(1527,1004.638,691.693);await until(1587);await frame();
  phase="crack";
  await page.keyboard.down("t");log("input",[tick,"t","down"]);
  const crack=await until(1627,"crack");await frame();
  await until(1627);await page.keyboard.up("t");log("input",[tick,"t","up"]);
  await up(1687);await until(1747);await frame();
  phase="pickup";
  await reach(1747,978.735,683.103,1009.923,707.138,1885);
  const one=await until(1975);const coin=one.holds.find(Boolean);
  assert(coin?.startsWith("made.")&&one.holds.filter(Boolean).length===1);
  const pt=await page.evaluate(()=>{const v=window.vrPoker,[x,y,z]=v.state().things.list.find(t=>t.id==="glass.You").p;
    return v.mouseAt([x,y+.05,z])});
  log("mouth",pt);assert(pt.every(n=>Math.abs(n)<1));
  await move(1975,(1+pt[0])*640,(1-pt[1])*360);
  await until(2035);
  await frame();
  phase="bed";
  const armed=await call(handle,function(){return this.arm()});
  log("armed",armed);
  assert.equal(armed.tick,2035);
  phase="release";
  await up(2035);
  const contact=await until(2073,"glass");
  const hit=contact.events.find(e=>e.things.some(h=>h.id===coin&&h.what==="landed"&&h.on==="glass.You"));
  assert(hit);
  const start=contact.events[0].startFrame;
  log("bracket",{start,hit:[hit.startFrame,hit.endFrame],tick:hit.before});
  await frame();
  // Original score, including its original full-width gate, still runs.
  // A separate diagnostic is permitted ONLY for a continuous +/-1s span.
  const analysis=`async function(before,after){
    const {full,partial}=await this.acquire(before);
    const primary=(${String(score)});
    const local=(${String(score).replace("const n=144000","const n=48000")});
    const short=partial&&after-before<=24000?
      await local.call({finish:async()=>partial},before,after):null;
    const long=await primary.call({finish:async()=>full},before,after);
    return {short,long};
  }`;
  const {short,long:measures}=await call(handle,analysis,[hit.startFrame,hit.endFrame]);
  log("partialOnly",short);
  log("measures",measures);
  phase="complete";
  const fileInfo=(measures.controls??[]).map(({file,sha256})=>{
    const digest=createHash("sha256").update(readFileSync("dist/"+file)).digest("hex");
    assert.equal(digest,sha256);return [file,digest];
  });
  const tap=graphRows.filter(([p,o,x])=>p==="meter"&&o==="+"&&x===6);
  const guardDisconnect=graphRows.filter(([,o,x])=>o==="-"&&x===6);
  const release=graphRows.filter(([p,o,,,name])=>p==="release"&&o==="node"&&name==="AudioBufferSource");
  log("result",{tap,guardDisconnect,release,fileInfo,coin,crackEnd:crack.tick,after:contact.tick});
  assert.equal(tap.length,1);assert.equal(guardDisconnect.length,0);
  assert.equal(release.length,1);assert.equal(contact.tick,2073);
  assert.equal(hit.before,2072);assert.equal(hit.sounds.length,1);assert.equal(hit.sounds[0].id,"coins.single");
  assert.equal(hit.sounds[0].take,1);assert.equal(contact.counts.inGlass,1);
  assert.equal(contact.glass[1],1);
  assert.deepEqual(contact.seats,one.seats);
  assert.deepEqual([contact.funds,contact.total,contact.pot,contact.pending.actor,contact.pending.what],[190,800,30,"You","ante"]);
  assert.equal(measures.meta.tick,2073);assert.equal(measures.sides?.length,2);
  assert.equal(siteHash("dist").sha256,site.sha256);
  assert.equal(errors+external+served.missing.length,0);
}finally{
  await closeBrowser(browser);await served.close();
  log("end",{errors,external,missing:served.missing.length,site:siteHash("dist")});
}

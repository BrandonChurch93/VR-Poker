// Local, read-only browser probe. Input goes through real page mouse/keyboard handlers only.
import assert from "node:assert/strict";
import {readFileSync as read,writeFileSync as write,mkdirSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {launch} from "../../tools/lib/browser.mjs";
import {serveDirs,siteHash} from "../../tools/lib/frozen.mjs";
import {getHouseCardLayout} from "../../src/shop/card.ts";
import {cardPointOfUv,cardPoseOfWorld,cardStateOfWorld} from "../../src/shop/touch.ts";
import {add,rot} from "../../src/hands/math.ts";
const [site,out]=process.argv.slice(2);
mkdirSync(out);
const hash=b=>createHash("sha256").update(b).digest("hex");
const before=siteHash(site);
console.log({before});
assert.equal(before.sha256,"0d3419ed9e1128468e5e430a2b52de3629edd22f10aeaf93518fd55ead170d96");
const manifest=JSON.parse(read("public/audio/manifest.json"));
const names={};
for(const [id,item] of Object.entries(manifest.items)){
  if(item.kind!=="line"&&!/^(tonic|cards|money)./.test(id))continue;
  for(const p of item.pieces)for(const set of Object.values(manifest.sets)){
    const f="public/audio/"+set.dir+"/"+p.file+"."+set.ext;
    if(existsSync(f))names[hash(read(f))]=p.file+"."+set.ext;
  }
}
const server=await serveDirs([site]);
const {page,close,consoleLines}=await launch({width:960,height:540,frameLimit:true});
const trace=[];
const snap=async()=>page.evaluate(()=>{
  const v=window.vrPoker,w=v.state(),b=w.things.list.find(t=>t.kind==="tonic");
  return {tick:w.tick,mode:w.mode,seed:w.seed,ask:w.game.pending?.what,actor:w.game.pending?.actor,
    step:w.game.stepNumber,stage:w.game.view?.stage,count:w.game.view?.player?.cards?.length,
    left:w.hands.left.holds,right:w.hands.right.holds,open:w.shop.cardOpen,card:w.shop.card,
    bought:w.shop.bought.map(x=>x.uid),bald:w.shop.hair.salBald,head:w.men.Sal.headDrawn,
    b:b&&{id:b.id,p:b.p,where:b.where,asleep:b.asleep,path:!!b.data.path},
    deals:v.events().filter(e=>e.id==="cards.deal"&&e.action==="play").length};
});
const mark=async name=>{
  const a=await snap();trace.push({name,...a});
  const {head,card,...rest}=a;console.log(name,JSON.stringify(rest));return a;
};
const until=async(ok,n,label)=>{
  let a=await snap(),t=a.tick;
  while(!ok(a)){
    if(a.tick-t>=n)throw Error(label+" "+JSON.stringify(a));
    await page.waitForTimeout(65);a=await snap();
  }
  return a;
};
const wait=async n=>{const t=(await snap()).tick;await until(a=>a.tick>=t+n,n+60,"wait");};
const shot=async name=>{
  const a=await mark(name+"-pre");
  const image=await page.screenshot({type:"png",path:out+"/"+name+".png",timeout:30000});
  const b=await mark(name+"-post");
  console.log("image",name,a.tick,b.tick,hash(image));
};
let box,x=0,y=0;
const move=async(a,b,steps=1)=>{
  x=Math.max(-.99,Math.min(.99,a));y=Math.max(-.99,Math.min(.99,b));
  await page.mouse.move(box.x+(1+x)*box.width/2,box.y+(1-y)*box.height/2,{steps});
};
const point=async(p,steps=1)=>{
  const a=await page.evaluate(p=>window.vrPoker.mouseAt(p),p);
  assert(a);await move(a[0],a[1],steps);
};
const tap=async(press,rest=90)=>{
  const w=await page.evaluate(()=>{const w=window.vrPoker.state();return {shop:{cardOpen:w.shop.cardOpen,card:w.shop.card},things:{list:w.things.list.filter(t=>t.kind==="house_card")},hands:w.hands};});
  const target=getHouseCardLayout(cardStateOfWorld(w)).regions.find(r=>r.press===press);
  assert(target,press+" absent "+JSON.stringify(w.shop));
  const [u,v,U,V]=target.uv;
  await point(cardPointOfUv(cardPoseOfWorld(w),(u+U)/2,(v+V)/2),5);
  await wait(26);
  console.log("aim",press,x,y);
  await page.mouse.down();await wait(7);await page.mouse.up();await wait(rest);
  const z=await mark(press);console.log(z.card);
};
try{
  await page.addInitScript(()=>{
    // Observe native decode and start calls. No samples or event payloads are altered.
    const audio=window.__audio=[], decoded=new WeakMap(), nodes=new WeakMap();
    const decode=BaseAudioContext.prototype.decodeAudioData,start=AudioBufferSourceNode.prototype.start,connect=AudioNode.prototype.connect;
    BaseAudioContext.prototype.decodeAudioData=function(...args){
      const digest=crypto.subtle.digest("SHA-256",args[0]);
      const promise=decode.apply(this,args);
      promise.then(b=>{const row={};decoded.set(b,row);digest.then(h=>row.hash=Array.from(new Uint8Array(h),n=>n.toString(16).padStart(2,"0")).join(""));},()=>{});
      return promise;
    };
    AudioNode.prototype.connect=function(...args){
      const result=connect.apply(this,args);
      if(args[0] instanceof AudioNode){let a=nodes.get(this);if(!a)nodes.set(this,a=[]);a.push(args[0]);}
      return result;
    };
    AudioBufferSourceNode.prototype.start=function(...args){
      const result=start.apply(this,args);
      const row={decoded:decoded.get(this.buffer),tick:window.vrPoker?.state()?.tick,state:this.context.state,when:args[0],offset:args[1],now:this.context.currentTime,duration:this.buffer?.duration};
      audio.push(row);
      setTimeout(()=>{
        const path=(n,seen=[])=>{
          if(seen.includes(n)||seen.length>24)return null;
          if(n===this.context.destination)return ["destination"];
          for(const m of nodes.get(n)||[]){
            const trail=path(m,[...seen,n]);
            if(trail)return [n.constructor.name+(n.gain?":"+n.gain.value:""),...trail];
          }
          return null;
        };
        row.path=path(this);row.elapsed=this.context.currentTime-row.now;
      },350);
      return result;
    };
  });
  await page.goto(server.address+"?seed=877&w=768&h=432");
  await page.locator("#sit").click({timeout:120000});
  await page.waitForFunction(()=>window.vrPoker?.seated(),null,{timeout:120000});
  box=await page.locator("#view").boundingBox();
  console.log("viewport",box);
  await mark("sit");
  await until(a=>a.actor==="You"&&a.ask==="ante",7200,"first ante");
  await wait(120);await mark("ante prompt");
  const category="shop.category:Bad ideas";
  await tap(category);
  if(!(await snap()).open)await tap(category);
  if((await snap()).card?.category!=="Bad ideas")await tap(category);
  await tap("shop.tile:tonic");
  if((await snap()).card?.selected!=="tonic")await tap("shop.tile:tonic");
  await tap("shop.buy");
  await until(a=>a.b?.asleep&&a.b.where==="table"&&!a.b.path,2100,"delivery");
  await wait(70);
  const delivered=await mark("delivered");
  await point(delivered.b.p,6);await wait(28);await page.keyboard.down("e");await wait(60);
  await point((await snap()).b.p,3);await wait(25);await point((await snap()).b.p);await wait(16);
  await page.mouse.down();await wait(115);await page.keyboard.up("e");await wait(85);
  const held=await mark("held");assert.equal(held.right,delivered.b.id);
  await move(.46,-.52,8);await wait(37);await page.keyboard.down("t");await wait(12);await page.keyboard.up("t");await wait(50);
  await page.keyboard.press("Tab");await wait(6);await page.mouse.up();await wait(20);
  await tap("shop.back");await tap("shop.tile:hairspray");await tap("shop.buy",50);
  await page.keyboard.press("Tab");await wait(6);await page.mouse.down();await wait(4);
  const aim=async a=>{const h=a.head;await point(add(h.p,rot(h.q,[0,.75*h.halfM[1],0])));};
  const armed=await mark("armed");await aim(armed);await wait(15);
  await page.keyboard.down("e");await wait(12);await page.keyboard.down("t");
  for(;;){
    const a=await snap();
    if(!a.bald)break;
    assert(a.tick-armed.tick<1150&&a.right===held.right,"no contact "+JSON.stringify(a));
    await aim(a);await page.waitForTimeout(17);
  }
  await mark("growth");await page.keyboard.up("t");await wait(7);await page.keyboard.up("e");
  await move(.74,-.37,18);await wait(62);
  const away=await mark("withdrawing");assert.equal(away.right,held.right);
  await shot("withdraw");
  await move(.48,-.74,12);await wait(65);
  await shot("carry");
  await page.mouse.up();await wait(120);
  const down=await mark("released");
  if(down.left||down.right||down.b.where!=="table")console.error("Unexpected release",down);
  await move(-.75,.76,7);await wait(95);await shot("down");
  const ready=await mark("ante key");assert(ready.actor==="You"&&ready.ask==="ante");
  await page.keyboard.press("a");
  await until(a=>a.step>ready.step&&a.deals>ready.deals,2200,"deal");
  await wait(200);
  await shot("dealt");
  const final=await mark("finished");
  assert(!final.left&&!final.right&&!final.bald&&final.b.where==="table");
  const ev=await page.evaluate(()=>window.vrPoker.events().filter(e=>e.action==="play"));
  for(const id of ["tonic.open","tonic.splash","tonic.grow"])assert.equal(ev.filter(e=>e.id===id).length,1,id);
  console.log("input path passed");
}catch(e){
  console.error(e);process.exitCode=1;
  await mark("failed").catch(console.error);
  await page.screenshot({path:out+"/failed.png",timeout:15000}).catch(console.error);
}finally{
  try{
    const events=await page.evaluate(()=>window.vrPoker?.events());
    const audio=await page.evaluate(()=>window.__audio);
    for(const row of audio)row.file=names[row.decoded?.hash];
    const keep=events?.filter(e=>e.kind==="line"||/^(tonic|cards|money)./.test(e.id));
    console.log("events",JSON.stringify(keep?.filter(e=>/^tonic\.|^G5\./.test(e.id))));
    console.log("web audio",audio.length,audio.filter(a=>a.file).length,audio.filter(a=>/tonic\.|G5\./.test(a.file)).map(a=>[a.tick,a.file,a.state]));
    console.log("missing",server.missing,"warnings/errors",consoleLines.filter(s=>/^(error|warning|pageerror):/.test(s)).length);
    for(const [k,v] of Object.entries({events:keep,audio,trace,console:consoleLines}))write(out+"/"+k+".json",JSON.stringify(v,null,2)+"\n");
  } finally {
    await close();await server.close();assert.deepEqual(before,siteHash(site));console.log("site unchanged");
  }
}

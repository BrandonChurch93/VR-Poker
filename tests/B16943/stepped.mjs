// Desktop, manually stepped. Read game state; send input only through Playwright.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {createHash} from "node:crypto";
import {transformSync} from "esbuild";
import {siteHash,serveDirs} from "../../tools/lib/frozen.mjs";
import {launch} from "../../tools/lib/browser.mjs";
import {getHouseCardLayout} from "../../src/shop/card.ts";
import {cardPoseOfWorld,cardStateOfWorld,cardPointOfUv} from "../../src/shop/touch.ts";
import {add,rot} from "../../src/hands/math.ts";

const [site,out]=process.argv.slice(2),before=siteHash(site);
const sha=data=>createHash("sha256").update(data).digest("hex");
assert.equal(before.sha256,"0d3419ed9e1128468e5e430a2b52de3629edd22f10aeaf93518fd55ead170d96");
// Use only the existing rAF queue, without loading an emulator, headset or scene.
const source=readFileSync("tools/emulator/xr-emulator.ts","utf8");
const subset=source.slice(source.indexOf("export const LOST_CONTEXT"),source.indexOf("export type Emulator ="));
const pump=transformSync(subset.replaceAll("export ","")+"\nwindow.__pump=installFramePump();",{loader:"ts",format:"iife"}).code;
assert(!/XRDevice|iwer|installEmulator/.test(pump));
console.log({before,pump:sha(pump)});
if(out==="--static")process.exit(0);
mkdirSync(out);
const started=Date.now(), seconds=()=>((Date.now()-started)/1000).toFixed(3);
const server=await serveDirs([site]);
const {page,close,consoleLines}=await launch({width:960,height:540,frameLimit:true}).catch(async e=>{await server.close();throw e});
const save=(k,data)=>writeFileSync(out+"/"+k+".json",JSON.stringify(data)+"\n");
const marks=[];
let box,x=0,y=-.2;
const step=(n=1,stop="")=>page.evaluate(([n,stop])=>window.__walk(n,stop),[n,stop]);
const mark=async name=>{
  const row={name,seconds:seconds(),...await step(0)};
  marks.push(row);save("marks",marks);console.log(name,row.seconds,JSON.stringify(row));return row;
};
const shot=async name=>{
  const state=await mark(name);
  const view=await page.evaluate(async()=>{
    const v=window.vrPoker,at=v.state().tick,image=await v.still("eyes");
    return {at,after:v.state().tick,image,queued:window.__pump.pending()};
  });
  assert.equal(view.at,state.tick);assert.equal(view.after,state.tick);assert(view.queued>0);
  const data=Buffer.from(view.image.split(",")[1],"base64");
  writeFileSync(out+"/"+name+".png",data);console.log("image",name,state.tick,seconds(),sha(data),data.length);
};
async function move(a,b,n){
  for(let k=n;k>0;k--){
    x+=(a-x)/k;y+=(b-y)/k;
    await page.mouse.move(box.x+(1+x)*box.width/2,box.y+(1-y)*box.height/2);
    await step();
  }
  await step(10);
}
async function point(p,n=20){
  const q=await page.evaluate(p=>window.vrPoker.mouseAt(p),p);
  assert(q);await move(...q,n);
}
async function button(kind,n){await page.mouse[kind]();await step(n)}
async function key(code,kind,n){await page.keyboard[kind](code);await step(n)}
async function swap(){await key("Tab","down",1);await key("Tab","up",3)}
async function tap(id,rest=120){
  const w=await page.evaluate(()=>{
    const w=window.vrPoker.state();
    return {shop:{cardOpen:w.shop.cardOpen,card:w.shop.card},things:{list:w.things.list.filter(t=>t.kind==="house_card")},hands:w.hands};
  });
  const region=getHouseCardLayout(cardStateOfWorld(w)).regions.find(r=>r.press===id);
  assert(region,id);const [u,v,U,V]=region.uv;
  await point(cardPointOfUv(cardPoseOfWorld(w),(u+U)/2,(v+V)/2));
  await button("down",8);await button("up",rest);await mark(id);
}
async function aim(h){
  const p=add(h.p,rot(h.q,[0,.75*h.halfM[1],0]));
  const q=await page.evaluate(p=>window.vrPoker.mouseAt(p),p);
  return q.map(c=>Math.max(-.99,Math.min(.99,c)));
}
try{
  await page.addInitScript(()=>{
    const inputs=window.__inputs=[];
    for(const type of ["pointermove","pointerdown","pointerup","pointercancel","keydown","keyup","click"]){
      window.addEventListener(type,e=>inputs.push({tick:window.vrPoker?.state?.()?.tick,type,trusted:e.isTrusted,
        target:e.target.id||e.target.tagName,code:e.code,x:e.clientX,y:e.clientY,buttons:e.buttons}),true);
    }
  });
  await page.goto(server.address+"?seed=877&w=768&h=432");
  await page.locator("#sit").click({timeout:120000});
  await page.waitForFunction(()=>window.vrPoker.seated()&&document.body.dataset.page==="seated",null,{timeout:60000});
  box=await page.locator("#view").boundingBox();
  await page.evaluate("window.vrPoker.step(0);"+pump);
  await page.waitForFunction(()=>window.__pump.pending()>0,null,{polling:100,timeout:15000});
  console.log("seat",seconds(),box,await page.evaluate(()=>{
    const gl=document.querySelector("#view").getContext("webgl2"),ext=gl.getExtension("WEBGL_debug_renderer_info");
    return {renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),w:gl.drawingBufferWidth,h:gl.drawingBufferHeight};
  }));
  await page.evaluate(()=>{
    const v=window.vrPoker,w=v.state();
    const proof=window.__proof={first:w.tick,ticks:0,transitions:[],happenings:[],settled:null,broken:[],growth:null};
    let prev="/",released=false;
    const bottle=()=>w.things.list.find(r=>r.id===w.shop.bought[0]?.uid);
    window.__walk=(n,stop)=>{
      for(let i=0;i<n;i++){
        const tick=w.tick;
        v.step(1);proof.ticks++;
        if(w.tick!==tick+1||v.state()!==w||w.mode!=="live"||w.seed!==877||w.hands.autoplay)throw Error("unexpected clock or source");
        const b=bottle(),l=w.hands.left.holds,r=w.hands.right.holds,k=(l||"")+"/"+(r||"");
        if(k!==prev){
          proof.transitions.push({tick,k,b:b?.id,where:b?.where,at:b?.p?.slice()});
          if(prev!=="/"&&k==="/")released=true;
          prev=k;
        }
        if(l||r&&(r!==b?.id||b?.heldBy!=="right"||b?.where!=="hand")||released&&(r||b?.heldBy))proof.broken.push(tick);
        if(released&&b?.asleep&&b.where==="table"&&proof.settled===null)proof.settled=tick;
        if(!w.shop.hair.salBald&&proof.growth===null)proof.growth=tick;
        for(const h of w.game.happenings)if(h.kind==="money_spent"||h.seat==="You"&&["ante_paid","move"].includes(h.kind))
          proof.happenings.push({tick,kind:h.kind,what:h.what,dollars:h.dollars,move:h.move});
        if(stop==="ante"&&w.game.pending?.actor==="You"&&w.game.pending.what==="ante"||
           stop==="delivery"&&b?.asleep&&b.where==="table"&&!b.data.path||
           stop==="deal"&&w.sound.events.some(e=>e.id==="cards.deal"&&e.action==="play")||
           stop==="turn"&&w.game.pending?.actor==="You"&&w.game.pending.what==="turn")break;
      }
      const b=bottle(),h=w.men.Sal.headDrawn;
      return {tick:w.tick,mode:w.mode,seed:w.seed,actor:w.game.pending?.actor,ask:w.game.pending?.what,stage:w.game.view?.stage,
        left:w.hands.left.holds,right:w.hands.right.holds,bald:w.shop.hair.salBald,
        head:h&&{p:h.p,q:h.q,halfM:h.halfM},b:b&&{id:b.id,p:b.p,where:b.where,asleep:b.asleep},
        open:w.shop.cardOpen,selected:w.shop.card?.selected,orders:w.shop.bought.map(o=>o.uid)};
    };
  });
  await mark("seat");await step(6000,"ante");const ante=await mark("prompt");
  assert.equal(ante.ask,"ante");assert.equal(ante.actor,"You");await step(120);
  await tap("shop.category:Bad ideas");await tap("shop.category:Bad ideas");
  await tap("shop.tile:tonic");await tap("shop.buy");
  await step(2100,"delivery");await step(70);
  const delivery=await mark("delivered");assert(delivery.b.asleep);
  await point(delivery.b.p,24);await key("e","down",60);
  await point((await step(0)).b.p,18);await point((await step(0)).b.p,6);
  await button("down",120);await key("e","up",90);
  const held=await mark("held");assert.equal(held.right,delivery.b.id);
  await move(.46,-.52,30);await key("t","down",12);await key("t","up",50);
  await swap();await button("up",20);await tap("shop.back");await tap("shop.tile:hairspray");await tap("shop.buy",55);
  await swap();await button("down",3);await shot("before");
  await move(...await aim((await step(0)).head),12);await key("e","down",12);await key("t","down",1);
  let a=await step(0);
  for(let i=0;i<800&&a.bald;i++){
    assert.equal(a.right,held.right);[x,y]=await aim(a.head);
    await page.mouse.move(box.x+(1+x)*box.width/2,box.y+(1-y)*box.height/2);
    a=await step();
  }
  assert(!a.bald,"no growth");await shot("growth");
  await key("t","up",7);await key("e","up",1);await move(.74,-.37,18);await step(52);await mark("away");
  await move(.48,-.74,12);await step(55);const carry=await mark("carry");assert.equal(carry.right,held.right);
  await button("up",120);await mark("released");await move(-.75,.76,7);await step(85);await shot("settled");
  await page.keyboard.press("a");await step(2400,"deal");await step(210);await shot("deal");
  await step(1200,"turn");const final=await mark("turn");
  const {events,proof,inputs}=await page.evaluate(()=>({events:window.vrPoker.events(),proof:window.__proof,inputs:window.__inputs}));
  console.log("proof",JSON.stringify(proof),"trusted",inputs.filter(e=>e.trusted).length,inputs.length);
  assert(inputs.every(e=>e.trusted)&&inputs.some(e=>e.code==="KeyA")&&inputs.some(e=>e.type==="pointerdown"&&e.target==="view"));
  assert.deepEqual(proof.broken,[]);assert.deepEqual(proof.transitions.map(r=>r.k),["/"+held.right,"/"]);
  assert(proof.transitions[1].tick>=carry.tick&&proof.settled!==null);
  assert.equal(proof.happenings.filter(h=>h.kind==="ante_paid").length,1);
  assert.equal(proof.happenings.filter(h=>h.kind==="money_spent"&&h.what==="tonic").length,1);
  assert(final.b.asleep&&final.b.where==="table"&&!final.bald&&!final.left&&!final.right&&final.actor==="You"&&final.ask==="turn");
  for(const id of ["tonic.open","tonic.splash","tonic.grow","G5.13"])assert.equal(events.filter(e=>e.id===id&&e.action==="play").length,1,id);
  assert(events.some(e=>e.id==="cards.deal"&&e.action==="play"&&e.tick>carry.tick));
  assert.deepEqual(server.missing,[]);console.log("PASS stepped desktop",seconds());
}catch(e){
  process.exitCode=1;console.error(e);
  await mark("failure").catch(console.error);
}finally{
  try{
    const evidence=await page.evaluate(()=>({inputs:window.__inputs,proof:window.__proof,events:window.vrPoker?.events?.().filter(e=>
      e.action==="play"&&/^(G5\.|tonic\.|cards\.deal)/.test(e.id))}));
    for(const [name,data] of Object.entries(evidence))if(data)save(name,data);
    save("warnings",consoleLines.filter(s=>/^(warning|error|pageerror):/.test(s)));
  }finally{
    await close();await server.close();assert.deepEqual(siteHash(site),before);console.log("unchanged",seconds());
  }
}

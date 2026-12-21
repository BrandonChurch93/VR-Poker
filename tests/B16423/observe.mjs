// B16423: one live seat. Native inputs only. No game mutation or clock stepping.
import { createServer } from "vite";
import { launch } from "../../tools/lib/browser.mjs";
import { appendFileSync } from "node:fs";
import assert from "node:assert/strict";
const raw = new URL("./observed.jsonl", import.meta.url);
const emit = o => appendFileSync(raw, JSON.stringify(o)+"\n");
const say = (event,data) => { const row={time:new Date().toISOString(),event,data}; emit(row); console.log(JSON.stringify(row)); };
const server=await createServer({server:{host:"127.0.0.1",hmr:false,watch:null},logLevel:"error",clearScreen:false});
let opened;
try {
  await server.listen();
  opened=await launch({width:1280,height:720});
  const {context,page,browser}=opened;
  page.setDefaultTimeout(180000);
  page.on("pageerror",e=>say("pageerror",String(e).slice(0,300)));
  page.on("console",m=>{if(m.text().startsWith("@423:"))emit(JSON.parse(m.text().slice(5)));});
  const cdp=await context.newCDPSession(page),scripts=[];
  cdp.on("Debugger.scriptParsed",e=>{if(e.url.includes("/src/"))scripts.push(e);});
  await cdp.send("Debugger.enable");
  const spot=async(file,marker,record)=>{
    const found=scripts.find(e=>new URL(e.url).pathname==="/src/"+file+".ts");
    assert(found,file);
    const {scriptSource}=await cdp.send("Debugger.getScriptSource",{scriptId:found.scriptId});
    const lines=scriptSource.split("\n");
    const lineNumber=lines.findIndex(x=>x.includes(marker));
    assert(lineNumber>=0,marker);
    const {actualLocation}=await cdp.send("Debugger.setBreakpoint",{
      location:{scriptId:found.scriptId,lineNumber,columnNumber:0},
      condition:'(console.debug("@423:"+JSON.stringify('+record+')),false)'});
    say("logpoint",{file,line:actualLocation.lineNumber+1,stmt:lines[actualLocation.lineNumber].trim().slice(0,110)});
  };
  const url=server.resolvedUrls.local[0]+"?seed=16423&w=640&h=360";
  say("open",{url,version:browser.version()});
  await page.goto(url,{waitUntil:"load"});
  await page.waitForFunction(()=>window.vrPoker?.ready);
  await page.evaluate(()=>window.vrPoker.ready);
  await page.click("#sit");
  await page.waitForFunction(()=>window.vrPoker.seated());
  const read=()=>page.evaluate(()=>{
    const w=window.vrPoker.state();
    const t=w.things.list.find(t=>t.kind==="extinguisher");
    return {tick:w.tick,seed:w.seed,stage:w.game.view.stage,pending:w.game.pending,open:w.shop.cardOpen,
      cat:w.shop.card?.category,selected:w.shop.card?.selected,purchases:w.shop.bought.map(b=>b.uid),
      head:w.hands.head.p,holds:w.hands.right.holds,blend:w.hands.right.gripBlend,
      tank:t&&{id:t.id,p:t.p,sleep:t.asleep,where:t.where,owner:t.heldBy}};
  });
  const mark=async name=>{const x=await read();say(name,x);return x;};
  const advance=async count=>{
    const t=(await read()).tick+count;
    await page.waitForFunction(t=>window.vrPoker.state().tick>=t,t);
  };
  const move=async target=>{
    const point=await page.evaluate(async target=>{
      const v=window.vrPoker,w=v.state();
      let p=target;
      if(typeof target==="string"){
        if(target==="tank")p=w.things.list.find(o=>o.kind==="extinguisher").p;
        else{
          const touch=await import("/src/shop/touch.ts"),card=await import("/src/shop/card.ts");
          const r=card.getHouseCardLayout(touch.cardStateOfWorld(w)).regions.find(r=>r.press===target);
          if(!r)throw Error("region not present: "+target);
          const [a,b,c,d]=r.uv;
          p=touch.cardPointOfUv(touch.cardPoseOfWorld(w),(a+c)/2,(b+d)/2);
        }
      }
      const [x,y]=v.mouseAt(p),box=document.querySelector("#view").getBoundingClientRect();
      return {tick:w.tick,target,p,x,y,cx:box.left+box.width*(1+x)/2,cy:box.top+box.height*(1-y)/2};
    },target);
    say("point",point);
    assert(Math.max(Math.abs(point.x),Math.abs(point.y))<1);
    await page.mouse.move(point.cx,point.cy);
  };
  const tap=async target=>{
    await move(target);await advance(18);
    await page.mouse.down();await advance(3);await page.mouse.up();await advance(120);
    return mark(target);
  };
  await mark("seated");
  await page.waitForFunction(()=>{const p=window.vrPoker.state().game.pending;return p?.actor==="You"&&p.what==="ante";},null,{timeout:420000});
  await advance(120);
  assert.equal((await mark("ante")).seed,16423);
  const category="shop.category:Bad ideas";
  assert.equal((await tap(category)).open,true);
  assert.equal((await tap(category)).cat,"Bad ideas");
  assert.equal((await tap("shop.tile:extinguisher")).selected,"extinguisher");
  await tap("shop.buy");
  await page.waitForFunction(()=>window.vrPoker.state().things.list.some(t=>t.kind==="extinguisher"&&t.asleep&&t.where==="table"),null,{timeout:300000});
  await advance(60);
  const delivered=await mark("delivered"),id=delivered.tank.id;
  assert.deepEqual(delivered.purchases,[id]);
  // Non-pausing logpoints read transformed Vite locals only. No wrappers or injected events.
  await spot("hands/system","m.lag = tidy(dist(kept.p, m.real.p))",
    '({at:"contact",tick,side,toward,kept:kept.p,by:kept.by?.name??null,behind,real:m.real.p})');
  await spot("hands/sources/mouse","const wrist = { p: h.p, q: h.q }",
    '({at:"source",tick:s.tick,side,mode:h.mode,line:h.line.length,lean:s.lean,raw:h.p,hold:h.holds})');
  await spot("core/engine","world.tick = tick + 1",
    '({at:"world",tick,head:world.hands.head.p,hands:["left","right"].map(side=>{const h=world.hands[side],m=world.hands.more[side];return {side,raw:inputs.hands[side].wrist.p,wrist:h.wrist.p,q:h.wrist.q,shown:m.shown?.p,hold:h.holds,grip:h.gripBlend,real:m.real.p,lag:m.lag,inHand:m.thingInHand,thing:m.thing}})})');
  await advance(10);
  await move("tank");await advance(25);await mark("leanDown");
  await page.keyboard.down("e");await advance(66);
  await move("tank");await advance(26);await mark("buttonDown");
  await page.mouse.down();
  await advance(130);
  const held=await mark("held");
  assert.equal(held.holds,id);assert.equal(held.blend,1);
  await move([0,0.74,0.18]);await advance(85);
  const lean=await mark("leanUp");
  assert.equal(lean.tank.owner,"right");assert.equal(lean.blend,1);
  await page.keyboard.up("e");await advance(120);
  const home=await mark("homeHeld");
  assert.equal(home.tank.owner,"right");assert.deepEqual(home.purchases,[id]);
  assert.deepEqual(home.head,[0,1.2,0.9]);
  say("end","button still down; no T or Tab");
} catch(e) {
  say("stop",String(e.stack).slice(0,800));process.exitCode=1;
} finally {
  if(opened)await opened.close();
  await server.close();
}

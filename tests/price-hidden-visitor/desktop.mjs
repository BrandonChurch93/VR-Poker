// Run from the clean game worktree after build:play; argument: new output folder outside it.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const { argsFor, browserVersion } = await import(resolve("tools/lib/browser.mjs"));
const { serveDirs } = await import(resolve("tools/lib/frozen.mjs"));
const { config, dirty } = await import(resolve("tools/lib/paths.mjs"));
const out = resolve(process.argv[2]), base = resolve("out/work/play");
const check = () => {
  assert(!dirty());
  const blocks = execFileSync("df", ["-Pk", "."], { encoding: "utf8" }).trim().split("\n").at(-1).split(/\s+/);
  assert(Number(blocks[3]) > 5*1024*1024);
};
check(); mkdirSync(out);
const stamp = JSON.parse(readFileSync(base + "/dist.stamp.json"));
assert(!stamp.changes && stamp.commit === execFileSync("git", ["rev-parse","HEAD"], {encoding:"utf8"}).trim());
const server = await serveDirs([base + "/site"]);
const {chromium}=createRequire(resolve("package.json"))("playwright-core");
// Attach to Chrome's real default context, not an emulated context.
const child=spawn(browserVersion().path,[
  ...argsFor({frameLimit:true}).filter(a=>!a.includes("background")),
  "--no-sandbox","--no-first-run","--no-default-browser-check","--disable-dev-shm-usage",
  "--user-data-dir="+out+"-profile","--remote-debugging-port=0","--window-size=1180,840","about:blank"
],{stdio:["ignore","ignore","pipe"]});
const endpoint=await new Promise((ok,fail)=>{
  child.on("exit",()=>fail(Error("Chrome exited")));
  child.stderr.on("data",data=>{
    const hit=/DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/\S+)/.exec(String(data));
    if(hit)ok(hit[1]);
  });
});
const app=await chromium.connectOverCDP(endpoint,{noDefaults:true});
const context=app.contexts()[0];
const browser={context,page:context.pages()[0],consoleLines:[],close:async()=>{
  await app.close(); if(child.exitCode===null)child.kill("SIGTERM");
}};
await browser.page.setViewportSize({width:960,height:540});
const page = browser.page, away = await browser.context.newPage();
const r = { stamp, chrome:browserVersion().version, mode:"Headed Chrome on Xvfb; connectOverCDP noDefaults, real default context. Diagnostic step/state and mouseAt. No move or press API.",
  marks:[], events:[], input:[], dom:[], changes:[], errors:[], faults:[] };
const save = () => writeFileSync(out + "/receipt.json", JSON.stringify(r,null,2));
let s, phase="lobby";
r.frames=[]; r.console=browser.consoleLines;
const {fingerOnCard,cardPoseOfWorld,cardStateOfWorld}=await import(resolve("src/shop/touch.ts")).then(m=>m.default??m);
r.ledger=[];
const step = async (count, until = "") => {
  const a = await page.evaluate(({count,until,phase}) => {
    const v = window.vrPoker, events = [], changes = [], faults = [], frames=[], ledger=[];
    let w = v.state();
    const summary = () => {
      const q = w.shop, view = w.game.view;
      return { left:w.hands.left.holds, right:w.hands.right.holds, open:q.cardOpen, view:q.card?.view,
        selected:q.card?.selected, cash:view?.seats.You.dollars, pot:view?.potDollars,
        orders:q.orders.length, bought:q.bought.length, spends:q.spends.length, reserved:q.held.length, serve:!!q.serve };
    };
    let prev = JSON.stringify(summary());
    for(let j=0;j<count;j++) {
      if(until==="delivery" && w.shop.bought.length) break;
      if (until && w.game.pending?.actor==="You" && w.game.pending.what===until) break;
      w = v.step(1);
      const entry = summary(), now = JSON.stringify(entry);
      if (now !== prev) changes.push([w.tick,entry]);
      prev = now;
      const q=w.shop;
      if (entry.orders || entry.bought || entry.spends || entry.reserved || entry.serve) {
        const row=structuredClone({orders:q.orders,held:q.held,spends:q.spends,serve:q.serve,bought:q.bought});
        if(!ledger.length || JSON.stringify(row)!==JSON.stringify(ledger.at(-1)[2]))ledger.push([w.tick,phase,row]);
        if(phase!=="buy" && phase!=="play")faults.push([w.tick,phase,"early order"]);
      }
      for (const e of w.game.happenings) if (["money_spent","ante_paid","move_refused","move","hand_started","cards_swapped","showdown_started","hand_shown","pot_pushed","hand_ended","thing_done"].includes(e.kind)) events.push([w.tick,structuredClone(e)]);
      if (["press","away","return","buy"].includes(phase) && frames.length<200) {
        const {wrist,curl,pinch,holds}=w.hands.left, house=w.things.list.find(o=>o.id==="house_card");
        frames.push(structuredClone({tick:w.tick,phase,hands:{left:{wrist,curl,pinch,holds},right:{holds:w.hands.right.holds}},
          things:{list:[{kind:house.kind,id:house.id,p:house.p,q:house.q,where:house.where,heldBy:house.heldBy}]},
          shop:{cardOpen:q.cardOpen,card:q.card},cash:entry.cash,pot:entry.pot}));
      }
      for (const m of w.hands.moves) events.push([w.tick,structuredClone(m)]);
    }
    const c=w.things.list.find(t=>t.id==="house_card"), view=w.game.view;
    const stack=w.things.list.filter(x=>x.kind==="stack"&&x.owner==="You"&&x.where==="table"&&x.data.spot==="pile").sort((a,b)=>b.p[1]-a.p[1]||b.p[0]-a.p[0])[0]?.id;
    const cards=w.things.list.filter(x=>x.kind==="card"&&x.data.seat==="You"&&!["deck","discards"].includes(x.data.spot)).sort((a,b)=>a.data.slot-b.data.slot).map(x=>[x.id,x.data.rank,x.data.slot]);
    const goods=w.things.list.filter(t=>t.id.startsWith("bought.")).map(t=>[t.id,t.kind,t.where,t.p]);
    return { ledger,frames,events, changes, faults, s:{goods,stack,cards,hand:view?.handNumber,stage:view?.stage,call:view?.toCallStacks,dealt:view?.seats.You.cards.length,tick:w.tick,seed:w.seed,pending:w.game.pending, ...summary(), card:{p:c.p,q:c.q,holder:c.heldBy,where:c.where,asleep:c.asleep},
      focus:document.hasFocus(),hidden:document.hidden} };
  },{count,until,phase});
  r.ledger.push(...a.ledger);
  for(const frame of a.frames)r.frames.push({frame,finger:fingerOnCard(frame,"left",cardPoseOfWorld(frame),cardStateOfWorld(frame))});
  s = a.s; r.events.push(...a.events); r.changes.push(...a.changes); r.faults.push(...a.faults);
};
const move = async (target, ticks=30) => {
  const point = await page.evaluate(t=>{
    const v=window.vrPoker, w=v.state(), b=document.querySelector("#view").getBoundingClientRect();
    let p = typeof t==="string" ? w.things.list.find(o=>o.id===t).p : t;
    if (p.length===2) {
      // Actual held pose and centres of the two printed regions (night.test.ts).
      const card=w.things.list.find(o=>o.id==="house_card"), [x,y,z,a]=card.q;
      const [i,j,k]=[(p[0]-.5)*.19,.0008,(.5-p[1])*.125];
      const u=2*(y*k-z*j),v2=2*(z*i-x*k),w2=2*(x*j-y*i);
      p=[i+a*u+y*w2-z*v2,j+a*v2+z*u-x*w2,k+a*w2+x*v2-y*u].map((d,n)=>d+card.p[n]);
    }
    const xy=v.mouseAt(p);

    if(!xy || xy.some(v=>Math.abs(v)>=1)) throw Error("Offscreen "+JSON.stringify([p,xy]));
    return [b.left+b.width*(1+xy[0])/2,b.top+b.height*(1-xy[1])/2];
  },target);
  r.input.push([s.tick,"move",target,point]); await page.mouse.move(...point); await step(ticks); return point;
};
const act = async (a,ticks) => {
  r.input.push([s.tick,a]);
  if (a==="down" || a==="up") await page.mouse[a](); else await page.keyboard.press(a);
  await step(ticks);
};
const mark = async (label,shot=false) => {
  r.marks.push({label,...s}); console.log(label,JSON.stringify(s)); save();
  if(shot) {
    check();
    await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(1))))));
    await page.screenshot({path:out+"/"+label+".jpg",type:"jpeg",quality:88,timeout:90000});
  }
};
try {
  let game, other;
  page.on("console",m=>r.console.push(m.type()+": "+m.text()));
  for(const [name,p] of [["game",page],["away",away]]) {
    const cdp=await browser.context.newCDPSession(p);

    if(p===page) game=cdp; else other=cdp;
    p.on("console",m=>{if(m.text().startsWith("OBS "))r.dom.push([name,...JSON.parse(m.text().slice(4))]);});
    p.on("pageerror",e=>r.errors.push(e.message));
    p.setDefaultTimeout(180000);
  }
  await page.bringToFront();
  await page.goto(server.address+"?seed=2");
  await page.waitForFunction(()=>window.vrPoker?.ready); await page.evaluate(()=>window.vrPoker.ready);


  r.windows=[];
  for(const c of [game,other]) {
    const {targetInfo}=await c.send("Target.getTargetInfo");
    const {windowId}=await c.send("Browser.getWindowForTarget",{targetId:targetInfo.targetId});
    r.windows.push({windowId,targetId:targetInfo.targetId});
  }
  console.log("windows",r.windows);
  await page.click("#sit"); await page.waitForFunction(()=>window.vrPoker.seated());
  await page.evaluate(()=>{window.vrPoker.step(0)});
  for(const p of [page,away]) await p.evaluate(()=>{
    for(const type of ["blur","focus","visibilitychange","pointerdown","pointerup","lostpointercapture","wheel","keydown","keyup","pointercancel"])
      window.addEventListener(type,e=>{
        if ((type==="blur"||type==="focus") && e.target!==window) return;
        console.log("OBS "+JSON.stringify([type,e.isTrusted,document.hasFocus(),document.hidden,window.vrPoker?.state().tick,e.buttons,e.code,e.deltaY,e.shiftKey,e.clientX,e.clientY,document.visibilityState]));
      },true);
  });

  await step(4800,"ante"); await mark("ready"); assert.equal(s.seed,2);

  assert.equal(s.pending.what,"ante"); phase="select";
  await move("house_card"); await act("down",90); await act("f",60); await act("Tab",12); await act("up",30);
  await mark("right-grid"); assert.equal(s.right,"house_card");
  await move([.196,.67275]); await act("down",8); await act("up",80); await mark("lighter");
  assert.equal(s.selected,"lighter");
  const buy=[.7,.5025];
  const [x,y]=await move(buy); phase="press";
  r.input.push([s.tick,"left button down Buy",x,y]);
  await game.send("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",buttons:1,clickCount:1});
  await step(22); await mark("01-press",true);
  phase="away"; await away.bringToFront(); await step(1); await mark("hidden");
  r.away=await away.evaluate(()=>[document.hasFocus(),document.hidden,document.visibilityState]);
  await away.mouse.up(); r.input.push([s.tick,"release on other tab"]); await step(60);
  phase="return"; await page.bringToFront(); await step(150); await mark("02-return",true);
  const hidden=r.dom.findIndex(([p,t,trusted,,h])=>p==="game" && t==="visibilitychange" && trusted && h);
  const released=r.dom.findIndex(([p,t,trusted,f,h])=>p==="away" && t==="pointerup" && trusted && f && !h);
  const visible=r.dom.findIndex(([p,t,trusted,,h])=>p==="game" && t==="visibilitychange" && trusted && !h);
  r.native=r.windows[0].windowId===r.windows[1].windowId && r.windows[0].targetId!==r.windows[1].targetId &&
    r.marks.find(m=>m.label==="hidden").hidden && hidden>=0 && released>hidden && visible>released && s.focus && !s.hidden;
  r.intent=s.cash===200 && !r.ledger.length && s.selected==="lighter" && s.right==="house_card";
  phase="buy";
  if(r.intent) {
    await move(buy); await act("down",8); await act("up",80);
  }
  phase="play"; await step(5400,"delivery"); await step(100); await mark("03-counter",true);
  if(s.right==="house_card") {
    if(s.view==="detail"){await move([.7,.3475]);await act("down",8);await act("up",100);}
    const home=[.005,config().seat.tableHeightM,.286];
    await act("Tab",20); await move(home); await act("down",30); await act("f",60); await move(home,65); await act("up",180);
  }
  await mark("before-ante");
  if(!s.left && !s.right && s.pending?.what==="ante") {
    await move(s.stack,32); await act("down",110); await move([0,config().seat.tableHeightM,.1],135);
    await act("up",1); await step(4000,"turn"); await step(95);
  }
  await mark("04-table",true);
  assert(r.native); assert(r.intent); assert(!r.faults.length);
  const orders=r.ledger.flatMap(([, ,q])=>[...q.orders,...q.held,...q.bought,...(q.serve?[q.serve]:[])]);
  assert.equal(new Set(orders.map(o=>o.uid)).size,1); assert(orders.every(o=>o.item==="lighter"));
  assert.equal(s.bought,1); assert(!s.orders && !s.reserved && !s.serve);
  assert(s.goods.length===1 && s.goods[0][0]===orders[0].uid && s.goods[0][1]==="lighter");
  const spent=r.events.filter(([,e])=>e.kind==="money_spent");
  assert.equal(spent.length,1); assert(spent[0][1].what==="lighter" && spent[0][1].dollars===10);
  assert.equal(r.events.filter(([,e])=>e.kind==="ante_paid" && e.seat==="You" && e.dollars===10).length,1);
  assert(s.pending?.actor==="You" && s.pending.what==="turn" && s.dealt===5 && s.cash===180 && s.pot===40);
  assert(!r.events.some(([,e])=>e.kind==="move_refused")); assert(!r.errors.length);
  r.complete=true;
} catch(e) { r.errors.push(String(e)); throw e; }
finally { r.cleanAtEnd=!dirty(); save(); await browser.close(); await server.close(); }

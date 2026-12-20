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
const rankID="ranking_card";
const step = async (count, until = "") => {
  const a = await page.evaluate(({count,until,phase}) => {
    const v = window.vrPoker, events = [], changes = [], faults = [], frames=[];
    let w = v.state();
    const summary = () => {
      const q = w.shop, view = w.game.view;
      return { left:w.hands.left.holds, right:w.hands.right.holds, open:q.cardOpen, view:q.card?.view,
        selected:q.card?.selected, cash:view?.seats.You.dollars, pot:view?.potDollars,
        orders:q.orders.length, bought:q.bought.length, spends:q.spends.length, reserved:q.held.length, serve:!!q.serve };
    };
    let prev = JSON.stringify(summary());
    for(let j=0;j<count;j++) {
      if (until && w.game.pending?.actor==="You" && w.game.pending.what===until) break;
      w = v.step(1);
      const entry = summary(), now = JSON.stringify(entry);
      if (now !== prev) changes.push([w.tick,entry]);
      prev = now;
      if (entry.open || entry.orders || entry.bought || entry.spends || entry.reserved || entry.serve) faults.push([w.tick,"order"]);
      for (const e of w.game.happenings) if (["money_spent","ante_paid","move_refused","move","hand_started","cards_swapped","showdown_started","hand_shown","pot_pushed","hand_ended","thing_done"].includes(e.kind)) events.push([w.tick,structuredClone(e)]);
      if (phase!=="lobby" && phase!=="poker") {
        const rank=w.things.list.find(o=>o.id==="ranking_card"), h=w.hands;
        frames.push(structuredClone([w.tick,phase,h.left.holds,h.right.holds,rank.heldBy,rank.where,rank.asleep,
          h.left.wrist.p,h.left.wrist.q,h.head.p,h.head.q,rank.p,rank.q,entry.open,entry.cash,entry.pot,w.game.pending?.what]));
      }
      for (const m of w.hands.moves) events.push([w.tick,structuredClone(m)]);
    }
    const c=w.things.list.find(t=>t.id==="ranking_card"), view=w.game.view;
    const stack=w.things.list.filter(x=>x.kind==="stack"&&x.owner==="You"&&x.where==="table"&&x.data.spot==="pile").sort((a,b)=>b.p[1]-a.p[1]||b.p[0]-a.p[0])[0]?.id;
    const cards=w.things.list.filter(x=>x.kind==="card"&&x.data.seat==="You"&&!["deck","discards"].includes(x.data.spot)).sort((a,b)=>a.data.slot-b.data.slot).map(x=>[x.id,x.data.rank,x.data.slot]);
    return { frames,events, changes, faults, s:{stack,cards,hand:view?.handNumber,stage:view?.stage,call:view?.toCallStacks,dealt:view?.seats.You.cards.length,tick:w.tick,seed:w.seed,pending:w.game.pending, ...summary(), card:{p:c.p,q:c.q,holder:c.heldBy,where:c.where,asleep:c.asleep},
      focus:document.hasFocus(),hidden:document.hidden} };
  },{count,until,phase});
  r.frames.push(...a.frames);
  s = a.s; r.events.push(...a.events); r.changes.push(...a.changes); r.faults.push(...a.faults);
};
const move = async (target, ticks=30) => {
  const point = await page.evaluate(t=>{
    const v=window.vrPoker, w=v.state(), b=document.querySelector("#view").getBoundingClientRect();
    let p = typeof t==="string" ? w.things.list.find(o=>o.id===t).p : t;
    const xy=p.length===2?p:v.mouseAt(p);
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
    await page.screenshot({path:out+"/"+label+".jpg",type:"jpeg",quality:95,timeout:90000});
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
  assert.equal(s.pending.what,"ante"); const start=s.card;
  phase="take";
  const [x,y]=await move(rankID,40); await act("Tab",8);
  r.input.push([s.tick,"left button on rankings",x,y]);
  // Keep the game page's Playwright mouse button bookkeeping clear: release belongs to the other tab.
  await game.send("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",buttons:1,clickCount:1});
  await step(60); assert.equal(s.left,rankID); await act("f",92);
  await mark("01-read",true);
  phase="away"; await away.bringToFront(); await step(1); await mark("blur");
  r.away=await away.evaluate(()=>[document.hasFocus(),document.hidden,document.visibilityState]);
  assert(!s.focus && r.away[0] && !r.away[1]);
  await away.mouse.up(); r.input.push([s.tick,"release on other tab"]); await step(60);
  phase="return"; await page.bringToFront(); await step(90); await mark("02-return",true);
  assert(s.focus && !s.hidden && s.left===rankID && s.card.holder==="left");
  assert(r.windows[0].windowId===r.windows[1].windowId && r.windows[0].targetId!==r.windows[1].targetId);
  const hidden=r.dom.findIndex(([p,t,trusted,,h])=>p==="game" && t==="visibilitychange" && trusted && h);
  const released=r.dom.findIndex(([p,t,trusted,f,h])=>p==="away" && t==="pointerup" && trusted && f && !h);
  const visible=r.dom.findIndex(([p,t,trusted,,h])=>p==="game" && t==="visibilitychange" && trusted && !h);
  assert(r.marks.find(m=>m.label==="blur").hidden && hidden>=0 && released>hidden && visible>released,"no trusted hidden → away release → visible");
  await act("f",32); await mark("still-latched");
  const fixed=r.frames.filter(f=>["away","return"].includes(f[1]));
  const drift=i=>Math.max(...fixed.map(f=>Math.hypot(...f[i].map((v,j)=>v-fixed[0][i][j]))));
  r.drift={wrist:drift(7),eyes:drift(9),rank:drift(11)};
  assert(fixed.every(f=>f[2]===rankID && !f[3] && f[4]==="left" && !f[13] && f[14]===200 && f[15]===30 && f[16]==="ante"));
  phase="resume"; await act("down",90); await mark("resumed"); assert.equal(s.left,rankID);
  await page.keyboard.down("Shift"); await page.mouse.wheel(0,100);
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(1)))));
  await page.keyboard.up("Shift"); await step(60);
  await move([start.p[0]+.08,start.p[1],start.p[2]+.05],60);
  phase="put"; await act("up",180); await mark("03-home",true);
  assert(!s.left && !s.right && !s.open && s.card.asleep && s.card.where==="table");
  assert.deepEqual(s.card.p,start.p); assert.deepEqual(s.card.q,start.q);
  assert(r.frames.every(f=>!f[13] && f[14]===200 && f[15]===30 && f[16]==="ante"));
  assert.deepEqual(r.events.filter(([,e])=>e.do).map(([,e])=>e.name),["ranking_card.pickup"]);
  for(const [name,type] of [["game","blur"],["away","pointerup"],["game","focus"]])
    assert(r.dom.some(([p,t,trusted])=>p===name && t===type && trusted));
  phase="poker";
  const felt=config().seat.tableHeightM;
  const wait=async what=>{await step(7500,what);assert(s.pending?.actor==="You" && s.pending?.what===what);await step(95)};
  const take=async id=>{await move(id,32);await act("down",110)};
  const ante=async()=>{
    assert.equal(s.pending.what,"ante"); await take(s.stack); assert([s.left,s.right].some(x=>x?.startsWith("stack.")));
    await move([0,felt,.1],135); await act("up",1); await wait("turn"); assert.equal(s.dealt,5);
  };

  await ante(); await mark("04-deal",true);
  assert.equal(s.cash,190); assert.equal(s.pot,40);
  assert.equal(r.events.filter(([,e])=>e.kind==="ante_paid" && e.seat==="You" && e.dollars===10).length,1);
  assert(!r.events.some(([,e])=>e.kind==="money_spent" || e.kind==="move_refused"));
  assert(!r.errors.length && !r.faults.length);
  r.complete=true;
} catch(e) { r.errors.push(String(e)); throw e; }
finally { r.cleanAtEnd=!dirty(); save(); await browser.close(); await server.close(); }

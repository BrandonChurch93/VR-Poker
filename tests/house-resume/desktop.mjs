// Run from the clean game worktree after build:play; argument: new output folder outside it.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const { launch, browserVersion } = await import(resolve("tools/lib/browser.mjs"));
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
const browser = await launch({width:960,height:540,frameLimit:true});
const page = browser.page, away = await browser.context.newPage();
const r = { stamp, chrome:browserVersion().version, mode:"Headless Chrome; tab activation, focus emulation disabled. Diagnostic step/state and mouseAt. No move or press API.",
  marks:[], events:[], input:[], dom:[], changes:[], errors:[], faults:[] };
const save = () => writeFileSync(out + "/receipt.json", JSON.stringify(r,null,2));
let s;
const step = async (count, until = "") => {
  const a = await page.evaluate(({count,until}) => {
    const v = window.vrPoker, events = [], changes = [], faults = [];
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
      if (entry.orders || entry.bought || entry.spends || entry.reserved || entry.serve) faults.push([w.tick,"order"]);
      for (const e of w.game.happenings) if (["money_spent","ante_paid","move_refused"].includes(e.kind)) events.push([w.tick,structuredClone(e)]);
      for (const m of w.hands.moves) events.push([w.tick,structuredClone(m)]);
    }
    const c=w.things.list.find(t=>t.id==="house_card");
    return { events, changes, faults, s:{tick:w.tick,seed:w.seed,pending:w.game.pending, ...summary(), card:{p:c.p,q:c.q,holder:c.heldBy,where:c.where,asleep:c.asleep},
      focus:document.hasFocus(),hidden:document.hidden} };
  },{count,until});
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
    await page.screenshot({path:out+"/"+label+".jpg",type:"jpeg",quality:95,timeout:90000});
  }
};
try {
  let game;
  for(const [name,p] of [["game",page],["away",away]]) {
    const cdp=await browser.context.newCDPSession(p);
    await cdp.send("Emulation.setFocusEmulationEnabled",{enabled:false});
    if(p===page) game=cdp;
    p.on("console",m=>{if(m.text().startsWith("OBS "))r.dom.push([name,...JSON.parse(m.text().slice(4))]);});
    p.on("pageerror",e=>r.errors.push(e.message));
    p.setDefaultTimeout(180000);
  }
  await page.bringToFront();
  await page.goto(server.address+"?seed=1987");
  await page.waitForFunction(()=>window.vrPoker?.ready); await page.evaluate(()=>window.vrPoker.ready);
  // Playwright enabled forced focus again on navigation. Turn it OFF
  // while this game is the foreground page, before any gameplay input.
  await game.send("Emulation.setFocusEmulationEnabled",{enabled:false});
  await page.click("#sit"); await page.waitForFunction(()=>window.vrPoker.seated());
  await page.evaluate(()=>{window.vrPoker.step(0)});
  for(const p of [page,away]) await p.evaluate(()=>{
    for(const type of ["blur","focus","visibilitychange","pointerdown","pointerup","lostpointercapture"])
      window.addEventListener(type,e=>{
        if ((type==="blur"||type==="focus") && e.target!==window) return;
        console.log("OBS "+JSON.stringify([type,e.isTrusted,document.hasFocus(),document.hidden,window.vrPoker?.state().tick,e.buttons]));
      },true);
  });
  await step(4800,"ante"); await step(120); await mark("ready"); assert.equal(s.seed,1987);
  await move("house_card"); await act("down",90); await act("f",60); await act("Tab",12); await act("up",30);
  await mark("reading"); assert.equal(s.right,"house_card");
  const [x,y]=await move([.196,.67275]);
  r.input.push([s.tick,"down on lighter tile"]);
  await game.send("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",buttons:1,clickCount:1});
  await step(60); await mark("01-detail",true); assert.equal(s.selected,"lighter");
  await away.bringToFront(); await step(1); await mark("away");
  assert(!s.focus && await away.evaluate(()=>document.hasFocus()));
  await away.mouse.up(); r.input.push([s.tick,"up on other tab"]);
  await step(90); await page.bringToFront(); await step(90); await mark("02-return",true);
  assert(s.focus && s.selected==="lighter" && s.right==="house_card");
  await move([.7,.3475]); await act("down",8); await act("up",100); await mark("03-back",true);
  assert.equal(s.view,"grid");
  const home=[.005,config().seat.tableHeightM,.286];
  await act("Tab",20); await move(home); await act("down",30); await act("f",60); await move(home,65); await act("up",180);
  await mark("04-release",true); assert(!s.open && !s.right && !s.left && s.card.asleep && s.cash===200);
  await move("stack.You.14"); await act("down",110); await move([0,home[1],.1],135); await act("up",1);
  await step(4000,"turn"); await mark("05-turn",true);
  assert(s.pending.actor==="You" && s.pending.what==="turn" && s.cash===190 && s.pot===40);
  assert.equal(r.events.filter(([,e])=>e.kind==="ante_paid" && e.seat==="You").length,1);
  assert(!r.events.some(([,e])=>e.kind==="money_spent" || e.kind==="move_refused"));
  assert(!r.faults.length);
  for (const [name,type] of [["game","blur"],["away","pointerup"],["game","focus"]])
    assert(r.dom.some(([p,t,trusted])=>p===name && t===type && trusted));
  r.complete=true;
} catch(e) { r.errors.push(String(e)); throw e; }
finally { r.cleanAtEnd=!dirty(); save(); await browser.close(); await server.close(); }

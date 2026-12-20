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
const page = browser.page;
const r = { stamp, chrome:browserVersion().version, mode:"Headless Chrome; trusted desktop inputs. Diagnostic step/state and mouseAt. No move or press API.",
  marks:[], events:[], input:[], dom:[], changes:[], errors:[], faults:[] };
const save = () => writeFileSync(out + "/receipt.json", JSON.stringify(r,null,2));
let s, sample=false, last=[480,324];
const {fingerOnCard,cardStateOfWorld,cardPoseOfWorld}=await import(resolve("src/shop/touch.ts")).then(m=>m.default??m);
r.samples=[]; r.console=browser.consoleLines;
const step = async (count, until = "") => {
  const a = await page.evaluate(({count,until,sample}) => {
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
      if(sample){
        const {wrist,curl,pinch,holds}=w.hands.left, house=w.things.list.find(o=>o.id==="house_card");
        frames.push(structuredClone({tick:w.tick,hands:{left:{wrist,curl,pinch,holds}},things:{list:[{kind:house.kind,p:house.p,q:house.q,where:house.where}]},shop:{cardOpen:w.shop.cardOpen,card:w.shop.card}}));
      }
      const entry = summary(), now = JSON.stringify(entry);
      if (now !== prev) changes.push([w.tick,entry]);
      prev = now;
      if (entry.orders || entry.bought || entry.spends || entry.reserved || entry.serve) faults.push([w.tick,"order"]);
      for (const e of w.game.happenings) if (["money_spent","ante_paid","move_refused"].includes(e.kind)) events.push([w.tick,structuredClone(e)]);
      for (const m of w.hands.moves) events.push([w.tick,structuredClone(m)]);
    }
    const c=w.things.list.find(t=>t.id==="house_card");
    const rank=w.things.list.find(t=>t.id==='ranking_card'); return { frames,events, changes, faults, s:{dealt:w.game.view?.seats.You.cards.length,rank:{p:rank.p,q:rank.q,where:rank.where,asleep:rank.asleep},tick:w.tick,seed:w.seed,pending:w.game.pending, ...summary(), card:{p:c.p,q:c.q,holder:c.heldBy,where:c.where,asleep:c.asleep},
      focus:document.hasFocus(),hidden:document.hidden} };
  },{count,until,sample});
  for(const frame of a.frames) r.samples.push({frame,finger:fingerOnCard(frame,"left",cardPoseOfWorld(frame),cardStateOfWorld(frame))});
  s = a.s; r.events.push(...a.events); r.changes.push(...a.changes); r.faults.push(...a.faults);
};
const move = async (target, ticks=30, steps=0) => {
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
  r.input.push([s.tick,"move",target,point]); if(steps) for(let i=1;i<=steps;i++){
    await page.mouse.move(...point.map((v,j)=>last[j]+(v-last[j])*i/steps)); await step(1);
  } else await page.mouse.move(...point);
  last=point; await step(ticks); return point;
};
const act = async (a,ticks) => {
  r.input.push([s.tick,a]);
  if (a==="down" || a==="up") await page.mouse[a](); else {await page.keyboard.down(a); await step(1); await page.keyboard.up(a);}
  await step(ticks);
};
const mark = async (label,shot=false) => {
  r.marks.push({label,...s}); console.log(label,JSON.stringify(s)); save();
  if(shot) {
    check();
    await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(1))))));
    const frame=await page.screenshot({type:"png",timeout:90000});
    execFileSync("convert",["png:-","-resize","800x450","-quality","94",out+"/"+label+".jpg"],{input:frame});
  }
};
try {

  page.on("pageerror",e=>r.errors.push(e.message)); page.setDefaultTimeout(180000);
  await page.goto(server.address+"?seed=1987");
  await page.waitForFunction(()=>window.vrPoker?.ready); await page.evaluate(()=>window.vrPoker.ready);
  await page.click("#sit"); await page.waitForFunction(()=>window.vrPoker.seated());
  await page.evaluate(()=>{
    window.vrPoker.step(0);
    for(const type of ["pointerdown","pointerup","keydown","keyup","wheel"]) window.addEventListener(type,e=>{
      console.log("OBS "+JSON.stringify([type,e.isTrusted,window.vrPoker.state().tick,e.code,e.deltaY,e.shiftKey]));
    },true);
  });
  page.on("console",m=>{if(m.text().startsWith("OBS "))r.dom.push(JSON.parse(m.text().slice(4)));});
  await step(4800,"ante"); await mark("ready"); assert.equal(s.seed,1987);
  const [x,y,z]=s.rank.p;
  await move("ranking_card",20,20); await act("Tab",7); await act("down",60); await mark("take");
  assert.equal(s.left,"ranking_card");
  await act("f",91); await mark("01-read",true);
  await page.keyboard.down("Shift"); await page.mouse.wheel(0,100);
  await page.waitForFunction(()=>true); await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(1)))));
  await page.keyboard.up("Shift"); await step(60); await mark("reverse");
  await move([x+.08,y,z+.05],12,40); sample=true; await step(8); await mark("before-up");
  await act("up",30); sample=false; await step(150); await mark("02-felt",true);
  assert(!s.open && !s.left && s.rank.where==="table" && !r.changes.some(([,e])=>e.open));
  await act("Tab",12);
  await move("house_card"); await act("down",90); await act("f",60); await act("Tab",12); await act("up",30);
  await mark("reading"); assert.equal(s.right,"house_card");

  await move([.196,.67275]); await act("down",8); await act("up",60);
  await mark("03-detail",true); assert.equal(s.selected,"lighter");
  await move([.7,.3475]); await act("down",8); await act("up",100); await mark("back");
  assert.equal(s.view,"grid");
  const home=[.005,config().seat.tableHeightM,.286];
  await act("Tab",20); await move(home); await act("down",30); await act("f",60); await move(home,65); await act("up",180);
  await mark("release"); assert(!s.open && !s.right && !s.left && s.card.asleep && s.cash===200);
  await move("stack.You.14"); await act("down",110); await move([0,home[1],.1],135); await act("up",1);
  await step(4000,"turn"); await mark("04-turn",true);
  assert(s.pending.actor==="You" && s.pending.what==="turn" && s.cash===190 && s.pot===40);
  assert.equal(r.events.filter(([,e])=>e.kind==="ante_paid" && e.seat==="You").length,1);
  assert(!r.events.some(([,e])=>e.kind==="money_spent" || e.kind==="move_refused"));
  assert(!r.faults.length);

  assert.equal(s.dealt,5); assert(r.dom.every(e=>e[1]) && r.dom.some(e=>e[0]==="wheel" && e[4]===100 && e[5]));
  assert(!r.errors.length);
  r.complete=true;
} catch(e) { r.errors.push(String(e)); throw e; }
finally { r.cleanAtEnd=!dirty(); save(); await browser.close(); await server.close(); }

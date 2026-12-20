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
const hand=process.argv[3]; assert(["left","right"].includes(hand));
check(); mkdirSync(out);
const stamp = JSON.parse(readFileSync(base + "/dist.stamp.json"));
assert(!stamp.changes && stamp.commit === execFileSync("git", ["rev-parse","HEAD"], {encoding:"utf8"}).trim());
const server = await serveDirs([base + "/site"]);
const browser = await launch({width:960,height:540,frameLimit:true});

const page=browser.page;
const r={hand,stamp,chrome:browserVersion().version,mode:"Headless Chrome; pointer, keys, diagnostic step/state/mouseAt only.",
  marks:[],input:[],events:[],dom:[],changes:[],errors:[],console:browser.consoleLines,poses:[],ticks:0,shopFaults:[]};
const save=()=>writeFileSync(out+"/receipt.json",JSON.stringify(r,null,2));
let s,phase="lobby";
const step=async(count,until="")=>{
  const a=await page.evaluate(({count,until,phase})=>{
    const v=window.vrPoker,events=[],changes=[],poses=[],shopFaults=[]; let ticks=0;
    let w=v.state();
    const list=kind=>w.things.list.filter(t=>t.kind===kind);
    const bottle=()=>list("beer_bottle")[0], opener=()=>list("bottle_opener")[0];
    const summary=()=>({left:w.hands.left.holds,right:w.hands.right.holds,made:w.things.made["beer.made"]??0,
      ids:list("beer_bottle").map(t=>t.id),sealed:bottle()?.data.sealed,where:bottle()?.where,asleep:bottle()?.asleep,
      open:w.shop.cardOpen,orders:w.shop.orders.length,bought:w.shop.bought.length,cash:w.game.view?.seats.You.dollars,pot:w.game.view?.potDollars});
    let prev=JSON.stringify(summary());
    for(let j=0;j<count;j++){
      if(until==="grip" && bottle() && w.hands.left.holds===bottle().id)break;
      if(until==="pop" && bottle()?.data.sealed===false)break;
      if(until && w.game.pending?.actor==="You" && w.game.pending.what===until)break;
      w=v.step(1); ticks++;
      if(w.shop.cardOpen || w.shop.orders.length || w.shop.bought.length || w.shop.serve || w.shop.spends.length ||
          w.hands.presses.some(p=>String(p).startsWith("shop."))) {
        shopFaults.push([w.tick,phase,structuredClone(summary()),structuredClone(w.hands.presses)]);
      }
      const q=summary(), now=JSON.stringify(q);
      if(now!==prev)changes.push([w.tick,phase,q]);prev=now;
      for(const e of w.things.happened)if(e.what==="activity")events.push([w.tick,"activity",structuredClone(e)]);
      for(const e of w.game.happenings)if(["money_spent","ante_paid","thing_done","move","move_refused","hand_started"].includes(e.kind))
        events.push([w.tick,"game",structuredClone(e)]);
      for(const e of w.hands.moves)events.push([w.tick,"hands",structuredClone(e)]);
      if(phase==="case" || phase==="opener" || phase==="retake"){
        const b=bottle(),o=opener();
        if(b)poses.push(structuredClone([w.tick,b.id,b.where,b.heldBy,b.data.sealed,b.p,b.q,o.heldBy,o.p,w.hands.left.gripBlend,w.hands.right.gripBlend,o.asleep,o.q]));
      }
    }
    const simple=t=>t?{id:t.id,p:t.p,q:t.q,where:t.where,held:t.heldBy,asleep:t.asleep,data:t.data}:null;
    return {changes,events,poses,shopFaults,ticks,s:{tick:w.tick,seed:w.seed,pending:w.game.pending,...summary(),
      crate:simple(list("beer_case")[0]),beer:simple(bottle()),tool:simple(opener()),caps:list("cap").map(simple),
      money:simple(w.things.list.find(t=>t.id==="stack.You.14")),dealt:w.game.view?.seats.You.cards.length,head:w.hands.head}};
  },{count,until,phase});
  s=a.s;r.ticks+=a.ticks;r.shopFaults.push(...a.shopFaults);r.events.push(...a.events);r.changes.push(...a.changes);r.poses.push(...a.poses);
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
    await page.screenshot({path:out+"/"+label+".jpg",type:"jpeg",quality:89,timeout:90000});
  }
};

const lean=async down=>{r.input.push([s.tick,"E",down]);await page.keyboard[down?"down":"up"]("e");await step(60)};
const tab=()=>act("Tab",12);
const screen=p=>page.evaluate(p=>window.vrPoker.mouseAt(p),p);
const on=p=>p&&p.every(x=>Math.abs(x)<.85);
const see=async p=>{
  for(let i=0;i<6;i++){
    const q=await screen(p);
    if(on(q))return;
    const dx=!q?-.75:q[0]>.85?.75:q[0]<-.85?-.75:0,dy=!q?0:q[1]<-.85?-.5:q[1]>.85?.5:0;
    const x=-dx/2-.1,y=dy<0?.95:dy>0?0:.9;
    r.input.push([s.tick,"look",p,q]); await move([x,y],25);await act("down",2);
    await move([x+dx,y+dy],45);await act("up",20);
  }
  assert((await screen(p))?.every(x=>Math.abs(x)<1),"place still offscreen");
};
const bring=async(p,hold=120,margin=true)=>{
  const q=await screen(p);
  if(!q || !q.every(x=>Math.abs(x)<(margin?.85:1))){
    await tab();await act("up",20);await see(p);await tab();await act("down",10);
  }
  await move(p,hold);
};
const aimLean=async p=>{await see(p);await move(p,34);await lean(true);await move(p,15)};
const felt=config().seat.tableHeightM,stack="stack.You.14";
try {
  page.on("pageerror",e=>r.errors.push(e.message)); page.setDefaultTimeout(180000);
  page.on("console",m=>{if(m.text().startsWith("OBS "))r.dom.push(JSON.parse(m.text().slice(4)));});
  await page.goto(server.address+"?seed=1987");
  await page.waitForFunction(()=>window.vrPoker?.ready); await page.evaluate(()=>window.vrPoker.ready);
  await page.click("#sit");await page.waitForFunction(()=>window.vrPoker.seated());
  await page.evaluate(()=>{
    window.vrPoker.step(0);
    for(const type of ["keydown","keyup","pointerdown","pointerup"])window.addEventListener(type,e=>
      console.log("OBS "+JSON.stringify([type,e.isTrusted,window.vrPoker.state().tick,e.code,e.clientX,e.clientY])),true);
  });
  await step(4800,"ante");await step(120);await mark("ready");
  assert.equal(s.seed,1987);assert.equal(s.made,0);assert(!s.beer);
  phase="case";await tab();
  const [x,y,z]=s.crate.p, dz=config().seat.tableDiameterM/2+.3-z, d=Math.hypot(x,dz);
  const top=[x-x*.07/d,y+.12,z+dz*.07/d];
  await aimLean(top);await mark("01-case",true);
  await act("down",1);await step(239,"grip");await step(40);await mark("taken");
  assert(s.beer && s.left===s.beer.id && s.beer.data.sealed && s.beer.data.from===s.crate.id && s.made===1);
  const id=s.beer.id;
  await lean(false);await bring([-.15,felt,.38]);await act("up",120);await mark("standing");
  assert(s.beer.where==="table" && s.beer.data.sealed);
  phase="opener";await aimLean(s.tool.p);await act("down",150);await mark("tool");
  assert.equal(s.left,s.tool.id);await lean(false);await bring(s.beer.p,1,false);await step(219,"pop");await step(8);
  await mark("02-open",true);assert.equal(s.beer.data.sealed,false);assert.equal(s.left,s.tool.id);
  await step(22);await bring([-.025,felt,.405]);await act("up",120);await mark("laid");
  const tool=s.tool.id;
  const resting=()=>assert(s.tool.id===tool && s.tool.asleep && s.tool.where==="table" && !s.tool.held &&
    !s.left && !s.right && s.beer.asleep && !s.beer.data.sealed && s.cash===200 && s.pot===30);
  resting(); phase="retake";
  if(hand==="right") await tab();
  await aimLean(s.tool.p); await act("down",150); await mark("03-retake",true);
  assert(s[hand]===tool && s.tool.held===hand);
  await lean(false); await bring([-.025,felt,.405]); await act("up",120); await mark("returned");
  resting();
  if(hand==="right") await tab();
  phase="ante";await see(s.money.p);await move(stack,46);await act("down",90);assert.equal(s.left,stack);
  await bring([.115,felt,.19],90,false);await act("up",180);await mark("unpaid");
  assert(s.cash===200 && s.pot===30 && !s.left && !s.right);
  await tab();await move(stack,46);await act("down",150);await mark("right-ante");assert.equal(s.right,stack);
  await move([-.04,felt,.09],65);await act("up",1);await step(4000,"turn");await step(95);
  await mark("deal");
  const rows=type=>r.events.filter(([,k])=>k===type).map(([, ,e])=>e);
  assert.deepEqual(rows("activity").filter(e=>e.cue?.startsWith("beer.")).map(e=>[e.cue,e.id]),[["beer.take",id],["beer.pop",id]]);
  assert.deepEqual(rows("game").filter(e=>e.name?.startsWith("beer.")).map(e=>e.name),["beer.take","beer.pop"]);
  assert.deepEqual(rows("hands").map(e=>e.name??e.do),["beer.take","beer.pop","push_stacks"]);
  assert.deepEqual(rows("game").filter(e=>e.kind==="ante_paid"&&e.seat==="You").map(e=>e.dollars),[10]);
  assert(!rows("game").some(e=>e.kind==="money_spent"||e.kind==="move_refused"));
  assert(r.changes.every(([, ,q])=>q.made<=1 && q.ids.every(i=>i===id) && q.ids.length<=1 && !q.orders && !q.bought && !q.open));
  assert(s.made===1 && s.beer.id===id && !s.beer.data.sealed && s.beer.data.from===s.crate.id);
  assert(s.cash===190 && s.pot===40 && s.dealt===5 && s.pending.actor==="You" && s.pending.what==="turn");
  phase="decision"; await act("Space",90); await mark("04-check",true);
  assert.deepEqual(rows("game").filter(e=>e.kind==="move" && e.seat==="You").map(e=>e.move),["check"]);
  assert.deepEqual(rows("hands").map(e=>e.name??e.do),["beer.take","beer.pop","push_stacks","knock"]);
  assert(!rows("game").some(e=>e.kind==="money_spent"||e.kind==="move_refused"));
  assert(s.tool.id===tool && s.beer.id===id && !s.beer.data.sealed && s.made===1);
  assert.deepEqual(r.shopFaults,[]);
  assert(!r.errors.length && r.dom.length && r.dom.every(e=>e[1]));r.complete=true;
} catch(e) {
  r.errors.push(String(e));
  if(s && r.marks.filter(m=>/^0/.test(m.label)).length<4)await mark("failure",true);
  throw e;
} finally {r.cleanAtEnd=!dirty();save();await browser.close();await server.close();}

// B14891. B14882 case/retake controls and B14874 command-mode poker.
import { createInterface } from "node:readline";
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
const hand="right";
check(); mkdirSync(out);
const stamp = JSON.parse(readFileSync(base + "/dist.stamp.json"));
assert(!stamp.changes && stamp.commit === execFileSync("git", ["rev-parse","HEAD"], {encoding:"utf8"}).trim());
assert.equal(stamp.commit,"adaafe086ec83c30106bc2bd70d88ce3fe885ba3");
const tree=execFileSync("git",["rev-parse","HEAD^{tree}"],{encoding:"utf8"}).trim();
assert.equal(tree,"6a75e9804c07ddf516a4c5d865201de2bf95c5f3");
const server = await serveDirs([base + "/site"]);
const browser = await launch({width:1280,height:720,frameLimit:true});

const page=browser.page;
const r={tree,hand,stamp,chrome:browserVersion().version,mode:"Headless Chrome; pointer, keys, diagnostic step/state/mouseAt only.",
  marks:[],input:[],events:[],dom:[],changes:[],errors:[],console:browser.consoleLines,poses:[],ticks:0,shopFaults:[]};
const save=()=>writeFileSync(out+"/receipt.json",JSON.stringify(r));
r.commands=[];r.rows=[];r.misses=[];r.heads=[];
page.on("response",q=>{if(q.url().includes("-head."))r.heads.push(q.url());if(q.status()>=400)r.errors.push([q.status(),q.url()])});
let s,phase="lobby";
const step=async(count,until="")=>{
  const a=await page.evaluate(({count,until,phase})=>{
    const v=window.vrPoker,events=[],changes=[],poses=[],shopFaults=[],rows=[]; let ticks=0;
    let w=v.state();
    const prevStep=w.game.stepNumber;
    const list=kind=>w.things.list.filter(t=>t.kind===kind);
    const bottle=()=>list("beer_bottle")[0], opener=()=>list("bottle_opener")[0];
    const summary=()=>({seed:w.seed,hand:w.game.view?.handNumber,step:w.game.stepNumber,total:w.game.view?.totalDollars,call:w.game.view?.toCallStacks,autoplay:w.hands.autoplay,left:w.hands.left.holds,right:w.hands.right.holds,made:w.things.made["beer.made"]??0,
      ids:list("beer_bottle").map(t=>t.id),sealed:bottle()?.data.sealed,where:bottle()?.where,asleep:bottle()?.asleep,
      open:w.shop.cardOpen,orders:w.shop.orders.length,bought:w.shop.bought.length,cash:w.game.view?.seats.You.dollars,pot:w.game.view?.potDollars});
    let prev=JSON.stringify(summary());
    for(let j=0;j<count;j++){
      if(until==="grip" && bottle() && w.hands.left.holds===bottle().id)break;
      if(until==="pop" && bottle()?.data.sealed===false)break;
      if(until==="prompt" && w.game.pending?.actor==="You" && w.game.stepNumber!==prevStep)break;
      if(until && w.game.pending?.actor==="You" && w.game.pending.what===until)break;
      w=v.step(1); ticks++;
      if(w.shop.cardOpen || w.shop.orders.length || w.shop.bought.length || w.shop.serve || w.shop.spends.length ||
          w.hands.presses.some(p=>String(p).startsWith("shop."))) {
        shopFaults.push([w.tick,phase,structuredClone(summary()),structuredClone(w.hands.presses)]);
      }
      const q=summary(), now=JSON.stringify(q);
      if(now!==prev)changes.push([w.tick,phase,q]);prev=now;
      for(const e of w.things.happened)if(e.what==="activity")events.push([w.tick,"activity",structuredClone(e)]);
      for(const e of w.game.happenings)if(["money_spent","ante_paid","thing_done","move","move_refused","hand_started","cards_swapped","hand_shown","pot_ended","hand_ended"].includes(e.kind))
        events.push([w.tick,"game",structuredClone(e)]);
      for(const e of w.hands.moves)events.push([w.tick,"hands",structuredClone(e)]);
      if(phase!=="lobby"){
        const b=bottle(),o=opener();
        const h=w.hands,[x,y,z]=h.head.p;
        const arm=(k,d)=>{const [a,b,c]=h[k].wrist.p;return Math.hypot(a-x-d,b-y+.16,c-z)};
        const cards=list("card").filter(t=>t.owner==="You").map(t=>[t.id,t.data.slot,t.data.spot,t.where,t.heldBy,...t.p]);
        rows.push(structuredClone([w.tick,phase,arm("left",-.2),arm("right",.2),h.left.holds,h.right.holds,h.head.p,h.left.wrist.p,h.right.wrist.p,cards,h.autoplay]));
        if(b)poses.push(structuredClone([w.tick,b.id,b.where,b.heldBy,b.data.sealed,b.p,b.q,o.heldBy,o.p,w.hands.left.gripBlend,w.hands.right.gripBlend,o.asleep,o.q]));
      }
    }
    const simple=t=>t?{id:t.id,p:t.p,q:t.q,where:t.where,held:t.heldBy,asleep:t.asleep,data:t.data}:null;
    return {rows,changes,events,poses,shopFaults,ticks,s:{tick:w.tick,seed:w.seed,pending:w.game.pending,...summary(),
      cards:list("card").filter(t=>t.owner==="You").map(t=>[t.id,t.data.slot,t.data.spot,t.where,t.heldBy,t.p]),
      house:simple(list("house_card")[0]),crate:simple(list("beer_case")[0]),beer:simple(bottle()),tool:simple(opener()),caps:list("cap").map(simple),
      money:simple(w.things.list.find(t=>t.id==="stack.You.14")),dealt:w.game.view?.seats.You.cards.length,head:w.hands.head}};
  },{count,until,phase});
  s=a.s;r.rows.push(...a.rows);r.ticks+=a.ticks;r.shopFaults.push(...a.shopFaults);r.events.push(...a.events);r.changes.push(...a.changes);r.poses.push(...a.poses);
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
  r.marks.push({label,...s}); console.log(label,s.tick,s.left,s.right,s.beer?.p,s.beer?.data.sealed,s.tool?.p,s.pending,s.cash,s.pot); save();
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
  r.fresh=(await browser.context.cookies()).length===0; assert(r.fresh);
  r.http=(await page.goto(server.address+"?seed=1987")).status();
  await page.waitForFunction(()=>window.vrPoker?.ready); await page.evaluate(()=>window.vrPoker.ready);
  await page.locator("#sit:enabled").waitFor({state:"visible"});
  await page.evaluate(()=>{

    for(const type of ["keydown","keyup","pointerdown","pointerup","pointermove"])window.addEventListener(type,e=>
      console.log("OBS "+JSON.stringify([type,e.isTrusted,window.vrPoker.state().tick,e.code,e.clientX,e.clientY])),true);
  });
  await page.click("#sit");await page.waitForFunction(()=>window.vrPoker.seated());await page.evaluate(()=>window.vrPoker.step(0));
  await step(4800,"ante");await step(120);await mark("ready");
  assert.equal(s.seed,1987);assert.equal(s.made,0);assert(!s.beer);
  phase="case";await tab();
  const [x,y,z]=s.crate.p, dz=config().seat.tableDiameterM/2+.3-z, d=Math.hypot(x,dz);
  const top=[x-x*.07/d,y+.12,z+dz*.07/d];
  await aimLean(top);await mark("case");
  await act("down",1);await step(239,"grip");await step(40);await mark("taken");
  assert(s.beer && s.left===s.beer.id && s.beer.data.sealed && s.beer.data.from===s.crate.id && s.made===1);
  const id=s.beer.id;
  r.bottleAim=[-.2155866,felt,.4044625];r.toolAim=[.155,felt,.275];
  await lean(false);await bring(r.bottleAim);await act("up",120);await mark("standing");
  assert(s.beer.where==="table"&&s.beer.asleep&&s.beer.data.sealed&&s.beer.data.fill===1);
  phase="opener";await aimLean(s.tool.p);await act("down",150);await mark("01-tool",true);
  const tool=s.tool.id;
  assert.equal(s.left,tool);await lean(false);
  phase="long";
  const start=r.input.filter(a=>a[1]==="move").at(-1)[3],end=await screen(r.toolAim);
  r.ray=end;
  for(let i=1;i<=60;i++)await move(end.map((v,j)=>{const a=j?1-start[1]/360:start[0]/640-1;return a+(v-a)*i/60}),1);
  await step(60);await mark("02-long",true);await act("up",120);await mark("laid");
  assert(!s.left&&!s.right&&s.tool.where==="table"&&s.tool.asleep);
  r.earlyPop=!s.beer.data.sealed;
  phase="retake";await tab();await aimLean(s.tool.p);await act("down",150);await mark("03-right",true);
  assert.equal(s.right,tool);assert.equal(s.tool.held,"right");
  await lean(false);
  phase="cap";
  if(s.beer.data.sealed){
    await bring(s.beer.p,1,false);
    await lean(true);
    if(s.beer.data.sealed){await move(s.beer.p,1);await step(219,"pop");}
    await step(8);await mark("contact");await lean(false);
  }
  await mark("after");
  r.popAfterRetake=!r.earlyPop&&!s.beer.data.sealed;
  await bring(r.toolAim,120,false);await act("up",120);await mark("returned");
  assert(!s.left&&!s.right);
  phase="poker";
  const info=async()=>{
    const pts=await page.evaluate(()=>{const v=window.vrPoker,w=v.state();return ["stack.You.14","stack.You.12","stack.You.13",[0,.74,.08],[0,.74,.418]].map(t=>v.mouseAt(typeof t==="string"?w.things.list.find(i=>i.id===t).p:t))});
    console.log(JSON.stringify([s.tick,s.pending,s.call,s.left,s.right,s.cash,s.pot,s.cards.map(c=>c.slice(0,5)),pts]));
    save();
  };
  await info();
  for await(const line of createInterface({input:process.stdin})){
    if(line==="done")break;
    r.commands.push(line);
    try{
      for(const [op,a,b,c,d] of JSON.parse(line)){
        if(op==="go"){
          const from=r.input.filter(a=>a[1]==="move").at(-1)[3];
          for(let i=1;i<=b;i++){
            const q=await page.evaluate(t=>{const v=window.vrPoker;return v.mouseAt(typeof t==="string"?v.state().things.list.find(o=>o.id===t).p:t)},a);
            assert(q&&q.every(x=>Math.abs(x)<1),JSON.stringify([a,q]));
            const u=i/b,k=u*u*(3-2*u);
            await move(q.map((v,j)=>{const x=j?1-from[1]/360:from[0]/640-1;return x+(v-x)*k}),c);
          }
          await step(d);
        }else if(op==="step")await step(a,b);
        else if(op==="move")await move(a,b);
        else if(op==="see")await see(a);
        else if(op==="shot")await mark(a,true);
        else if(op==="mark")await mark(a);
        else if(op==="up"||op==="down")await act(op,a);
        else if(op==="key"){r.input.push([s.tick,a,b,c]);await page.keyboard.down(a);await step(b);await page.keyboard.up(a);await step(c);}
        else throw Error(op);
      }
    }catch(e){r.misses.push([s.tick,String(e)]);console.error(e)}
    await info();
  }
  assert(r.dom.length&&r.dom.every(e=>e[1]));
  assert(!r.shopFaults.length&&!r.errors.length);
  r.complete=true;
}catch(e){
  r.errors.push([phase,String(e)]);if(s)await mark("failure",r.marks.filter(m=>/^0/.test(m.label)).length<6);
  throw e;
}finally{r.cleanAtEnd=!dirty();save();await browser.close();await server.close();}

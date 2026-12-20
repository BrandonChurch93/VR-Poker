// Run from the clean game root: node --import tsx <proof>/visit.mjs <new external output>.
// Only DOM events actuate the game. The public clock, snapshot and projection are read separately.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
const {launch,browserVersion}=await import(resolve("tools/lib/browser.mjs"));
const {serveDirs}=await import(resolve("tools/lib/frozen.mjs"));
const {getHouseCardLayout}=await import(resolve("src/shop/card.ts"));
const {cardPoseOfWorld,cardStateOfWorld,cardPointOfUv}=await import(resolve("src/shop/touch.ts"));
const exec=(c,...args)=>execFileSync(c,args,{encoding:"utf8"}).trim();
const site=resolve("out/work/play"),out=resolve(process.argv[2]);
const stamp=JSON.parse(readFileSync(site+"/dist.stamp.json"));
const guard=()=>{
  assert(Number(exec("df","-Pk",".").split("\n").at(-1).split(/\s+/)[3])>5*1024*1024);
  assert.equal(exec("git","status","--porcelain"),"");
  assert.equal(exec("git","rev-parse","HEAD"),stamp.commit);
};
assert.equal(stamp.commit,"2e4a0c8cf539cc4177abd76f31b5770db9599a67");assert(!stamp.changes);
guard();mkdirSync(out);
const server=await serveDirs([site+"/site"]);
const browser=await launch({width:1120,height:630,frameLimit:true});
const {page}=browser;
const r={stamp,tree:exec("git","rev-parse","HEAD^{tree}"),chrome:browserVersion().version,
  console:browser.consoleLines,errors:[],events:[],history:[],marks:[],dom:[],inputs:[],flight:[],shots:[],ticks:0};
const save=()=>writeFileSync(out+"/receipt.json",JSON.stringify(r,null,2));
let s,phase="lobby";
const step=async(n,until="")=>{
  const a=await page.evaluate(({n,until,phase})=>{
    const api=window.vrPoker;
    let w=api.state(),ticks=0;
    const events=[],history=[],flight=[];
    const dice=()=>w.things.list.filter(t=>t.kind==="die" && t.id.startsWith("bought"));
    const summary=()=>{
      const v=w.game.view;
      return {seated:api.seated(),hand:v?.handNumber,stage:v?.stage,step:w.game.stepNumber,pending:w.game.pending,
        cash:v?.seats.You.dollars,pot:v?.potDollars,total:v?.totalDollars,call:v?.toCallStacks,
        cards:v?.seats.You.cards,watch:w.ui.watchUp,help:w.ui.helpOpen,over:w.game.over,reason:v?.nightEndReason,
        left:w.hands.left.holds,right:w.hands.right.holds,open:w.shop.cardOpen,face:w.shop.card,orders:w.shop.orders,
        serve:w.shop.serve?.uid,bought:w.shop.bought,temper:w.shop.temper,autoplay:w.hands.autoplay,
        pair:dice().map(t=>[t.id,t.heldBy,t.where,t.asleep,t.data.throwTick,t.data.restTick])};
    };
    const prevStep=w.game.stepNumber;
    let prev=JSON.stringify(summary());
    for(let j=0;j<n;j++){
      w=api.step(1);ticks++;
      const now=summary(),raw=JSON.stringify(now);
      if(raw!==prev)history.push([w.tick,phase,JSON.parse(raw)]);prev=raw;
      const record=(source,e)=>events.push([w.tick,phase,source,structuredClone(e)]);
      for(const e of w.game.happenings)record("game",e);
      for(const e of w.hands.moves)record("move",e);
      for(const e of w.hands.presses)record("press",e);
      for(const e of w.shop.spends)record("spend",e);
      for(const e of w.things.happened)if(e.id?.startsWith("bought")||e.what==="activity")record("table",e);
      const pair=dice();
      if(pair.length && ["grip","aim","throw"].includes(phase))
        flight.push([w.tick,phase,pair.map(t=>[t.id,t.heldBy,t.data.with,t.where,t.data.thrown,t.data.throwTick,t.data.restTick,[...t.p]])]);
      if(w.game.over)break;
      if(until==="ante" && now.pending?.actor==="You" && now.pending.what==="ante")break;
      if(until==="served" && now.bought.length && pair.length===2 && pair.every(t=>t.asleep))break;
      if(until==="grip" && pair.some(t=>t.heldBy))break;
      if(until==="flight" && pair.some(t=>t.data.thrown))break;
      if(until==="prompt" && now.pending?.actor==="You" && now.step!==prevStep)break;
      if(until==="leave" && w.game.view?.nightOver)break;
    }
    return {events,history,flight,ticks,state:{tick:w.tick,...summary(),seed:w.seed,
      dice:dice(),paper:w.things.list.find(t=>t.kind==="house_card"),eye:w.hands.head,Sal:w.men.Sal?.headDrawn?.p,
      memory:w.talk.memory.nightsPlayed,screen:w.ui.screen}};
  },{n,until,phase});
  for(const k of ["events","history","flight"])r[k].push(...a[k]);
  r.ticks+=a.ticks;s=a.state;
};
const shot=async name=>{
  guard();assert(r.shots.length<6);
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(1))))));
  await page.screenshot({path:out+"/"+name+".jpg",type:"jpeg",quality:90,timeout:90000});
  r.shots.push({name,tick:s?.tick});save();
};
const mark=async(label,picture=false)=>{
  r.marks.push({label,...s});save();
  console.log(label,JSON.stringify([s.tick,s.hand,s.pending,s.cash,s.pot,s.face,s.left,s.right,s.pair,s.reason]));
  if(picture)await shot(label);
};
const point=async(p,ticks)=>{
  const xy=await page.evaluate(p=>{
    const q=window.vrPoker.mouseAt(p),b=document.querySelector("#view").getBoundingClientRect();
    if(!q || q.some(v=>Math.abs(v)>=1))throw Error("Offscreen: "+JSON.stringify([p,q]));
    return [b.left+b.width*(1+q[0])/2,b.top+b.height*(1-q[1])/2];
  },p);
  r.inputs.push([s.tick,"point",p,xy]);await page.mouse.move(...xy,{steps:8});await step(ticks);
};
const act=async(type,key,n,until="")=>{
  r.inputs.push([s.tick,type,key,n,until]);save();
  if(type==="mouse")await page.mouse[key]();else await page.keyboard[type](key);
  await step(n,until);
};
const tap=async control=>{
  const read={things:{list:[s.paper]},shop:{card:s.face,cardOpen:s.open}};
  const region=getHouseCardLayout(cardStateOfWorld(read)).regions.find(o=>o.press===control);
  assert(region,"No printed region: "+control);
  const [u,v,U,V]=region.uv;
  await point(cardPointOfUv(cardPoseOfWorld(read),(u+U)/2,(v+V)/2),30);
  await act("mouse","down",8);await act("mouse","up",120);
};
const game=kind=>r.events.filter(e=>e[2]==="game"&&e[3].kind===kind).map(e=>e[3]);
try{
  page.setDefaultTimeout(150000);
  page.on("pageerror",e=>r.errors.push(e.message));
  page.on("console",m=>{if(m.text().startsWith("DOM "))r.dom.push(JSON.parse(m.text().slice(4)));});
  r.fresh=(await browser.context.cookies()).length===0;assert(r.fresh);
  await page.goto(server.address+"?seed=1987");
  await page.waitForFunction(()=>window.vrPoker?.ready);await page.evaluate(()=>window.vrPoker.ready);
  const lobby=async()=>({seat:await page.evaluate(()=>window.vrPoker.seated()),sit:await page.locator("#sit").innerText(),
    visible:await page.locator("#sit").isVisible(),enabled:await page.locator("#sit").isEnabled()});
  r.atReady=await lobby();
  await page.locator("#sit:enabled").waitFor({state:"visible"});
  r.before=await lobby();assert(!r.before.seat&&r.before.visible&&r.before.enabled);
  await page.evaluate(()=>{
    for(const type of ["keydown","keyup","pointerdown","pointerup"])window.addEventListener(type,e=>
      console.log("DOM "+JSON.stringify([type,e.isTrusted,e.target?.id,e.code,e.clientX,e.clientY])),true);
  });
  r.inputs.push([null,"click","#sit"]);await page.click("#sit");await page.waitForFunction(()=>window.vrPoker.seated());
  await page.evaluate(()=>window.vrPoker.step(0));await step(6000,"ante");await step(120);await mark("ready");
  assert(s.seed===1987&&s.cash===200&&s.pending?.what==="ante"&&!s.bought.length&&!s.dice.length);
  phase="open";await tap("shop.category:Fun and games");await mark("opened");assert(s.open&&s.face.category==="Buy it again");
  phase="select";await tap("shop.tile:dice");await mark("01-dice",true);assert.equal(s.face.selected,"dice");
  phase="buy";await tap("shop.buy");await mark("ordered");await step(4500,"served");await step(120);await mark("served");
  assert.deepEqual(s.bought.map(b=>b.item),["dice"]);assert.equal(s.cash,190);
  assert(s.dice.length===2&&s.dice.every(t=>t.asleep&&t.data.pair===s.bought[0].uid));
  phase="grip";await point(s.dice[0].p,34);await act("down","e",60);
  await point(s.dice[0].p,28);await point(s.dice[0].p,16);await act("mouse","down",150,"grip");
  await act("up","e",90);await mark("02-held",true);
  assert(s.dice.every(t=>t.heldBy==="right")&&s.dice.some(t=>t.id===s.right));
  phase="aim";await point(s.Sal,44);await mark("aim");
  phase="throw";await act("mouse","up",130,"flight");await mark("released");
  assert(s.dice.every(t=>!t.heldBy&&t.data.thrown&&t.data.throwTick===s.tick-1));
  await step(7);await mark("03-flight",true);await step(600);await mark("rest");
  assert(s.dice.every(t=>t.data.restTick>t.data.throwTick));assert(!s.left&&!s.right);
  assert(s.pending?.actor==="You"&&s.pending.what==="ante");
  phase="poker";
  for(let i=0;i<18;i++){
    if(s.hand===2 && s.pending?.what==="turn")break;
    assert.equal(s.pending?.actor,"You");
    const what=s.pending.what;
    if(what==="draw"){await mark("04-draw",true);await act("press","1",3);}
    const key={ante:"a",turn:s.call?"a":"Space",draw:"d",show:"s"}[what];
    assert(key,"Unexpected prompt "+what);
    await act("press",key,8000,"prompt");await mark("after-"+what);
    assert(!game("move_refused").length,"refused move");
  }
  await step(95);await mark("05-next",true);
  assert(s.hand===2&&s.cards.length===5&&s.pending?.actor==="You"&&s.pending.what==="turn");
  assert(game("pot_pushed").length===1&&game("hand_ended").length===1);
  assert(game("cards_swapped").some(e=>e.seat==="You"&&e.count===1));
  phase="watch";await act("press","w",160);assert(s.watch);await act("press","h",160);await mark("help");assert(s.help);
  phase="leave";await act("down","l",500,"leave");await mark("leaving");await act("up","l",8000,"over");
  await mark("over");assert.equal(s.reason,"left");assert(s.over);
  await page.waitForFunction(()=>!window.vrPoker.seated()&&document.body.dataset.page==="first");
  await page.locator("#sit:enabled").waitFor({state:"visible"});
  r.after=await lobby();await shot("06-lobby");assert(!r.after.seat&&r.after.visible&&r.after.enabled);
  assert(game("player_left").length===1&&game("money_spent").length===1);
  assert(r.dom.length&&r.dom.every(e=>e[1])&&!r.errors.length);
  guard();r.complete=true;
}catch(e){
  r.failure={phase,error:String(e),stack:e.stack};
  if(s)await mark("failure",r.shots.length<6);
  throw e;
}finally{
  r.cleanEnd=exec("git","status","--porcelain")==="";save();await browser.close();await server.close();
}

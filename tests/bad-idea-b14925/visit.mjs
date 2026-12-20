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
assert.equal(stamp.commit,"07fddeca7cceacc0bdf84c825ecbef0f880dc967");assert(!stamp.changes);
assert.equal(exec("git","rev-parse","HEAD^{tree}"),"6558cc81396c505f5fa04a864d5effa230dda070");
const mode="donnie";const {add,rot}=await import(resolve("src/hands/math.ts"));const {moneyOf,worthOf}=await import(resolve("src/scenes/table/money.ts"));
guard();mkdirSync(out);
const server=await serveDirs([site+"/site"]);
const browser=await launch({width:960,height:540,frameLimit:true});
const {page}=browser;
const r={stamp,tree:exec("git","rev-parse","HEAD^{tree}"),chrome:browserVersion().version,
  console:browser.consoleLines,errors:[],events:[],history:[],marks:[],dom:[],inputs:[],trace:[],shots:[],ticks:0};
const save=()=>writeFileSync(out+"/receipt.json",JSON.stringify(r));
r.mode=mode;r.heads=[];page.on("response",q=>{if(q.url().includes("-head."))r.heads.push(q.url());if(q.status()>=400)r.errors.push([q.status(),q.url()])});
let s,phase="lobby",first=null;
r.frames=[]; const rows=[];
const readEye=async()=>Buffer.from((await page.evaluate(()=>window.vrPoker.still("eyes"))).split(",")[1],"base64");
const advance=async(n,until="")=>{
  const a=await page.evaluate(({n,until,phase,first})=>{
    const api=window.vrPoker;
    let w=api.state(),ticks=0;
    const events=[],history=[],trace=[];
    const tools=()=>w.things.list.filter(t=>t.id.startsWith("bought"));
    const ears=[],pictures=[];
    const physical=()=>w.things.list.filter(t=>t.kind==="card"&&t.data.seat==="You").map(t=>[t.id,t.where,t.heldBy,t.p,t.q]);
    const summary=()=>{
      const v=w.game.view;
      return {seated:api.seated(),hand:v?.handNumber,stage:v?.stage,step:w.game.stepNumber,pending:w.game.pending,
        cash:v?.seats.You.dollars,pot:v?.potDollars,total:v?.totalDollars,call:v?.toCallStacks,
        cards:v?.seats.You.cards,watch:w.ui.watchUp,help:w.ui.helpOpen,over:w.game.over,reason:v?.nightEndReason,
        left:w.hands.left.holds,right:w.hands.right.holds,grab:[w.hands.more.left.grabbedAt,w.hands.more.right.grabbedAt],open:w.shop.cardOpen,face:w.shop.card,orders:w.shop.orders,
        serve:w.shop.serve?.uid,bought:w.shop.bought,temper:w.shop.temper,autoplay:w.hands.autoplay,
        taken:w.shop.taken,kept:w.shop.kept?.map(k=>[k.id,k.away]),action:w.men.Donnie.action,hair:w.shop.hair,served:tools().map(t=>[t.id,t.heldBy,t.where,t.asleep])};
    };
    const prevStep=w.game.stepNumber;
    let prev=JSON.stringify(summary());
    for(let j=0;j<n;j++){
      ears.push([w.tick,...w.hands.head.p]);
      w=api.step(1);ticks++;
      if(first!==null && (w.tick-first)%4===0)pictures.push([w.tick,api.still("eyes")]);
      const now=summary(),raw=JSON.stringify(now);
      if(raw!==prev)history.push([w.tick,phase,JSON.parse(raw)]);prev=raw;
      const record=(source,e)=>events.push([w.tick,phase,source,structuredClone(e)]);
      for(const e of w.game.happenings)record("game",e);
      for(const e of w.talk.started)record("talk",{speaker:e.speaker,line:e.lineId,moment:e.momentId,end:e.endTick});
      for(const e of w.hands.moves)record("move",e);
      for(const e of w.hands.presses)record("press",e);
      for(const e of w.shop.spends)record("spend",e);
      for(const e of w.sound.events)if(e.tick===w.tick-1)record("sound",{id:e.id,source:e.source,tick:e.tick});
      for(const e of w.things.happened)if(e.id?.startsWith("bought")||e.what==="activity"||e.what==="hit")record("table",e);
      const served=tools();
      if(w.shop.taken?.length)record("take",w.shop.taken);
      if(w.shop.back?.length)record("back",w.shop.back);
      if(first!==null)trace.push([w.tick,phase,structuredClone({tool:served[0],head:w.men.Donnie.headDrawn,action:w.men.Donnie.action,hair:w.shop.hair,hand:w.hands.right.holds})]);
      if(w.game.over)break;
      if(until==="ante" && now.pending?.actor==="You" && now.pending.what==="ante")break;
      if(until==="served" && now.bought.length && served.length===1 && served.every(t=>t.asleep))break;
      if(until==="grip" && served.some(t=>t.heldBy))break;
      if(until==="prompt" && now.pending?.actor==="You" && now.step!==prevStep)break;
      if(until==="leave" && w.game.view?.nightOver)break;
    }
    return {pictures,ears,events,history,trace,ticks,state:{tick:w.tick,...summary(),seed:w.seed,
      physical:physical(),tools:tools(),money:w.things.list.filter(t=>t.kind==="roll"||t.kind==="stack"),paper:w.things.list.find(t=>t.kind==="house_card"),eye:w.hands.head,Donnie:w.men.Donnie?.headDrawn,
      memory:w.talk.memory.nightsPlayed,screen:w.ui.screen}};
  },{n,until,phase,first});
  for(const [tick,src] of a.pictures){
    writeFileSync(out+"/f"+String(r.frames.length).padStart(4,"0")+".png",Buffer.from(src.split(",")[1],"base64"));
    r.frames.push(tick);
    if(r.frames.length%15===0)console.log("pictures",r.frames.length,new Date());
  }
  for(const [t,x,y,z] of a.ears)rows[t]=[x,y,z];
  for(const k of ["events","history","trace"])r[k].push(...a[k]);
  r.ticks+=a.ticks;s=a.state;s.pile=10*worthOf(moneyOf({list:s.money},"You"));
};
const step=async(n,until="")=>{
  if(first===null)return advance(n,until);
  assert(!until);
  while(n>0){guard();await advance(Math.min(20,n));n-=20;}
};
const shot=async name=>{
  if(!["03-clippers","05-grip","10-next","failure"].includes(name))return;
  guard();writeFileSync(out+"/"+name+".png",await readEye());
  r.shots.push({name,tick:s?.tick});save();
};
const mark=async(label,picture=false)=>{
  r.marks.push({label,...s});save();
  console.log(label,JSON.stringify([s.tick,s.hand,s.pending,s.cash,s.pot,s.face,s.left,s.right,s.served,s.hair,s.action,s.pile]));
  if(picture)await shot(label);
};
const point=async(p,ticks)=>{
  const xy=await page.evaluate(p=>{
    const q=window.vrPoker.mouseAt(p),b=document.querySelector("#view").getBoundingClientRect();
    if(!q || q.some(v=>Math.abs(v)>=1))throw Error("Offscreen: "+JSON.stringify([p,q]));
    return [b.left+b.width*(1+q[0])/2,b.top+b.height*(1-q[1])/2];
  },p);
  r.inputs.push([s.tick,"point",p,xy]);await page.mouse.move(...xy,{steps:3});await step(ticks);
};
const act=async(type,key,n,until="")=>{
  r.inputs.push([s.tick,type,key,n,until]);save();
  if(type==="mouse")await page.mouse[key]();else await page.keyboard[type](key);
  await step(n,until);
};
const tap=async control=>{
  const read={hands:{left:{holds:s.left},right:{holds:s.right}},things:{list:[s.paper]},shop:{card:s.face,cardOpen:s.open}};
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
    for(const type of ["keydown","keyup","pointerdown","pointerup","pointermove","wheel"])window.addEventListener(type,e=>
      console.log("DOM "+JSON.stringify([type,e.isTrusted,e.target?.id,e.code,e.clientX,e.clientY,window.vrPoker.state().tick])),true);
  });
  r.cleanStart=exec("git","status","--porcelain")==="";r.inputs.push([null,"click","#sit"]);await page.click("#sit");await page.waitForFunction(()=>window.vrPoker.seated());
  await page.evaluate(()=>window.vrPoker.step(0));await step(6000,"ante");await step(120);await mark("ready");
  assert(s.seed===1987&&s.cash===200&&s.pending?.what==="ante"&&!s.bought.length&&s.tools.length===0);
  phase="ante";await act("press","a",8000,"prompt");await step(90);await mark("01-five",true);
  assert(s.cards.length===5&&s.cash===190&&s.pending.what==="turn"&&s.pending.actor==="You");
  const five=s.cards;
  phase="house";await point(s.paper.p,34);await act("mouse","down",102);await mark("gripped");
  assert(s.open&&s.right===s.paper.id&&!s.left);await act("press","f",120);await mark("02-house",true);
  await act("press","Tab",12);await act("mouse","up",100);await mark("switched");
  assert(s.open&&s.right===s.paper.id&&!s.left);
  phase="select";await tap("shop.category:Bad ideas");await mark("category");
  await tap("shop.tile:clippers");await mark("03-clippers",true);assert.equal(s.face.selected,"clippers");
  phase="buy";await tap("shop.buy");await mark("ordered");await step(4500,"served");await step(120);await mark("served");
  assert.deepEqual(s.bought.map(b=>b.item),["clippers"]);
  assert.deepEqual([s.cash,s.pile,s.face.dollars],[160,160,160]);
  const uid=s.bought[0].uid;
  const bought=()=>s.tools.find(g=>g.id===uid);
  assert(bought().asleep);
  phase="close";await act("press","Tab",12);await act("mouse","down",50);await act("mouse","up",175);await mark("04-closed");
  assert(!s.open&&!s.right&&!s.left);assert.deepEqual(s.cards,five);
  phase="grip";await point(bought().p,34);await act("down","e",60);
  for(let i=0;i<4;i++)await point(bought().p,14);
  await act("mouse","down",150,"grip");await act("up","e",90);await mark("05-grip",true);
  assert.equal(s.right,uid);
  const drag=async(x,y,n)=>{
    const p=await page.evaluate(([x,y])=>{const b=document.querySelector("#view").getBoundingClientRect();return [b.left+b.width*(x+1)/2,b.top+b.height*(1-y)/2];},[x,y]);
    r.inputs.push([s.tick,"look",x,y,p]);await page.mouse.move(...p,{steps:5});await step(n);
  };
  phase="look";await act("press","Tab",6);await act("mouse","up",5);
  await drag(-.96,.45,20);await act("mouse","down",2);await drag(-.72,.95,20);await act("mouse","up",5);
  await act("press","Tab",6);await act("mouse","down",2);await mark("look");assert.equal(s.right,uid);
  const crown=()=>add(s.Donnie.p,rot(s.Donnie.q,[0,s.Donnie.halfM[1],0]));
  phase="aim";await point(crown(),30);await act("down","e",66);
  for(let i=0;i<7;i++)await point(crown(),6);
  await mark("lean");assert.equal(s.right,uid);
  first=s.tick;await point(crown(),12);phase="cut";await act("down","t",0);
  for(let i=0;i<5;i++)await point(crown(),4);
  await act("up","t",8);await mark("cut");
  phase="response";await act("up","e",90);await act("mouse","up",110);await mark("withdraw");
  for(let i=0;i<10;i++){
    const lines=r.events.filter(e=>e[2]==="talk"&&e[3].line?.startsWith("G5.")&&e[0]>=first);
    if(i>=2&&s.action==="idle"&&lines.length&&s.tick>lines.at(-1)[3].end+48&&
        (lines.some(e=>e[3].line==="G5.04")||!s.hair.donnieMulletCut))break;
    await step(60);await mark("reply"+i);
  }
  const events=await page.evaluate(()=>window.vrPoker.state().sound.events);
  const take={format:"vr-poker-take",clock:{tickHz:60},ticks:s.tick,preset:"night.first",seed:s.seed,events};
  rows[s.tick]=s.eye.p;
  if(rows.filter(Boolean).length===s.tick+1)take.tracks={head:{width:3,rows:rows.flat()}};
  else take.slices={hands:rows.flatMap((p,t)=>[[t,{head:{p}}]])};
  writeFileSync(out+"/ear.json",JSON.stringify(take));
  first=null;await mark("settled");assert(!s.left&&!s.right);assert.deepEqual(s.cards,five);
  await drag(-.72,.95,20);await act("mouse","down",2);await drag(-.96,.45,20);await act("mouse","up",60);
  phase="poker";
  for(let i=0;i<18;i++){
    if(s.hand===2 && s.pending?.what==="turn")break;
    assert.equal(s.pending?.actor,"You");
    const what=s.pending.what;
    if(what==="draw"){await mark("09-draw",true);await act("press","1",3);}
    const key={ante:"a",turn:s.call?"a":"Space",draw:"d",show:"s"}[what];
    assert(key,"Unexpected prompt "+what);
    await act("press",key,8000,"prompt");await mark("after-"+what);
    assert(!game("move_refused").length,"refused move");
  }
  await step(95);await mark("10-next",true);
  assert(s.hand===2&&s.cards.length===5&&s.pending?.actor==="You"&&s.pending.what==="turn");
  assert(game("pot_pushed").length===1&&game("hand_ended").length===1);
  assert(game("cards_swapped").some(e=>e.seat==="You"&&e.count===1));
  phase="watch";await act("press","w",160);assert(s.watch);await act("press","h",160);await mark("help");assert(s.help);
  phase="leave";await act("down","l",500,"leave");await mark("leaving");await act("up","l",8000,"over");
  await mark("over");assert.equal(s.reason,"left");assert(s.over);
  await page.waitForFunction(()=>!window.vrPoker.seated()&&document.body.dataset.page==="first");
  await page.locator("#sit:enabled").waitFor({state:"visible"});
  r.after=await lobby();await shot("11-lobby");assert(!r.after.seat&&r.after.visible&&r.after.enabled);
  assert(game("player_left").length===1&&game("money_spent").length===1);
  assert(r.dom.length&&r.dom.every(e=>e[1])&&!r.errors.length);
  guard();r.finishedPoker=true;
  assert(s.hair.donnieMulletCut&&s.hair.donnieMustacheWhole);
  assert.equal(r.events.filter(e=>e[2]==="talk"&&e[3].line==="G5.02").length,1);
  r.complete=true;
}catch(e){
  r.failure={phase,error:String(e)};
  if(s)await mark("failure",r.shots.length<11);
  throw e;
}finally{
  r.cleanEnd=exec("git","status","--porcelain")==="";save();await browser.close();await server.close();
}

   182
   229

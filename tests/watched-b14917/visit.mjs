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
const mode="aim";
guard();mkdirSync(out);
const server=await serveDirs([site+"/site"]);
const browser=await launch({width:1280,height:720,frameLimit:true});
const {page}=browser;
const r={stamp,tree:exec("git","rev-parse","HEAD^{tree}"),chrome:browserVersion().version,
  console:browser.consoleLines,errors:[],events:[],history:[],marks:[],dom:[],inputs:[],trace:[],shots:[],ticks:0};
const save=()=>writeFileSync(out+"/receipt.json",JSON.stringify(r));
r.mode=mode;r.heads=[];page.on("response",q=>{if(q.url().includes("-head."))r.heads.push(q.url());if(q.status()>=400)r.errors.push([q.status(),q.url()])});
let s,phase="lobby";
const step=async(n,until="")=>{
  const a=await page.evaluate(({n,until,phase})=>{
    const api=window.vrPoker;
    let w=api.state(),ticks=0;
    const events=[],history=[],trace=[];
    const glasses=()=>w.things.list.filter(t=>t.kind==="glass"&&(t.id==="glass.You"||t.id.startsWith("bought")));
    const measure=()=>{
      const paid=glasses().find(t=>t.id.startsWith("bought")),head=w.men.Vince.headDrawn?.p;
      if(!paid||!head)return null;
      const held=paid.heldBy&&w.hands.more[paid.heldBy]?.thing?.p;
      const mid=held||paid.p;
      const [x,y,z,u]=paid.q,a=[2*(x*y-z*u),1-2*(x*x+z*z),2*(y*z+x*u)];
      const low=[a[0]*a[1],a[1]*a[1]-1,a[2]*a[1]],mag=Math.hypot(...low);
      const lip=paid.p.map((v,i)=>v+.0425*a[i]+(mag>1e-6?.033*low[i]/mag:0));
      const pixel=p=>{const q=api.mouseAt(p);return q&&[640*(1+q[0]),360*(1-q[1])]};
      const d=paid.data;
      const frame={head:pixel(head),glass:pixel(paid.p),lip:pixel(lip),
        end:d.deliveryMan&&d.deliveryTick===w.tick-1?pixel([d.deliveryX,d.deliveryY,d.deliveryZ]):null};
      return {frame,lip,eyeQ:[...w.hands.head.q],data:structuredClone(paid.data),p:[...paid.p],q:[...paid.q],drawn:structuredClone(w.men.Vince.headDrawn),
        wet:structuredClone(w.shop.marks?.Vince),temper:w.shop.temper.Vince,eye:[...w.hands.head.p],wrist:[...w.hands.left.wrist.p],
        mid:[...mid],head:[...head],gap:Math.hypot(...mid.map((x,i)=>x-head[i])),fill:paid.data.fill,
        flow:paid.data.pourTick===w.tick-1,holder:paid.heldBy,where:paid.where};
    };
    const physical=()=>w.things.list.filter(t=>t.kind==="card"&&t.data.seat==="You").map(t=>[t.id,t.where,t.heldBy,t.p,t.q]);
    const summary=()=>{
      const v=w.game.view;
      return {seated:api.seated(),hand:v?.handNumber,stage:v?.stage,step:w.game.stepNumber,pending:w.game.pending,
        cash:v?.seats.You.dollars,pot:v?.potDollars,total:v?.totalDollars,call:v?.toCallStacks,
        cards:v?.seats.You.cards,watch:w.ui.watchUp,help:w.ui.helpOpen,over:w.game.over,reason:v?.nightEndReason,
        left:w.hands.left.holds,right:w.hands.right.holds,grab:[w.hands.more.left.grabbedAt,w.hands.more.right.grabbedAt],open:w.shop.cardOpen,face:w.shop.card,orders:w.shop.orders,
        serve:w.shop.serve?.uid,bought:w.shop.bought,temper:w.shop.temper,autoplay:w.hands.autoplay,
        taken:w.shop.taken,kept:w.shop.kept?.map(k=>[k.id,k.away]),dodge:!!w.shop.vinceDodging,served:glasses().map(t=>[t.id,t.heldBy,t.where,t.asleep,t.data.fill])};
    };
    const prevStep=w.game.stepNumber;
    let prev=JSON.stringify(summary());
    for(let j=0;j<n;j++){
      w=api.step(1);ticks++;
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
      const served=glasses().filter(t=>t.id.startsWith("bought"));
      if(w.shop.taken?.length)record("take",w.shop.taken);
      if(w.shop.back?.length)record("back",w.shop.back);
      if(phase==="aim"||phase==="pour"||phase==="response"||phase==="grip"){
        const m=measure();
        if(m)trace.push([w.tick,phase,m]);
      }
      if(w.game.over)break;
      if(until==="ante" && now.pending?.actor==="You" && now.pending.what==="ante")break;
      if(until==="served" && now.bought.length && served.length===1 && served.every(t=>t.asleep))break;
      if(until==="grip" && served.some(t=>t.heldBy))break;
      if(until==="answer" && (w.shop.taken?.length||w.shop.vinceDodging))break;
      if(until==="spill" && (served[0]?.data.pourTick===w.tick-1 || w.things.happened.some(e=>e.what==="spill"&&e.id===served[0]?.id)))break;
      if(until==="prompt" && now.pending?.actor==="You" && now.step!==prevStep)break;
      if(until==="leave" && w.game.view?.nightOver)break;
    }
    return {events,history,trace,ticks,state:{tick:w.tick,...summary(),seed:w.seed,
      physical:physical(),glasses:glasses(),measure:measure(),paper:w.things.list.find(t=>t.kind==="house_card"),eye:w.hands.head,Vince:w.men.Vince?.headDrawn?.p,
      memory:w.talk.memory.nightsPlayed,screen:w.ui.screen}};
  },{n,until,phase});
  for(const k of ["events","history","trace"])r[k].push(...a[k]);
  r.ticks+=a.ticks;s=a.state;
};
const shot=async name=>{
  if(!["05-grip","05-look","06-aim","07-tip","08-response","10-next","failure"].includes(name))return;
  guard();assert(r.shots.length<6);
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(1))))));
  await page.screenshot({path:out+"/"+name+".jpg",type:"jpeg",quality:94,timeout:90000});
  r.shots.push({name,tick:s?.tick});save();
};
const mark=async(label,picture=false)=>{
  r.marks.push({label,...s});save();
  console.log(label,JSON.stringify([s.tick,s.hand,s.pending,s.cash,s.pot,s.face,s.left,s.right,s.served,s.temper.Vince,s.measure?.gap,s.dodge,s.kept]));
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
const lookPoint=async(x,y,n)=>{
  const p=[640*(1+x),360*(1-y)];
  r.inputs.push([s.tick,"look",x,y,p]);await page.mouse.move(...p,{steps:3});await step(n);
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
  assert(s.seed===1987&&s.cash===200&&s.pending?.what==="ante"&&!s.bought.length&&s.glasses.length===1);
  phase="ante";await act("press","a",8000,"prompt");await step(90);await mark("01-five",true);
  assert(s.cards.length===5&&s.cash===190&&s.pending.what==="turn"&&s.pending.actor==="You");
  const five=s.cards;
  phase="house";await point(s.paper.p,34);await act("mouse","down",102);await mark("gripped");
  assert(s.open&&s.right===s.paper.id&&!s.left);await act("press","f",120);await mark("02-house",true);
  await act("press","Tab",12);await act("mouse","up",100);await mark("switched");
  assert(s.open&&s.right===s.paper.id&&!s.left);
  phase="select";await tap("shop.tile:glass");await mark("03-glass",true);assert.equal(s.face.selected,"glass");
  phase="buy";await tap("shop.buy");await mark("ordered");await step(4500,"served");await step(120);await mark("served");
  assert.deepEqual(s.bought.map(b=>b.item),["glass"]);
  const uid=s.bought[0].uid;
  const bought=()=>s.glasses.find(g=>g.id===uid);
  const stock=()=>s.glasses.find(g=>g.id==="glass.You");
  assert(bought().asleep&&bought().data.fill>0&&stock().where==="table");
  phase="close";await act("press","Tab",12);await act("mouse","down",50);await act("mouse","up",175);await mark("04-closed",true);
  assert(!s.open&&!s.right&&!s.left);assert.deepEqual(s.cards,five);
  phase="contact";await act("press","Tab",12);await point(s.Vince,1);
  await act("down","e",0);await act("press","Shift+g",110);await act("up","e",150);await mark("fist");
  assert.equal(s.temper.Vince,2,"Vince did not reach two");
  phase="grip";await point(bought().p,34);await act("down","e",60);
  await point(bought().p,28);await point(bought().p,16);await act("mouse","down",150,"grip");await act("up","e",100);await mark("05-grip",true);
  assert.equal(s.left,uid,"left grip");assert.equal(bought().heldBy,"left");assert.equal(stock().where,"table");
  phase="aim";
  const rail=[-0.56,0.74,0];
  // Hold the paid glass with left; let the empty right drag the view on
  // blank space. Use the same 70-tick window as the B14901 seated route.
  await act("press","Tab",10);await act("mouse","up",10);
  await lookPoint(.34,.16,5);await act("mouse","down",2);
  await lookPoint(-.45,.95,13);await act("mouse","up",10);
  await mark("05-look",true);assert(s.left===uid&&!s.right);
  await act("press","Tab",10);await point(s.Vince,2);await act("mouse","down",8);
  await point(s.Vince,75);await act("down","e",100);await mark("lean");
  const projected=await page.evaluate(p=>window.vrPoker.mouseAt(p),s.Vince);r.projection=projected;
  if(projected&&projected.every(x=>Math.abs(x)<1))await point(s.Vince,90);
  else await step(90);
  await mark("06-aim",true);
  assert.equal(s.left,uid);
  phase="pour";await act("down","t",100,"spill");await mark("07-tip",true);
  await act("up","t",35);await act("up","e",50);await mark("upright");
  phase="response";
  if(!r.events.some(e=>e[2]==="take")&&!s.dodge&&s.temper.Vince===3)await step(2000,"answer");
  await mark("08-response",true);await step(600);await mark("settled");
  assert.equal(stock().where,"table");
  const wet=game("thing_done").filter(e=>e.name==="hands.drink.vince");
  const kept=r.events.filter(e=>e[2]==="take");
  r.observed={wet,kept,heldAtReply:s.left,away:bought().where==="away",dodge:s.dodge};
  await act("mouse","up",210);await mark("post-release");
  assert(!s.left&&!s.right);assert.deepEqual(s.cards,five);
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
  assert.equal(wet.length,mode==="aim"?1:0,"unexpected number of Vince drink events");
  assert.deepEqual(kept.map(e=>e[3]),mode==="aim"?[[uid]]:[],"unexpected confiscation");
  assert(r.observed.away===(mode==="aim")&&!r.observed.dodge,"unexpected hold/dodge");
  assert.equal(markedReturn(),"table","not returned to table");
  r.complete=true;
}catch(e){
  r.failure={phase,error:String(e)};
  if(s)await mark("failure",r.shots.length<6);
  throw e;
}finally{
  r.cleanEnd=exec("git","status","--porcelain")==="";save();await browser.close();await server.close();
}
function markedReturn(){return r.marks.find(m=>m.label==="10-next").glasses.find(t=>t.id.startsWith("bought")).where}
   182

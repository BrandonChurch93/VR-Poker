// Produce observations by applying inputs, not by selecting files on rendered rows.
import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld, stillInputs, addSound } from "../../src/core/world";
import { createRandom } from "../../src/core/random";
import { shopSystem } from "../../src/shop/system";
import { makeThing, stepFreeThings, layAt } from "../../src/scenes/table/things";
import { TABLE } from "../../src/scenes/table/layout";
import { BOOM_KEYS, keyUnder } from "../../src/shop/boomkeys";
import { indexTipOf } from "../../src/shop/touch";
import { HAND } from "../../src/hands/skeleton";
import { sub, toRoom } from "../../src/hands/math";
import { rankedOf } from "../../src/sound/log";
import { placeOf } from "../../src/sound/places";

export const clock = clockNumbers(config);
export const insist = (ok, reason) => { if (!ok) throw Error(reason); };
export const ids = ["camera.shot","camera.print","camera.charge","tape.buttons",
  "ball.wall","ball.table","ball.floor","shop.under","shop.slide","C14.07"];

// Select the first seed meeting the locked targets, before any PCM exists.
// Only unmetered hooks; never override production randomness in the observed world.
function seedFor(draws) {
  for (let seed=1; seed<=2048; seed++) {
    const rng=createRandom(seed);
    if (Object.entries(draws).every(([id,pattern])=>{
      let prior;
      return pattern.every(n=>{
        const piece=rng.stream("sound.piece."+id).pick(rankedOf(id).filter(i=>i!==prior));
        prior=piece;
        return piece===n && rng.stream("sound.level."+id).next()>=.5;
      });
    })) return seed;
  }
  throw Error("unavailable seed: "+JSON.stringify(draws));
}

function open(seed) {
  const w=emptyWorld(config,seed,"live","night.later");
  const sys=shopSystem({config}), ctx={config,clock,random:createRandom(seed)};
  sys.init(w,ctx);
  const shop=sys.engine();
  function step(pressed=false) {
    const controls=stillInputs(w.tick,config);
    if (w.hands.right.holds) {
      controls.hands.right.tracked=true;
      controls.hands.right.pinch=Number(pressed);
    }
    const first=w.sound.events.length;
    sys.step(w,controls,w.tick,ctx);
    w.tick++;
    return w.sound.events.slice(first);
  }
  function receive(kind) {
    shop.buyDirect(kind);
    shop.advanceTicks(600);
    shop.syncWorld(w);
    w.tick=shop.tick;
    const order=w.shop.bought.find(x=>x.item===kind);
    insist(order,"no purchase "+kind);
    return order.uid;
  }
  return {w,sys,shop,step,receive,ctx};
}

function snap(a,b) {
  const seed=seedFor({"camera.shot":[a],"camera.print":[b]});
  const {w,step,receive}=open(seed);
  const id=receive("camera");
  const t=makeThing(w.things,"camera",[.37,1,.47],{id,owner:"You",where:"hand",data:{bought:id,item:"camera"}});
  t.heldBy="right";
  Object.assign(w.hands.right,{holds:id,tracked:true,gripBlend:1});
  w.hands.more.right.thing={p:t.p,q:t.q};
  w.hands.more.right.real.p=t.p.slice();
  step();
  const rows=step(true).filter(r=>r.id.startsWith("camera."));
  insist(rows.map(r=>r.id).join()==="camera.shot,camera.print,camera.charge" &&
    rows[0].take===a && rows[1].take===b && rows.every(r=>r.gain===1 && r.at.join()===t.p.join()),"snap "+seed);
  return {name:"snap"+a+b,seed,rows,hand:t.p,span:240};
}

function deck(pair,simultaneous) {
  const seed=seedFor({"tape.buttons":pair});
  const {w,shop,step,receive,sys}=open(seed);
  const id=receive("boombox");
  const box=makeThing(w.things,"boombox",[-.13,.149,.27],{id,data:{bought:id}});
  layAt(w.things,box,-.13,.27,[0,0,0,1]);
  shop.readWorld(w);
  const rows=[], tips=[];
  function click(left,right) {
    const pair=[];
    for (const [side,key] of [["left",left],["right",right]]) {
      const h=w.hands[side], q=h.wrist.q;
      const at=toRoom(box,[BOOM_KEYS.x[key??"stop"]+(side==="left"?-.011:.011),
        BOOM_KEYS.topY+BOOM_KEYS.upM+HAND.tipRadius+(key?0:.08),BOOM_KEYS.z]);
      h.wrist.p=sub(at,indexTipOf(side,{p:[0,0,0],q},h.pinch,h.curl));
      const got=keyUnder(w,side)?.key??null;
      insist(got===key,"key centre "+key);
      pair.push({side,at,got});
    }
    tips.push(pair);
    rows.push(...step().filter(r=>r.id==="tape.buttons"));
  }
  if (simultaneous) click("stop","eject");
  else { click("stop",null); click(null,null); click("stop",null); }
  insist(rows.map(r=>r.take).join()===pair.join() && rows[1].tick-rows[0].tick===(simultaneous?0:2) &&
    rows.every(r=>r.gain===1 && r.at.join()===box.p.join()),"key trace "+JSON.stringify(rows));
  return {name:(simultaneous?"dual":"rearm")+pair.join(""),seed,tips,deck:box.p,
    uses:sys.heardByHands().map(h=>h.what),rows,span:96};
}

// Free-flight integration, not invented impact times or speeds. Only include contacts
// actually emitted by the table followed by the shop. The two balls start separately.
function impacts(surface,single=false) {
  const id="ball."+surface;
  let seed=1;
  for(;seed<=2048;seed++){
    const stream=createRandom(seed).stream("sound.level."+id);
    if(stream.next()>=.5 && stream.next()>=.5) break;
  }
  const {w,step}=open(seed);
  const rows=[], contacts=[], initial=[];
  for(const side of single?[1]:[-1,1]) {
    const p=surface==="table"?[side*.12,TABLE.feltY+.33,.26]:
      surface==="floor"?[-.41,1,.96+side*.12]:[side*.14,1.25,.79];
    const t=makeThing(w.things,"ball",p,{where:"air"});
    t.asleep=false;
    if (surface==="wall") t.v=[0,.25,4.5];
    initial.push({id:t.id,p:[...p],v:[...t.v]});
  }
  for(let i=0;i<75;i++) {
    w.things.happened.length=0;
    stepFreeThings(w.things,clock,w.tick);
    for(const event of w.things.happened) {
      if(["landed","hit"].includes(event.what)) contacts.push({tick:w.tick,...structuredClone(event),
        position:[...w.things.list.find(t=>t.id===event.id).p]});
    }
    rows.push(...step().filter(r=>r.id.startsWith("ball.")));
  }
  return {name:"ball-"+surface+(single?"-single":""),seed,initial,contacts,rows,span:180};
}

// Honest order clock from engine hooks. Shop-only mirror per tick; no character
// system is running and this is not proof of the live Sal arm's delayed start.
function reach() {
  const seed=seedFor({"shop.under":[1]});
  const {shop,w,sys,ctx}=open(seed);
  shop.buyDirect("camera");
  const rows=[];
  for(let i=0;i<400;i++) {
    const first=w.sound.events.length;
    const t=w.tick;
    sys.step(w,stillInputs(t,config),t,ctx);
    w.tick++;
    rows.push(...w.sound.events.slice(first).filter(r=>["shop.under","shop.slide"].includes(r.id)));
    if(rows.length===2) break;
  }
  return {name:"reach",seed,rows,span:360};
}

export function itinerary() {
  const windows=[], gaps=[];
  let cursor=0;
  const add=(w)=>{
    if(!w.rows.length) {gaps.push(w);return;}
    const origin=w.rows[0].tick;
    const events=w.rows.map(row=>({...row,tick:cursor+12+row.tick-origin}));
    insist(events.every(e=>e.at && e.action==="play" && !e.loop && e.rate===1 && e.tick<cursor+w.span),"shape "+w.name);
    windows.push({...w,start:cursor,events});
    cursor+=w.span;
  };
  function record(make) {
    try { add(make()); } catch(e) { gaps.push({error:e.message}); }
  }
  for(const pair of [[0,1],[2,3],[2,1],[0,2],[0,3],[1,3]]) record(()=>deck(pair,true));
  record(()=>deck([2,1],false));
  record(()=>({...deck([2,1],false),name:"delayedAvailability",blocked:true}));
  for(const a of [0,1]) for(const b of [0,1]) record(()=>snap(a,b));
  for(const a of [0,1]) record(()=>{
    const camera=snap(a,a);
    const w=emptyWorld(config,camera.seed,"live","night.later");
    w.tick=camera.rows[0].tick+24;
    const line=addSound(w,{id:"C14.07",kind:"line",key:"line:Vince",source:"Vince.mouth",
      at:placeOf("Vince.mouth",w,config)});
    return {...camera,name:"challenge-"+camera.name,challenge:true,rows:[...camera.rows,line]};
  });
  for(const surface of ["table","floor","wall"]) record(()=>impacts(surface));
  record(()=>impacts("wall",true));
  record(reach);
  return {windows,gaps,ticks:cursor,head:emptyWorld(config,1987,"live","night.later").hands.head};
}

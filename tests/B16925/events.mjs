// Run with tsx. Record short, unaltered game windows, not full-night takes.
import { mkdirSync, writeFileSync } from "node:fs";
import { startNight, TAKE_SLICES } from "../../src/capture/worldtake.ts";
import { config, clockNumbers } from "../../src/core/config.ts";
import { scriptedHands } from "../../src/hands/sources/scripted.ts";
import { add, sub, scale, lerp3, smooth } from "../../src/hands/math.ts";
import { tablePort } from "../../src/hands/table-port.ts";
import { gripPointOf } from "../../src/scenes/table/queries.ts";
import { readTheList } from "../../src/sound/testing/listread.ts";

const out=process.argv[2];
mkdirSync(out,{recursive:true});
console.log((await readTheList()).said);
function save(n,label,offsets,origin) {
  const w=n.engine.world;
  const startTick=w.tick, ticks=origin+Math.max(...offsets)+2-startTick;
  const slices=Object.fromEntries(TAKE_SLICES.map(s=>[s,[]]));
  const soundCount=[], states=[];
  for(let i=0;i<=ticks;i++) {
    if(i) n.engine.step(1);
    for(const s of TAKE_SLICES) slices[s].push([i,JSON.parse(JSON.stringify(w[s]))]);
    soundCount.push([i,w.sound.events.length]);
    if(offsets.includes(w.tick-origin)) {
      const v=w.men.Vince,b=w.things.list.find(t=>t.kind==="ball");
      states.push(structuredClone({tick:w.tick,offset:w.tick-origin,line:v.lineId,action:v.action,pick:v.replacingPick,ball:b?.p}));
    }
  }
  const take={format:"vr-poker-world-take",version:1,preset:n.preset,seed:n.seed,mode:"capture",
    startTick,ticks,clock:clockNumbers(config),autoplay:n.autoplay,cards:null,line:null,captions:false,
    script:[],slices,sound:w.sound.events,soundCount,disturbances:[],standIns:[...n.set.standIns]};
  console.log(label,n.seed,origin,states);
  writeFileSync(out+"/"+label+".json",JSON.stringify({label,origin,states,take}));
}
// A real made-up player and a real raise. Do not queue F1.29 as dialogue.
function raise(){
  const n=startNight({preset:"night.first",seed:8,autoplay:true,captions:false}),w=n.engine.world;
  while(!w.game.over && w.tick<100000) {
    n.engine.step(1);
    if(w.men.Vince.lineId==="F1.29") return save(n,"raise",[18,20,22,30],w.men.Vince.lineSince);
  }
  throw Error("No raise grunt in this night");
}
// Physical inputs from tests/men.vince-pick, not their seed. Take the
// first actual loss in a bounded set of fresh nights, never set pick state.
function throwBall(){
  for(const seed of [16925,16926,16927,16928]) {
    const n=startNight({preset:"night.later",seed,mode:"live",byHands:true,autoplay:false,captions:false});
    const w=n.engine.world,hands=scriptedHands(config,tablePort,n.engine.ctx.random);
    let id,start,p0,p1;
    const velocity=[-1.835,1.55,-1.57];
    n.setSource({name:"scripted",at(t,world){
      const x=hands.at(t,world);
      if(t===30)x.presses.push("shop.buy:ball");
      if(start && t>=start) {
        const h=x.hands.left,j=t-1594;
        h.wrist.p=j < -6 ? lerp3(p0,add(p1,scale(velocity,-5/60)),smooth((t-start)/36)):add(p1,scale(velocity,Math.min(2,j+1)/60));
        h.joints=null;
        if(j>=0){h.holds=null;h.curl=[0,0,0,0,0];h.pinch=0;}
      }
      return x;
    }});
    while(w.tick<1600) {
      n.engine.step(1);
      const b=w.things.list.find(t=>t.kind==="ball");
      if(!id && b?.asleep){id=b.id;hands.add([{do:"take",hand:"left",thing:id}]);}
      if(id && !start && hands.idle() && b.heldBy==="left"){
        start=w.tick;p0=[...w.hands.left.wrist.p];p1=add(p0,sub([-.2,1.12,.5],b.p));
      }
    }
    save(n,"ball",[1609,1611,1617,1787,1789],0);
    if(w.men.Vince.replacingPick?.lost!=null)return;
  }
  throw Error("No ball-triggered loss");
}
// Wrist inputs from tests/sound.realhands: make a peanut in the bowl;
// take it in the other hand, then drop it over Sal's glass.
function laugh(){
  const n=startNight({preset:"night.later",seed:16925,captions:false}),w=n.engine.world;
  const hands=scriptedHands(config,tablePort,n.engine.ctx.random,[]);
  let legs=[],since,first;
  const lead=arr=>{legs=arr;since=w.tick;first=null;};
  n.setSource({name:"scripted",gripBlend:1,at(t,world){
    const x=hands.at(t,world);
    let k=t-since;
    for(const [i,[side,to,span,close]] of legs.entries()){
      if(k>=span){k-=span;continue;}
      const h=x.hands[side]; first??=[...h.wrist.p];
      h.wrist={p:lerp3(i?legs[i-1][1]:first,to,(k+1)/span),q:h.wrist.q};
      if(close){h.curl=[1,1,1,1,1];h.pinch=1;}
      break;
    }
    return x;
  }});
  n.engine.step(120);
  const b=w.things.list.find(x=>x.kind==="peanut_bowl"),r=w.hands.right.wrist;
  const to=add(add(b.p,[0,.02,0]),sub(r.p,gripPointOf(r))),up=add(to,[0,.25,0]);
  lead([["right",up,25],["right",to,25],["right",to,40,true],["right",up,25]]);
  n.engine.step(200);
  const p=w.things.list.find(x=>x.kind==="peanut" && x.where!=="away");
  hands.add([{do:"take",hand:"left",thing:p.id}]);
  n.engine.step(180);
  const g=w.things.list.find(x=>x.id==="glass.Sal");
  const over=add(w.hands.left.wrist.p,add(sub(g.p,p.p),[0,.2,0]));
  lead([["left",over,60],["left",over,90]]);
  n.engine.step(90);hands.add([{do:"drop",hand:"left"}]);
  while(w.tick<2400){
    n.engine.step(1);
    if(w.things.happened.some(e=>e.what==="landed" && e.on==="glass.Sal"))console.log("glass",w.tick);
    if(w.men.Vince.action==="laugh")return save(n,"laugh",[8,20,44,80],w.men.Vince.actionSince);
  }
  throw Error("No physical laugh");
}
for(const play of [throwBall,laugh,raise])try{play();}catch(e){console.error(e);process.exitCode=1;}

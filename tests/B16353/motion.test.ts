import { expect, it } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { handsBench } from "../../src/hands/bench";
import { skinPoints } from "../../src/hands/grips";
import { add, sub, rot, qAxis, qConj, qMul } from "../../src/hands/math";
import { shownCurls } from "../../src/hands/skeleton";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { makeThing } from "../../src/scenes/table/things";
import head from "../../src/scenes/vince/built/head.json";
import { shopSystem } from "../../src/shop/system";

// A separate hands bench, then the resulting real grip at a local target.
// No claim about how near Vince can be reached from the chair.
for (const side of ["left","right"] as const) it("closure and held trigger / "+side,()=>{
  const b=handsBench({seed:37});
  const obj=b.table.put(b.world,"clippers",side==="left"?-.2:.2,.3);
  const source=scriptedHands(config,b.table.port,createRandom(37),[
    {do:"take",hand:side,thing:obj.id},{do:"wait",seconds:.5}
  ]);
  b.engine.setSource(source);
  const samples:{tick:number;blend:number;clearance:number}[]=[];
  let grip:Pose|undefined;
  // Distance to the actual 36 x 6 x 18 mm metal box after drawing scale,
  // less each finger sample's skin radius. Not a rendered mesh intersection.
  const mm=.17/103;
  for(let i=0;i<240&&!grip;i++){
    const world=b.tick(), h=world.hands[side], m=world.hands.more[side], g=m.thingInHand;
    if(!g||h.holds!==obj.id) continue;
    const curls=shownCurls(h.pinch,h.curl);
    let clearance=Infinity;
    for(let f=0;f<5;f++) for(const p of skinPoints(side,f,curls[f]!,m.around??0)){
      const [x,y,z]=rot(qConj(g.q),sub(p.at,g.p));
      const dx=Math.abs(x+1.5*mm)-18*mm, dy=Math.abs(y+.0165-9*mm)-3*mm, dz=Math.abs(z-.085+9*mm)-9*mm;
      clearance=Math.min(clearance,Math.hypot(Math.max(0,dx),Math.max(0,dy),Math.max(0,dz))-p.skin);
    }
    samples.push({tick:world.tick,blend:h.gripBlend,clearance});
    if(h.gripBlend===1) grip=g;
  }
  console.log("moving metal",JSON.stringify({side,samples,grip}));
  expect(samples.some(s=>s.blend<1)).toBe(true);
  expect(grip).toBeDefined();
  const held=grip!;
  const shop=shopSystem({config}), w=emptyWorld(config,37);
  const ctx={config,clock:clockNumbers(),random:createRandom(37)};
  shop.init(w,ctx);
  const e=shop.engine();
  e.buyDirect("clippers"); e.advanceTicks(10*config.clock.tickHz);
  w.tick=e.tick; e.syncWorld(w);
  const id=w.shop.bought[0]!.uid;
  const t=makeThing(w.things,"clippers",[0,1,0],{id,owner:"You",data:{bought:id}});
  t.heldBy=side; t.where="hand";
  Object.assign(w.hands[side],{holds:id,tracked:true,gripBlend:1});
  const p:Vec3=[-.6,1.28,0], half=head.halfM as Vec3;
  w.men.Vince.head=p;
  w.men.Vince.headDrawn={p,q:[0,0,0,1],halfM:half,radiusM:Math.min(...half)};
  const turn=qMul(qAxis([1,0,0],Math.PI/2),qConj(held.q));
  function frame(height:number,trigger:number){
    const m=w.hands.more[side];
    const wrist={p:sub(add(p,[0,half[1]+height,0]),rot(turn,held.p)),q:turn};
    const delta=sub(wrist.p,m.real.p);
    m.real=wrist; m.v=delta.map(v=>v*config.clock.tickHz) as Vec3;
    w.hands[side].wrist=wrist; m.thingInHand=held;
    t.p=add(wrist.p,rot(turn,held.p)); t.q=qMul(turn,held.q);
    m.thing={p:t.p,q:t.q};
    const input=stillInputs(w.tick,config);
    input.hands[side].tracked=true; input.hands[side].pinch=trigger;
    shop.step(w,input,w.tick,ctx); w.tick++;
  }
  frame(.15,0); frame(.15,1);
  for(let j=1;j<=30;j++) frame(.15-.004*j,1);
  for(let j=1;j<=30;j++) frame(.03+.004*j,1);
  const uses=shop.dispatchedEvents().filter(r=>r.event.startsWith("use.clippers."));
  const sound=w.sound.events.filter(r=>["clip.on","clip.cut"].includes(r.id)).map(r=>[r.id,r.action]);
  console.log("trigger held",JSON.stringify({side,uses,sound,hair:w.shop.hair}));
  expect(uses.map(r=>r.event)).toEqual(["use.clippers.hair.vince"]);
  expect(w.shop.hair.vinceHairCut).toBe(true);
  expect(sound.filter(r=>r[0]==="clip.cut").map(r=>r[1])).toEqual(["play","stop"]);
  shop.dispose();
});

import { expect,it } from "vitest";
import { config,clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld,stillInputs,type Vec3 } from "../../src/core/world";
import { add,sub,cross,norm,dot,rot,qAxis,scale,dist } from "../../src/hands/math";
import { makeThing } from "../../src/scenes/table/things";
import box from "../../src/scenes/vince/built/head.json";
import { hairAt } from "../../src/shop/clipzone";
import { CLIPPERS_BLADE_M,CLIPPERS_FACE_M } from "../../src/shop/hears";
import { shopSystem } from "../../src/shop/system";
import { saved } from "./poses";

// Reader-only microfixture. Translate the head-local pair rigidly to a
// stationary Vince; the shortest rotation preserves the saved centre and
// tooth midpoint. The unrecorded roll isn't an input to either point.
const [,centre,tip]=saved.find(r=>r[0]===1175)!;
const a=norm(CLIPPERS_FACE_M), b=norm(sub(tip,centre));
const q=qAxis(norm(cross(a,b)),Math.acos(dot(a,b)));
const half=box.halfM as Vec3;
const radius=(v:Vec3,pad=0)=>Math.hypot(...v.map((x,i)=>x/(half[i]+pad)));
const event="use.clippers.hair.vince";

for(const test of ["inward","outside","skin","off","standing","withdrawal","missing","unsettled"]) {
  it("Vince outside the centre gate: "+test,()=>{
    const shop=shopSystem({config}), w=emptyWorld(config,1987);
    const ctx={config,clock:clockNumbers(),random:createRandom(1987)};
    shop.init(w,ctx);
    const e=shop.engine();
    e.buyDirect("clippers"); e.advanceTicks(10*config.clock.tickHz);
    w.tick=e.tick; e.syncWorld(w);
    const id=w.shop.bought[0].uid;
    const p:Vec3=[-.815,1.33,0];
    w.men.Vince.head=p;
    w.men.Vince.headDrawn={p,q:[0,0,0,1],halfM:half,radiusM:half[0]};
    const t=makeThing(w.things,"clippers",[-.2,1,.4],{id,owner:"You",data:{bought:id}});
    t.heldBy="left"; t.where="hand"; t.q=q;
    Object.assign(w.hands.left,{holds:id,tracked:true,gripBlend:1});
    const more=w.hands.more.left;
    const step=(own:Vec3,pinch:number,v:Vec3,at=false,drift:Vec3=[0,0,0])=>{
      const input=stillInputs(w.tick,config);
      input.hands.left.tracked=true; input.hands.left.pinch=pinch;
      // In the two passive controls the head moves towards the teeth.
      w.men.Vince.head=w.men.Vince.headDrawn!.p=add(p,drift);
      t.p=add(w.men.Vince.head,own);
      more.thing=at && test==="missing"?null:{p:t.p,q};
      more.real.p=add(t.p,[-.08,0,0]); more.v=v;
      if(at && test==="unsettled") w.hands.left.gripBlend=.5;
      shop.step(w,input,w.tick,ctx); w.tick++;
    };
    const shift:Vec3=test==="outside"?[-.04,0,0]:test==="skin"?[0,-.09,.04]:[0,0,0];
    const at=add(centre,shift);
    const end=add(at,rot(q,CLIPPERS_FACE_M));
    expect(dist(end,add(tip,shift))).toBeLessThan(.000001);
    expect(radius(at,CLIPPERS_BLADE_M)).toBeGreaterThan(1);
    expect(radius(end)<=1).toBe(test!=="outside");
    expect(hairAt("Vince","hair",end,half)).toBe(test!=="skin");
    const before=add(at,[-.04,0,0]);
    const zero:Vec3=[0,0,0];
    for(const pinch of [0,test==="off"?0:1,0]) step(before,pinch,zero);
    const start=w.tick;
    const dx=test==="standing"?0:test==="withdrawal"?-.005:.005;
    const drift=(i:number):Vec3=>[(dx-.005)*i,0,0];
    for(let i=7;i>=0;i--) step(add(at,[-.005*i,0,0]),0,[dx*config.clock.tickHz,0,0],true,drift(8-i));
    step(at,0,zero,true,drift(8));
    for(let i=1;i<=8;i++) step(add(at,[-.005*i,0,0]),0,scale([1,0,0],-.005*config.clock.tickHz),true,drift(8));
    const uses=shop.dispatchedEvents().filter(r=>r.event.startsWith("use.clippers."));
    const loops=w.sound.events.filter(s=>s.id==="clip.cut").map(s=>s.action);
    console.log("reader",JSON.stringify({test,start,uses,loops,hair:w.shop.hair}));
    const yes=test==="inward";
    expect(uses.map(r=>r.event)).toEqual(yes?[event]:[]);
    expect(w.shop.hair.vinceHairCut).toBe(yes);
    expect(w.shop.hair.vinceHairMask).toBe(yes?2:undefined);
    expect(loops).toEqual(yes?["play","stop"]:[]);
    shop.dispose();
  });
}

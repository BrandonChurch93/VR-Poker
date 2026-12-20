import { expect, it } from "vitest";
import { Frustum, Matrix4, Vector3 } from "three";
import { clockNumbers, config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { emptyWorld, stillInputs, type EyePlane, type EyePlanes, type Inputs, type Pose, type StereoSample,
  type StereoView, type Vec3 } from "../../src/core/world";
import { tablePort } from "../../src/hands/table-port";
import { cashWhatOf } from "../../src/scenes/table/cashkept";
import { kindOf, qAxis } from "../../src/scenes/table/kinds";
import { bringBackStrays, homeOf } from "../../src/scenes/table/queries";
import { layAt, makeThing } from "../../src/scenes/table/things";

const floor: Vec3 = [-.4,.003,1.64];
const down: Pose = { p:[0,1.2,.9], q:qAxis([1,0,0],-Math.PI/2) };
const radius = Math.hypot(...kindOf("stack").size)/2;

// Synthetic off-axis cameras looking down. Independent near-player and far-player
// side slopes: bit 0 excludes floor (+Z); bit 1 excludes pile (-Z).
function eye(mask: number, x: number): EyePlanes {
  const plane = (a:number,b:number,c:number): EyePlane => {
    const l = Math.hypot(a,b,c);
    return [a/l,b/l,c/l,-(a*x+b*1.2+c*.9)/l];
  };
  return [plane(1,-3,0),plane(-1,-3,0),plane(0,mask&1?-.1:-3,-1),plane(0,mask&2?-.1:-3,1)];
}
const sample = (m:number): StereoSample => ({ head:structuredClone(down), left:eye(m,-.032), right:eye(m>>2,.032) });
const pair = (m=255): StereoView => ({ ...sample(m), tick:100, previous:sample(m>>4) });

function fixture(view: StereoView = pair(), p: Vec3 = floor) {
  const w = emptyWorld(config,1987,"live");
  const t = makeThing(w.things,"stack",[...p],{ owner:"You",where:"floor",data:{spot:"pile",pile:0,stackExit:0} });
  const h = homeOf(w.things,t)!;
  const preview = { ...t, data:{...t.data} };
  layAt(w.things,preview,...h.at,h.q);
  w.tick = view.tick;
  w.hands.head = structuredClone(view.head);
  const input: Inputs = { ...stillInputs(w.tick,config), head:structuredClone(view.head), stereoView:view };
  const sweep = () => {
    w.things.happened = [];
    return bringBackStrays(w.things,w.tick,clockNumbers(),"floor",w,input);
  };
  return { w,t,input,view,sweep,home:preview.p };
}

it("requires both endpoints in all four exclusions (all 256 visibility masks)", () => {
  for (let m=0;m<256;m++) {
    const {t,w,sweep,home} = fixture(pair(m));
    expect(sweep(),m.toString(2)).toEqual(m===255?[t.id]:[]);
    expect(t.p).toEqual(m===255?home:floor);
    expect(w.things.happened.map(e=>e.what)).toEqual(m===255?["landed"]:[]);
  }
});

it("missing current or previous eye fails closed for every one of 16 availability masks", () => {
  for (let m=0;m<16;m++) {
    const {view,t,sweep} = fixture();
    for (const [i,v] of [view,view.previous].entries()) {
      if (!(m & (1<<(2*i)))) Reflect.deleteProperty(v,"left");
      if (!(m & (2<<(2*i)))) Reflect.deleteProperty(v,"right");
    }
    expect(sweep(),m.toString(2)).toEqual(m===15?[t.id]:[]);
  }
});

it.each(["null","handover","desktopX","desktopY","stale","input","retagged","raw","world","missing",
  "badPrior","zeroQ","nan","infinite","nonunit","short","sparse","extra"] as const)(
  "rejects %s even when the old depth fallback would allow a landing", why => {
    const frame = pair();
    frame.head.q = qAxis([0,1,0],-Math.PI/2);
    const {input,w,sweep,t} = fixture(frame);
    const last = frame.previous.right;
    switch (why) {
      case "null": input.stereoView=null; break;
      case "handover": input.xrHandoverAt=w.tick; break;
      case "desktopX": input.desktopFovXDegrees=100; break;
      case "desktopY": input.desktopFovYDegrees=70; break;
      case "stale": frame.tick--; break;
      case "input": input.tick--; break;
      case "retagged": frame.tick--; input.tick--; break;
      case "raw": input.head.p[0]+=.01; break;
      case "world": w.hands.head.q=qAxis([0,1,0],-1.6); break;
      case "missing": Reflect.deleteProperty(frame,"previous"); break;
      case "badPrior": frame.previous.head.p[0]=NaN; break;
      case "zeroQ": frame.previous.head.q=[0,0,0,0]; break;
      case "nan": last[3][3]=NaN; break;
      case "infinite": last[0][3]=-Infinity; break;
      case "nonunit": last[1][0]*=2; break;
      case "short": last.pop(); break;
      case "sparse": Reflect.deleteProperty(last[0],0); break;
      case "extra": last.push(last[0]); break;
    }
    expect(sweep()).toEqual([]);
    expect(t.p).toEqual(floor);
    expect(w.things.happened).toEqual([]);
  });

it("centre outside, tangent and 0.1 µm beyond are not full reliable exclusions at either endpoint", () => {
  for (const where of ["floor","home"]) for (const residual of [-.01,0,1e-7,.0001]) {
    const {view,t,sweep,home}=fixture();
    const p=where==="floor"?floor:home;
    const plane=view.previous.left[where==="floor"?2:3];
    plane[3]=-radius-residual-plane[0]*p[0]-plane[1]*p[1]-plane[2]*p[2];
    expect(sweep(),where+":"+residual).toEqual(residual>.00001?[t.id]:[]);
  }
});

it("a real engine catch-up keeps the same last-drawn wide projection, then allows one unpriced landing", () => {
  const {w,t,view,input}=fixture(pair(15));
  const seen: [number,string,boolean,number][]=[];
  const engine=createEngine({seed:1987,mode:"live",source:{name:"controllers",at(tick){
    return {...input,tick,stereoView:{...view,tick}};
  }},systems:[{
    name:"floor-sweep",slot:"things",init(world){world.things=w.things;world.hands.head=w.hands.head;},
    step(world,i,tick,ctx) {
      world.things.happened=[];
      bringBackStrays(world.things,tick,ctx.clock,"floor",world,i);
      seen.push([tick,t.where,tablePort.keyPaymentAway!(world,1),world.things.happened.length]);
    },
  }]});
  expect(engine.follow(70)).toBe(4);
  expect(seen).toEqual([0,1,2,3].map(n=>[n,"floor",true,0]));
  view.previous=sample(15); // successful draw between callbacks, no change of head
  expect(engine.follow(34)).toBe(2);
  expect(seen.slice(4)).toEqual([[4,"table",true,1],[5,"table",false,0]]);
  expect(t.owner).toBe("You");
  expect(t.data.spot).toBe("pile");
  expect(engine.world.hands.moves).toEqual([]);
  console.log("catch-up",JSON.stringify(seen));
});

it("pending claim, held stack, path, gift, wrong owner and object blocking the actual landing still veto", () => {
  for (const why of ["pending","held","path","gift","other","obstacle"]) {
    const {w,t,input,sweep,home}=fixture();
    switch (why) {
      case "pending": input.hands.right.pendingPickup=t.id; break;
      case "held": w.hands.left.holds=t.id; break;
      case "path": t.data.path=true; break;
      case "gift": w.shop.spends.push({what:cashWhatOf(t.id),to:"Sal",stacks:1}); break;
      case "other": t.owner="Vince"; break;
      case "obstacle": makeThing(w.things,"whiskey_bottle",[home[0],.88,home[2]]); break;
    }
    sweep();
    expect(w.things.happened.filter(e=>e.what==="landed"),why).toEqual([]);
    expect(t.where,why).not.toBe("table");
  }
});

const sides = (clip: Matrix4): EyePlanes => {
  const {planes} = new Frustum().setFromProjectionMatrix(clip);
  const side = (i:number): EyePlane => [...planes[i].normal.toArray(),planes[i].constant];
  return [side(1),side(0),side(2),side(3)];
};

it("a level XR viewer uses its actual projection, not the desktop fallback or common caption cone", () => {
  function level(slope:number):StereoSample {
    const eyeAt = (x:number) => sides(new Matrix4().makePerspective(-slope,slope,slope,-slope,1,20)
      .multiply(new Matrix4().makeTranslation(-x,-1.2,-.9)));
    return { head:{p:[0,1.2,.9],q:[0,0,0,1]}, left:eyeAt(-.032),right:eyeAt(.032) };
  }
  const frame={...level(.2),tick:100,previous:level(2)};
  const {input,sweep,t}=fixture(frame);
  input.headsetField={fovXDegrees:10,fovYDegrees:10,minDepthM:.1};
  expect(sweep()).toEqual([]);
  frame.previous=level(.2);
  expect(sweep()).toEqual([t.id]);
});

it("B14944 frozen both-out projection clears even the actual supported home without the old depth veto", () => {
  // Frozen record t=1665, visit1.json blob d0f54cc7e488479d6c6594c35f060896cbfdba1d.
  // Two copies purposely model a stationary repeat, NOT a measurement of t=1664.
  const shot=(x:number,y:number) => sides(new Matrix4().fromArray([
    1.5,0,0,0,0,1,0,0,0,0,-1.0002000331878662,-1,0,0,-.20002000033855438,0,
  ]).multiply(new Matrix4().fromArray([
    .9593237042427063,-.06656790524721146,-.27434781193733215,0,
    .14561918377876282,.9492233991622925,.27887266874313354,0,
    .24185341596603394,-.30747947096824646,.9203060865402222,0,
    x,y,-1.1629226207733154,1,
  ])));
  const now:StereoSample={
    head:{p:[0,1.2,.9],q:[-.1498284,-.131903,.0542194,.9783728]},
    left:shot(-.360911101102829,-.8623365759849548),
    right:shot(-.42391109466552734,-.8623366951942444),
  };
  const {w,t,sweep}=fixture({...now,tick:1664,previous:structuredClone(now)},[-.3091666848401689,.003,1.4932073061113085]);
  const h=homeOf(w.things,t)!;
  for(let n=0;n<6;n++) {
    const base=makeThing(w.things,"stack",[0,1,0],{owner:"You",data:{spot:"pile",pile:0}});
    layAt(w.things,base,...h.at,h.q);
  }
  expect(sweep()).toEqual([t.id]);
  expect(t.p[1]).toBeCloseTo(.779,9);
  const point=new Vector3(...t.p);
  const margins=[now.left,now.right].map(eye=>-Math.min(...eye.map(([x,y,z,d])=>new Vector3(x,y,z).dot(point)+d))-radius);
  expect(margins[0]).toBeCloseTo(.007009,6);
  expect(margins[1]).toBeCloseTo(.059428,6);
  console.log("stationary projection",JSON.stringify({margins,home:t.p}));
});

// Table contract only. Supplied floor rests and eye projections; no throws or game clock.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, stillInputs, type EyePlanes, type Pose, type StereoSample, type Vec3 } from "../../src/core/world";
import { kindOf, qAxis, qMul, qTurn } from "../../src/scenes/table/kinds";
import { placeOf, TABLE } from "../../src/scenes/table/layout";
import { bringBackStrays, homeOf } from "../../src/scenes/table/queries";
import { halfOf, makeThing } from "../../src/scenes/table/things";
import { restoreUnseen } from "../../src/scenes/table/hidden-cash";

const pose = (pitch: number, yaw = 0, x = 0): Pose => ({
  p: [x, 1.2, .9], q: qMul(qAxis([0,1,0], yaw), qAxis([1,0,0], pitch)),
});
const up = pose(1.32), side = pose(0, -Math.PI/2, -.44);
const look = { floor: pose(-.35, Math.PI), home: pose(-.21) };
// Inward side, top and bottom planes about each eye. Vary the lower edge
// independently: the centre lies above the wide edge but below the narrow one.
function sample(head: Pose, visible?: "left" | "right"): StereoSample {
  const eye = (which: "left" | "right"): EyePlanes => {
    const offset = qTurn(head.q, [which === "left" ? -.032 : .032, 0, 0]);
    const plane = (n: Vec3): EyePlanes[0] => {
      const v = qTurn(head.q, n);
      return [...v, -v.reduce((s,a,i) => s + a*(head.p[i]+offset[i]), 0)];
    };
    const a = visible === which ? 1.02 : .12;
    const h = Math.SQRT1_2;
    return [plane([h,0,-h]),plane([-h,0,-h]),plane([0,-h,-h]),plane([0,Math.cos(a),-Math.sin(a)])];
  };
  return { head, left: eye("left"), right: eye("right") };
}

for (const kind of ["house_card", "ranking_card", "stack"] as const) {
  function setup(head = up) {
    const world = emptyWorld(config,1987,"live"), inputs = stillInputs(world.tick,config);
    world.hands.head = inputs.head = head;
    const part = kind === "stack" ? null : placeOf(kind).parts[0];
    const floor: Vec3 = [.22,kindOf(kind).size[1]/2,1.8714555];
    const t = makeThing(world.things,kind,floor,{
      id: part ? kind : "stack.You.0", owner:"You", where:"floor",
      data: part ? {homeX:part.at[0],homeZ:part.at[1],homeYaw:part.yaw} : {spot:"pile",pile:0},
    });
    const home = homeOf(world.things,t)!;
    const target: Vec3 = [home.at[0],TABLE.feltY+halfOf(t),home.at[1]];
    const xr = (previous = sample(head), current = sample(head)) =>
      inputs.stereoView = {...current, previous, tick:world.tick};
    const desktop = (previous: Pose) => {
      inputs.desktopFovXDegrees = 90; inputs.desktopFovYDegrees = 70;
      inputs.desktopView = {tick:world.tick,previous:{head:previous,fovXDegrees:90,fovYDegrees:70}};
    };
    function check(back: boolean) {
      const n = world.things.list.length;
      // Same frame facts and rear floor position for the existing stack helper.
      const result = kind === "stack" ? restoreUnseen(world,inputs,t,home) :
        bringBackStrays(world.things,world.tick,clockNumbers(),"floor",undefined,{world,inputs});
      expect(result).toEqual(kind === "stack" ? back : back ? [t.id] : []);
      expect(world.things.list).toHaveLength(n);
      expect(world.things.list[0]).toBe(t);
      expect([t.owner,t.where,t.heldBy,t.asleep]).toEqual(["You",back?"table":"floor",null,true]);
      expect(t.p).toEqual(back ? target : floor);
      expect(world.things.happened.map(e=>[e.what,e.id])).toEqual(kind==="stack" && back ? [["landed",t.id]] : []);
    }
    return {world,inputs,t,floor,target,xr,desktop,check};
  }
  for (const end of ["home","floor"] as const) {
    for (const eye of ["left","right"] as const) {
      for (const when of ["previous","current"] as const) {
        it(`${kind} waits for ${when} ${eye} seeing ${end}`,()=>{
          const seen = sample(look[end],eye);
          const f = setup(when==="previous" ? up : look[end]);
          if (when==="previous") f.xr(seen); else f.xr(sample(up),seen);
          f.check(false);
        });
      }
    }
    it(`${kind} desktop waits for submitted ${end}`,()=>{
      const f = setup(); f.desktop(look[end]); f.check(false);
    });
  }
  for (const camera of ["xr","desktop"] as const) {
    it(`${kind} ${camera}: both spheres in front but entirely outside both frames`,()=>{
      const f = setup(side);
      for (const p of [f.floor,f.target]) {
        const radius = Math.hypot(...kindOf(kind).size)/2;
        const depth = p[0]-side.p[0];
        expect(depth).toBeGreaterThan(radius);
        expect((Math.abs(p[2]-side.p[2])-depth)*Math.SQRT1_2 > radius ||
          (side.p[1]-p[1])*Math.cos(.62)-depth*Math.sin(.62) > radius).toBe(true);
      }
      if (camera==="xr") f.xr(); else f.desktop(side);
      f.check(true);
    });
  }
  for (const bad of ["xr-null","desktop-null","plane","stale","desktop-angle","handover","gap"]) {
    it(`${kind} waits on ${bad}`,()=>{
      const f = setup(), v = f.xr();
      if (bad==="xr-null") f.inputs.stereoView=null;
      if (bad==="desktop-null" || bad==="desktop-angle") {
        delete f.inputs.stereoView;
        f.desktop(up);
        if (bad==="desktop-null") f.inputs.desktopView=null;
        else f.inputs.desktopView!.previous.fovYDegrees=NaN;
      }
      if (bad==="plane") v.previous.right[3]=[0,0,0,-10];
      if (bad==="stale") v.tick++;
      if (bad==="handover") f.inputs.xrHandoverAt=0;
      if (bad==="gap") { f.inputs.xrViewerGap=true; f.inputs.stereoView=null; }
      f.check(false);
    });
  }
  it(`${kind} legacy missing projection keeps depth rule`,()=>{
    setup(look.home).check(false); setup().check(true);
  });
  if (kind==="stack") continue;
  for (const guard of ["held","input","support","duplicate","viewer-gap"]) {
    it(`${kind} preserves ${guard} veto`,()=>{
      const f = setup(); f.xr();
      if (guard==="held") f.world.hands.left.holds=f.t.id;
      if (guard==="input") f.inputs.hands.right.holds=f.t.id;
      if (guard==="support") makeThing(f.world.things,"stack",f.target);
      if (guard==="duplicate") makeThing(f.world.things,kind,[0,1,0],{id:f.t.id});
      if (guard==="viewer-gap") f.inputs.xrViewerGap=true;
      f.check(false);
    });
  }
}

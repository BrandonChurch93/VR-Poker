// Seed 1987 night.later, second pot for Donnie. The world has landed the stacks
// but Sal still carries them. Keep the captured stamp, heap and resting poses.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Thing, Vec3, World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { drawnOnMove, stampPotShoulder, stepsOnMove } from "../src/scenes/table/onmove";
import { landingTickOf, placeOnMove, stampMove, STEPS } from "../src/scenes/table/handsteps";
import { qLying } from "../src/scenes/table/kinds";
import { drawnThings } from "../src/shop/things";

const pieces: [string, Vec3, number, Vec3, number][] = [
  ["stack.You.12",[0.05837,0.779,-0.05761],1.83525,[0.33274603337189185,0.767,0.07208903785375878],1.590379264583115],
  ["stack.Donnie.14",[0.05837,0.773,-0.05761],1.83525,[0.40792441373411564,0.767,0.08197660956904293],1.6486382153823604],
  ["stack.Donnie.9",[0.05837,0.767,-0.05761],1.83525,[0.33063239612997114,0.773,0.07311861016309724],1.607878650618021],
  ["stack.You.9",[-0.0560255,0.767,0.0662634],-2.8719187566021183,[0.40854698302736503,0.773,0.08550122474413366],1.6432421267225972],
  ["stack.Donnie.8",[0.05837,0.761,-0.05761],1.83525,[0.3331735727461055,0.779,0.07150927563710138],1.534247511872325],
  ["stack.You.6",[0.0274107,0.761,0.0611905],-2.965666719468812,[0.4095241824544276,0.779,0.08562126584395024],1.603798900508099],
  ["stack.Vince.14",[0.05837,0.755,-0.05761],1.83525,[0.3314805735931732,0.785,0.07526684057991952],1.5366696861062683],
  ["stack.You.8",[-0.0560255,0.755,0.0662634],-2.8719187566021183,[0.40993183536338457,0.785,0.08463587844908256],1.6506136360026529],
  ["stack.Donnie.11",[0.05837,0.749,-0.05761],1.83525,[0.33084888525027784,0.791,0.07325296646589413],1.5659171003524701],
  ["stack.You.11",[-0.0560255,0.749,0.0662634],-2.8719187566021183,[0.40703475019987667,0.791,0.08165278661577031],1.6299427646405626],
  ["stack.Donnie.10",[-0.03519,0.743,-0.07208],3.13885,[0.3313675590878938,0.797,0.0761101411697741],1.5442141642284137],
  ["stack.Sal.14",[0.06821,0.743,-0.04774],1.53275,[0.4090023998763591,0.797,0.0817660808575159],1.611209999044203],
  ["stack.Vince.12",[0.03457,0.743,0.05918],0.03842000000000003,[0.3316030737599358,0.803,0.0759178520301357],1.5697766245019178],
];
type Pose = { p: Vec3; yaw: number };
const distance = (p: Vec3, q: Vec3) => Math.hypot(p[0]-q[0], p[1]-q[1], p[2]-q[2]);
// Flat 134 x 6 x 63 mm box against the 78 x 85 mm standing cylinder.
// Midpoint clearance must exceed a bound on every corner's travel over
// either half interval. Subdivide what remains; unresolved means failure.
const clear = (a: Pose, b: Pose, glass: Vec3, depth = 0): boolean => {
  const turn = Math.atan2(Math.sin(b.yaw-a.yaw), Math.cos(b.yaw-a.yaw));
  const m: Pose = { p: a.p.map((v,i)=>(v+b.p[i]!)/2) as Vec3, yaw: a.yaw + turn/2 };
  const x = glass[0]-m.p[0], z = glass[2]-m.p[2], c = Math.cos(m.yaw), s = Math.sin(m.yaw);
  const side = Math.hypot(Math.max(0,Math.abs(x*c-z*s)-.067), Math.max(0,Math.abs(x*s+z*c)-.0315))-.039;
  const gap = Math.max(side, Math.abs(m.p[1]-glass[1])-.0455);
  if (gap > (distance(a.p,b.p) + Math.hypot(.067,.0315)*Math.abs(turn))/2 + 1e-9) return true;
  return gap > 0 && depth < 18 && clear(a,m,glass,depth+1) && clear(m,b,glass,depth+1);
};
for (const tier of ["rough", "film"] as const) it(tier + ": Sal's pot clears a standing bought drink together even between ticks", async () => {
  const seated = await seatThree(tier);
  const off = registerSalHandSteps(seated.men.Sal as never, config);
  try {
    for (const [x,z] of [[.22,.13],[.22,.125],[.22,.135],[.215,.13],[.225,.13],[.205,.13],[.22,.12],[.24,.125],[.24,.12]] as const) {
      const glass: Thing = {id:"bought.1",kind:"glass",p:[x,.7825,z],q:[0,0,0,1],v:[0,0,0],w:[0,0,0],asleep:true,heldBy:null,where:"table",owner:"You",data:{bought:"bought.1",item:"glass",fill:.5}};
      const cash: Thing[] = pieces.map(([id,[mvFx,mvFy,mvFz],fromYaw,p,toYaw],mvNth) => ({
        ...glass,id,kind:"stack",owner:"Donnie",p,q:qLying(toYaw,true),
        data:{spot:"pile",path:false,fromYaw,toYaw,mvSeat:"Sal",mvKind:"pot",mvFirst:17386,mvNth,mvOf:13,mvFx,mvFy,mvFz,mvTx:.05837,mvTy:.779,mvTz:-.05761,
          mvAction:"push the pot",mvVariant:1,mvSince:17388,mvUntil:17524,mvArgs:'["Donnie"]',mvKnown:17388,mvCut:null},
      }));
      const list = [...cash,glass];
      const world = {things:{list},tick:17456} as World;
      // Same upright obstruction without the bought stamp: every stack has
      // exactly one shared horizontal displacement relative to this path.
      const ordinary = structuredClone(world);
      delete ordinary.things.list.at(-1)!.data.bought;
      if (x === .22 && z === .13) {
        for (const alter of [
          (a: Thing[]) => { a[12]!.heldBy = "left"; },
          (a: Thing[]) => { a[12]!.data.mvSince = 17389; },
          (a: Thing[]) => { a[12]!.data.mvCut = 17455; },
          (a: Thing[]) => { a.splice(12,1); },
          (a: Thing[]) => { a[13]!.data.tip = true; },
          (a: Thing[]) => { a[13]!.heldBy = "right"; a[13]!.where = "hand"; },
        ]) {
          const control = structuredClone(world);
          alter(control.things.list);
          stampPotShoulder(control,17456);
          expect(control.things.list.some(t=>t.data.mvShoulderM)).toBe(false);
        }
      }
      stampPotShoulder(world,17455);
      expect(cash.some(t=>t.data.mvShoulderAt)).toBe(false);
      stampPotShoulder(world,17456);
      expect(cash.every(t=>t.data.mvShoulderAt === 17456 && !!t.data.mvShoulderM)).toBe(true);
      const original = structuredClone(list);
      const offsets = new Map<number,Vec3>();
      const hits: string[] = [];
      for (const t of cash) {
        const on = stepsOnMove(list,t)!;
        expect([on.move.kind,on.steps.touch,on.steps.letGo]).toEqual(["pot",17432,17456]);
        const last = landingTickOf(on.move,on.steps,config.clock.tickHz);
        let prev: Pose | undefined;
        for (let tick = on.steps.letGo; tick <= last; tick++) {
          world.tick = tick;
          const d = drawnOnMove(world,t,tick);
          expect(d?.hidden).not.toBe(true);
          const p = d?.p ?? t.p, q = d?.q ?? t.q;
          ordinary.tick = tick;
          const other = ordinary.things.list.find(a=>a.id===t.id)!;
          const was = drawnOnMove(ordinary,other,tick);
          expect(d?.part).toBe(was?.part);
          expect(q).toEqual(was?.q ?? other.q);
          const diff = p.map((v,i)=>v-(was?.p ?? other.p)[i]!) as Vec3;
          expect(diff[1]).toBe(0);
          if (!offsets.has(tick)) offsets.set(tick,diff);
          expect(distance(diff,offsets.get(tick)!)).toBeLessThan(1e-10);
          expect(Math.hypot(q[0],q[2])).toBe(0);
          if (tick === on.steps.letGo) {
            expect(d?.part).toBe("rides");
            expect(p).toEqual(placeOnMove(on.move,on.steps,tick,config.clock.tickHz).p);
          } else if (tick < last) expect(d?.part).toBe("goes");
          else expect(p).toEqual(t.p);
          const pose = {p,yaw:2*Math.atan2(q[1],q[3])};
          if (prev) {
            expect(distance(prev.p,p)).toBeLessThanOrEqual(STEPS.stepMostM+1e-9);
            if (!clear(prev,pose,drawnThings(list)[0]!.p)) hits.push(t.id+" to "+tick);
          }
          prev=pose;
        }
      }
      expect(list).toEqual(original);
      expect(hits).toEqual([]);
      if (x === .22 && z === .13) {
        // Seek back and forth after the purchase or a sibling leaves. The
        // remaining stacks still take the bend with no drawing history.
        for (const takeGlass of [true,false]) {
          const changed = structuredClone(world);
          const gone = changed.things.list[takeGlass ? 13 : 12]!;
          gone.where = "hand";
          gone.heldBy = "right";
          gone.p = [.3,.92,.4];
          // Removing a sibling can also lower the existing vertical
          // clearance over its pile. Compare to that same shorter pile.
          const plain = structuredClone(changed);
          for (const t of plain.things.list) delete t.data.mvShoulderAt;
          for (const tick of [17460,17459,17457,17463,17458,17461,17462,17460]) {
            world.tick = changed.tick = plain.tick = tick;
            stampPotShoulder(changed,tick);
            for (let i=0;i<12;i++) {
              const t = changed.things.list[i]!;
              const d = drawnOnMove(changed,t,tick);
              if (takeGlass) expect(d?.p).toEqual(drawnOnMove(world,cash[i]!,tick)?.p);
              else {
                const base = drawnOnMove(plain,plain.things.list[i]!,tick)!;
                expect(distance(d!.p,base.p.map((v,j)=>v+offsets.get(tick)![j]!) as Vec3)).toBeLessThan(1e-10);
              }
              expect(drawnOnMove(changed,t,tick)).toEqual(d);
            }
          }
        }
        stampMove(cash[0]!,{seat:"Sal",kind:"pot",nth:0,of:1},17530);
        expect(Object.keys(cash[0]!.data).some(k=>k.startsWith("mvShoulder"))).toBe(false);
      }
    }
  } finally { off(); seated.leave(); }
}, 90000);

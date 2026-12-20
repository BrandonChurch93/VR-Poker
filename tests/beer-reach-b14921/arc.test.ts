// B14921. Retain the original Sal mouse setup and timing, not its hearing
// radius assertion. One supplied beer order. No supplied grab, aim or pour.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { HandSide, Pose, Vec3, World } from "../../src/core/world";
import { add, dist, norm, qSafe, rot, scale, sub, toLocal } from "../../src/hands/math";
import { SLEEVE, shoulderOf } from "../../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo } from "../../src/hands/sources/mouse";
import { kindOf } from "../../src/scenes/table/kinds";
import { POUR, mouthPointOf } from "../../src/scenes/table/pour";
import { SIM, groundYAt } from "../../src/scenes/table/things";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
/** The most a wrist may go in one tick (the lead's B1455, 2). */
const STEP_MOST_M = 0.055;
type Man = "Sal" | "Vince" | "Donnie";
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;

/** A night in which the mouse buys `item` by a press, leans (E) to take what Sal served, and sits back with it. */
const served = (item: string) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  night.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      if (n === 30) i.presses.push(`shop.buy:${item}`);
      n++;
      return i;
    },
  });
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  expect(id, `the ${item} is served`).not.toBeNull();
  /** The wrist from its leaned shoulder at its most, the largest step of a wrist in a tick: both hands, every tick from here. */
  const read = { wristMost: 0, stepMost: 0 };
  const last: Record<HandSide, Vec3 | null> = { left: null, right: null };
  let watch = false;
  let record: ((tick:number, heads:Head[])=>void) | undefined;
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      const tick = world.tick;
      const heads = record ? predicted(world) : [];
      night.engine.step(1);
      record?.(tick, heads);
      if (!watch) continue;
      const head = world.hands.head.p;
      for (const side of ["left", "right"] as const) {
        const S = shoulderOf(side, config);
        const p = world.hands[side].wrist.p;
        read.wristMost = Math.max(read.wristMost, dist(p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]));
        const was = last[side];
        if (was) read.stepMost = Math.max(read.stepMost, dist(p, was));
        last[side] = [p[0], p[1], p[2]];
      }
    }
  };
  let x = 0;
  let y = -0.2;
  const point = (to: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([to[0], to[1], to[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((s[0] - x0) * i) / ticks;
      y = y0 + ((s[1] - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const down = () => mouse.push(world.tick, { type: "down" });
  const up = () => mouse.push(world.tick, { type: "up" });
  const holder = (thing: string): HandSide | null => (world.hands.right.holds === thing ? "right" : world.hands.left.holds === thing ? "left" : null);
  const at = (thing: string) => world.things.list.find((t) => t.id === thing);
  // the pointer on what Sal served, E, a press takes it, E up: he sits back with it
  step(120);
  point(at(id!)!.p, 24);
  step(10);
  key("lean", true);
  step(60);
  point(at(id!)!.p, 18);
  step(10);
  point(at(id!)!.p, 6);
  step(10);
  down();
  for (let i = 0; i < 120 && holder(id!) === null; i++) step(1);
  expect(holder(id!), "a hand took it").not.toBeNull();
  key("lean", false);
  step(90);
  watch = true;
  const headOf = (man: Man): Vec3 => {
    const p = world.men[man]!.headDrawn!.p;
    return [p[0], p[1], p[2]];
  };

  return { world, id:id!, step, point, key, holder, at, headOf, read, night,
    observe(fn:typeof record) { record = fn; }, xy:()=>[x,y], mouseScreen:(p:Vec3)=>mouse.screenOf(p) };
};

type Head = Pose & { name:Man; half:Vec3 };
// TABLE sees the previous men's slice with the next pose, not the
// post-contact flinch. Copy before stepping, never write to the world.
function predicted(w:World):Head[] {
  return (["Sal","Vince","Donnie"] as const).map(name=>{
    const h=w.men[name].headDrawn!, pose=h.next??h;
    return {name, p:[...pose.p], q:qSafe(pose.q), half:[...h.halfM]};
  });
}

const radius = (h:Head, p:Vec3) => Math.hypot(...toLocal(h,p).map((x,i)=>x/h.half[i]));
// Independent continuous parabola, not TABLE's 12 straight chords. Scan
// every <=0.15 ms then bisect the earliest entry for each drawn head.
function arc(mouth:Vec3, axis:Vec3, heads:Head[]) {
  const speed=Math.sqrt(2*SIM.gravity*kindOf("beer_bottle").size[1]);
  const v=scale([axis[0],Math.min(axis[1],0),axis[2]],speed);
  const rate=Math.hypot(v[0],v[2]), stop=Math.min(.15,.22/rate);
  const point=(t:number):Vec3=>add(mouth,[v[0]*t,v[1]*t-SIM.gravity*t*t/2,v[2]*t]);
  let first: {man:Man; seconds:number; at:Vec3; horizontal:number}|null=null;
  for (const h of heads) {
    for (let i=0;i<=1024;i++) {
      let hi=stop*i/1024;
      if (radius(h,point(hi))>1) continue;
      let lo=Math.max(0,stop*(i-1)/1024);
      for(let j=0;j<28;j++) {
        const mid=(lo+hi)/2;
        if(radius(h,point(mid))>1) lo=mid; else hi=mid;
      }
      const at=point(hi);
      if ((!first || hi<first.seconds) && at[1]>groundYAt(at[0],at[2]))
        first={man:h.name,seconds:hi,at,horizontal:rate*hi};
      break;
    }
  }
  return {v,first,stop,point,rate};
}

beforeAll(async()=>{await readTheList();});

it.each(["directed","away","seated"])("mouse beer: %s, measured from the lip", mode=>{
  const n=served("beer"), w=n.world, t=n.at(n.id)!, side=n.holder(n.id)!;
  const lean=mode!=="seated";
  const target=():Vec3=>mode==="away"?[-.37,.79,.08]:n.headOf("Sal");
  const aimed=n.point(target(),20);
  n.step(10);
  if (lean) n.key("lean",true);
  for(let i=0;i<120;i+=5) n.point(target(),5)||n.step(5);
  const tipped=w.tick;
  const headBefore=n.headOf("Sal"), startCenter=dist(t.p,headBefore);
  const samples: {tick:number; center:number; projected:number; mouth:number; lean:number;
    arm:number; step:number; turn:number; pointer:number[]; pos:Vec3; rim:Vec3; axis:Vec3; sal:Head}[]=[];
  const flow: {tick:number; who:unknown; wet:unknown; litres:number; spill:boolean;
    point:Vec3|null; duration:number; range:number; drop:number; cosine:number;
    exact:ReturnType<typeof arc>["first"]; error:number; surface:number; flightError:number; velocity:Vec3}[]=[];
  let last:Vec3=[...w.hands[side].wrist.p], onScreen=0, maxPointerError=0;
  const baseQ=[...w.hands.head.q];
  n.observe((tick,heads)=>{
    const sal=heads[0], rim=mouthPointOf(t), axis=rot(qSafe(t.q),[0,1,0]);
    const h=w.hands[side], wrist=h.wrist.p, leanVec=sub(w.hands.head.p,seatHead);
    if (h.holds!==n.id || t.heldBy!==side || t.where!=="hand") throw Error("lost grip at "+tick);
    const low=norm([axis[0]*axis[1],axis[1]*axis[1]-1,axis[2]*axis[1]]);
    if(Math.hypot(axis[0],axis[2])>1e-6)
      expect(dist(rim,add(t.p,add(scale(axis,.115),scale(low,POUR.mouthM.beer_bottle!))))).toBeLessThan(1e-6);
    samples.push({tick,center:dist(t.p,n.headOf("Sal")),projected:dist(t.p,sal.p),mouth:dist(rim,sal.p),
      arm:dist(wrist,add(shoulderOf(side,config),leanVec)),step:dist(last,wrist),lean:dist(seatHead,w.hands.head.p),
      turn:Math.hypot(...w.hands.head.q.map((v,i)=>v-baseQ[i])),pointer:n.xy(),pos:[...t.p],rim,axis,sal});
    last=[...wrist];
    if(t.data.pourTick!==tick) return;
    const a=arc(rim,axis,heads), d=t.data;
    const point:Vec3|null=d.deliveryMan?[Number(d.deliveryX),Number(d.deliveryY),Number(d.deliveryZ)]:null;
    const range=point?Math.hypot(point[0]-rim[0],point[2]-rim[2]):0;
    const duration=range/a.rate, to=sub(sal.p,rim);
    const cosine=(to[0]*axis[0]+to[2]*axis[2])/(Math.hypot(to[0],to[2])*Math.hypot(axis[0],axis[2]));
    expect(d.deliveryTick).toBe(tick);
    flow.push({tick,who:d.deliveryMan,litres:Number(d.deliveryL),wet:d.wetTick===tick?d.wetOn:null,
      spill:w.things.happened.some(r=>r.what==="spill" && r.id===n.id),
      point, duration, range, drop:point?Number(d.deliveryDrop):0, cosine, exact:a.first, velocity:a.v,
      error:point&&a.first?dist(a.first.at,point):0, surface:point?radius(sal,point):0,
      flightError:point?dist(a.point(duration),point):0});
  });
  n.key("tip",true);
  for(let i=0;i<60;i++){
    const p=target(), screen=n.mouseScreen(p);
    if(n.point(p,1)){
      onScreen++;
      const [x,y]=n.xy();
      maxPointerError=Math.max(maxPointerError,Math.hypot(x-screen![0],y-screen![1]));
    } else n.step(1);
  }
  n.key("tip",false);
  n.step(40);
  if(lean) n.key("lean",false);
  n.step(90);
  const hit=flow.filter(f=>f.who==="Sal"), first=hit[0];
  const closest=(rows:typeof samples)=>rows.reduce((a,b)=>a.center<b.center?a:b);
  const drinks=n.night.set.shop.dispatchedEvents().filter(e=>e.event.startsWith("hands.drink."));
  console.log("result",JSON.stringify({mode,side,tipped,aimed,onScreen,maxPointerError,startCenter,
    wrist:n.read,turn:Math.max(...samples.map(s=>s.turn)),tipMin:closest(samples.slice(0,60)),
    laterMin:closest(samples.slice(60)),nearest:closest(samples),flow:flow.length,hits:hit.length,
    wet:flow.filter(f=>f.wet).length,litres:hit.reduce((sum,f)=>sum+f.litres,0),first,
    posture:samples.find(s=>s.tick===first?.tick),drinks}));
  console.log("trajectory",JSON.stringify({mode,samples,flow}));
  expect(aimed).toBe(true);
  expect(onScreen).toBe(60);
  expect(maxPointerError).toBeLessThan(1e-9);
  expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M+1e-6);
  expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M+1e-9);
  expect(flow.length).toBeGreaterThan(0);
  for (const f of flow) {
    expect(f.who,"predicted first entry at "+f.tick).toBe(f.exact?.man??"");
    if (f.point) {
      expect(f.litres).toBeGreaterThan(0);
      expect(f.range).toBeLessThanOrEqual(.220001);
      expect(f.duration).toBeLessThanOrEqual(.150001);
      expect(f.flightError).toBeLessThan(1e-6);
      expect(f.error).toBeLessThan(.002);
      expect(Math.abs(f.surface-1)).toBeLessThan(.003);
      expect(f.wet).toBeNull();
    } else expect(f.litres).toBe(0);
  }
  if(mode==="directed"){
    expect(hit.length).toBeGreaterThan(0);
    expect(first.cosine).toBeGreaterThan(.99);
    expect(drinks).toMatchObject([{event:"hands.drink.sal",raisedTick:first.tick}]);
  } else {
    expect(hit).toEqual([]);
    expect(drinks).toEqual([]);
  }
},120_000);

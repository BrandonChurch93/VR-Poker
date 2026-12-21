// B16995's Sal path with a second paid hand. No uses pressed, no contact injection.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { InputSource, Vec3 } from "../../src/core/world";
import { add, qConj, rot, sub } from "../../src/hands/math";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import map from "../../src/shop/hairmap.json";

for (const mode of ["drop", "switch", "other", "stay", "off", "down"] as const)
it("two hands, interruption: " + mode, () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const { engine } = night, w = engine.world;
  const source = scriptedHands(config, tablePort, engine.ctx.random, []);

  let card = "", path: Vec3[] = [], k = 0, lap = false, edge = -1;
  const input: InputSource & { gripBlend: number } = {
    name: "scripted", gripBlend: 1,
    at(tick, world) {
      const frame = source.at(tick, world);
      if (card) { frame.presses.push("shop.buy:"+card); card = ""; }
      if (k < path.length) {
        const {left,right} = frame.hands;
        right.wrist = {p:path[k]!,q:right.wrist.q};
        const press = edge >= 0 && tick >= edge && tick < edge+10;
        if ((lap && k >= 35 && k < 45 && mode !== "off") || (press && mode === "switch")) right.pinch = 1;
        if (press && mode !== "other") left.pinch = 1;
        for (const side of ["left","right"] as const) {
          const h = frame.hands[side];
          h.joints = jointsOf(side,h.wrist,h.pinch,h.curl);
        }
        k++;
      }
      return frame;
    },
  };
  night.setSource(input);
  const lead = (places: Vec3[]) => {
    k = 0; path = [];
    let a = w.hands.more.right.real!.p;
    for (const b of places) {
      for (let i = 1; i <= 30; i++)
        path.push(a.map((v, j) => v + (b[j]! - v) * i / 30) as Vec3);
      a = b;
    }
  };
  engine.step(30);

  function take(item: string, side: "left"|"right", id: string) {
    card = item;
    for (let i=0;i<2400 && !w.things.list.find(t => t.id===id && t.asleep);i++) engine.step(1);
    expect(w.things.list.find(t => t.id===id)).toMatchObject({asleep:true,kind:item});
    engine.step(120);
    source.add([{do:"take",hand:side,thing:id}]);
    engine.step(150);
    expect(w.hands[side].holds).toBe(id);
  }
  take("clippers","right","bought.1");
  take("tonic","left","bought.2");
  const holds = () => [w.hands.right.holds,w.hands.left.holds];
  expect(holds()).toEqual(["bought.1","bought.2"]);
  const me = w.hands.head.p, home = w.hands.right.wrist.p;
  const low = add(me, [.15, -.3, -.3]);
  lap = true;
  lead([low, low, home]);
  engine.step(100);

  const on = w.tick-65;
  lap = false;
  const h = w.men.Sal.headDrawn!, half = h.halfM;
  const toRoom = (p: Vec3) => add(h.p, rot(h.q, p));
  const distance = (x: number) => Math.hypot(...sub(toRoom([x, 0, 0]), w.hands.head.p));
  const sign = mode !== "down" || distance(.3) <= distance(-.3) ? 1 : -1;
  const arc = (deg: number, pad = .02): Vec3 => {
    const a = deg * Math.PI / 180, r = 135 * Math.PI / 180;
    return [sign * (half[0] + pad) * Math.cos(a) * Math.sin(r),
      (half[1] + pad) * Math.sin(a), (half[2] + pad) * Math.cos(a) * Math.cos(r)];
  };

  const up = Math.asin(.08 / half[1]) * 180 / Math.PI;
  const points: Vec3[] = mode === "down"
    ? [[0,half[1]+.3,0], ...[90,75,60,45,30,15].map(d => arc(d)), arc(15,.3)]
    : [arc(up,.3), arc(up,0), ...[35,50,65,80,90].map(d => arc(d)), [0,half[1]+.3,0]];
  const m = w.hands.more.right;
  const offset = sub(m.thing!.p,m.real!.p), back = w.hands.right.wrist.p;
  lead([...points.map(p => sub(toRoom(p),offset)), back, back]);

  const start = w.tick;
  const times = (id:string,action="play") => w.sound.events.filter(e=>e.id===id && e.action===action).map(e=>e.tick);
  let changed = -1, grey = 0;
  for (let i=0;i<path.length;i++) {
    engine.step(1);
    if (edge < 0 && (times("clip.cut").length || mode==="off" && i===169)) {
      edge = w.tick;
      expect(holds()).toEqual(["bought.1","bought.2"]);
      const tool = w.things.list.find(t => t.id==="bought.1")!;
      const head = w.men.Sal.headDrawn!;
      for (let i=-6; i<=6; i++) for (let j=-1;j<=1;j++) {
        const mm = .17/103;
        const at = add(tool.p,rot(tool.q,[(3*i-1.5)*mm,(9+3*j)*mm-.033/2,.085]));
        const own = rot(qConj(head.q),sub(at,head.p));
        const [x,y,z] = own.map((v,n)=>v/head.halfM[n]!) as Vec3;
        const r = Math.hypot(x,y,z);
        if (r>1 || own[1]>.185) continue;
        const u = Math.min(map.up-1,Math.floor((1+y/r)*map.up/2));
        const a = Math.min(map.round-1,Math.floor((Math.atan2(x,z)+Math.PI)*map.round/(2*Math.PI)));
        if (map.men.Sal.grey[u]![a]==="#") grey++;
      }
      if(mode==="drop"||mode==="other") source.add([{do:"drop",hand:mode==="drop"?"right":"left"}]);
    }
    if (changed<0 && holds().includes(null)) changed = w.tick-1;
  }
  const sound = w.sound.events.filter(e=>e.id.startsWith("clip.")||e.id.startsWith("tonic.")).map(e=>[e.id,e.action,e.tick,e.key]);
  const events = night.set.shop.dispatchedEvents().filter(e=>e.event.startsWith("use.clippers.")||e.event.startsWith("use.tonic.")).map(e=>[e.event,e.dispatchedTick]);
  const mask = w.shop.hair.salSidesMask ?? 0;
  console.log("RESULT",JSON.stringify({mode,on,start,edge,changed,grey,sound,events,mask,holds:holds()}));
  if (mode==="down") {
    expect(events).toEqual([["use.clippers.bald.sal",2151],["use.clippers.skin.sal",2260]]);
    expect(times("clip.buzz")).toEqual([2030]);
    expect(times("clip.cut")).toEqual([]);
    expect(mask).toBe(0);
    expect(holds()).toEqual(["bought.1","bought.2"]);
    return;
  }
  if (mode!=="off") {
    expect(grey).toBeGreaterThan(0);
    expect(events).toContainEqual(["use.clippers.sides.sal",edge-1]);
  }
  expect(edge).toBeGreaterThan(start);
  expect(holds()).toEqual([mode==="drop"?null:"bought.1",mode==="other"?null:"bought.2"]);
  expect(changed).toBe(mode==="drop"||mode==="other"?edge:-1);
  expect(times("tonic.open")).toEqual(mode==="other"?[]:[edge]);
  expect(times("clip.on")).toEqual(mode==="off"?[]:[on]);
  expect(times("clip.buzz")).toEqual(mode==="off"?[]:[on]);
  expect(times("clip.off")).toEqual(mode==="switch"?[edge]:[]);
  const interrupted = mode==="drop"||mode==="switch";
  expect(times("clip.buzz","stop")).toEqual(interrupted?[edge]:[]);
  expect(times("clip.cut")).toEqual(mode==="off"?[]:[edge-1]);
  expect(mask).toBe(mode==="off"?0:4);
  const stopped = times("clip.cut","stop");
  if (mode==="off") expect(stopped).toEqual([]);
  else if (interrupted) expect(stopped).toEqual([edge]);
  else {
    expect(stopped).toHaveLength(1);
    expect(stopped[0]).toBeGreaterThan(edge);
  }
},45000);

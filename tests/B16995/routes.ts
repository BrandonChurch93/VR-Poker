import { expect } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { InputSource, Vec3 } from "../../src/core/world";
import { add, qConj, rot, sub } from "../../src/hands/math";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import map from "../../src/shop/hairmap.json";

// Project onto the raw bitmap, independently of the shop's clipzone,
// dispatch and contact code. Metal dimensions from the mesh bounds
// checked separately by B16348: -44..59 mm along Z, scaled to 170 mm.
export function cell(p: Vec3, half: Vec3) {
  const [x,y,z] = p.map((v,i) => v / half[i]!) as Vec3;
  const r = Math.hypot(x,y,z);
  const u = Math.min(map.up-1,Math.floor((1+y/r)*map.up/2));
  const a = Math.min(map.round-1,Math.floor((Math.atan2(x,z)+Math.PI)*map.round/(2*Math.PI)));
  return { u, a, grey: map.men.Sal.grey[u]![a] === "#", bald: p[1]/Math.max(1,r) > .185 };
}

export const routes = ["down", "up", "wrist"] as const;
export function stroke(route: typeof routes[number]) {
  const attached = route !== "wrist";
  const night = startNight({ preset: "night.later", seed: 1987 });
  const { engine } = night, w = engine.world;
  const source = scriptedHands(config, tablePort, engine.ctx.random, []);
  let press = false, k = 0, path: Vec3[] = [], lap = false;
  const input: InputSource & { gripBlend: number } = {
    name: "scripted", gripBlend: 1,
    at(tick, world) {
      const frame = source.at(tick, world);
      if (press) { frame.presses.push("shop.buy:clippers"); press = false; }
      if (k < path.length) {
        const h = frame.hands.right;
        h.wrist = { p: path[k]!, q: h.wrist.q };
        if (lap && k >= 35 && k < 45) h.pinch = 1;
        if (attached) h.joints = jointsOf("right", h.wrist, h.pinch, h.curl);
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
  press = true;
  let id = "";
  for (let i = 0; i < 2400 && !id; i++) {
    engine.step(1);
    id = w.things.list.find(t => t.id.startsWith("bought") && t.asleep)?.id ?? "";
  }
  expect(id).toBe("bought.1");
  engine.step(120);
  source.add([{ do: "take", hand: "right", thing: id }]);
  engine.step(150);
  expect(w.hands.right.holds).toBe(id);
  const me = w.hands.head.p, home = w.hands.right.wrist.p;
  const low = add(me, [.15, -.3, -.3]);
  lap = true;
  lead([low, low, home]);
  engine.step(100);
  expect(w.sound.events.filter(e => e.id === "clip.on").map(e => e.tick)).toEqual([1133]);
  lap = false;
  const h = w.men.Sal.headDrawn!, half = h.halfM;
  const toRoom = (p: Vec3) => add(h.p, rot(h.q, p));
  const distance = (x: number) => Math.hypot(...sub(toRoom([x, 0, 0]), w.hands.head.p));
  const sign = distance(.3) <= distance(-.3) ? 1 : -1;
  const arc = (deg: number, pad = .02): Vec3 => {
    const a = deg * Math.PI / 180, r = 135 * Math.PI / 180;
    return [sign * (half[0] + pad) * Math.cos(a) * Math.sin(r),
      (half[1] + pad) * Math.sin(a), (half[2] + pad) * Math.cos(a) * Math.cos(r)];
  };
  const up = Math.asin(.08 / half[1]) * 180 / Math.PI;
  const points: Vec3[] = route === "down"
    ? [[0,half[1]+.3,0], ...[90,75,60,45,30,15].map(d => arc(d)), arc(15,.3)]
    : [arc(up,.3), arc(up,0), ...[35,50,65,80,90].map(d => arc(d)), [0,half[1]+.3,0]];
  const m = w.hands.more.right;
  const offset = sub(m.thing!.p,m.real!.p), back = w.hands.right.wrist.p;
  lead([...points.map(p => sub(toRoom(p),offset)), back, back]);
  const tool = w.things.list.find(t => t.id === id)!;
  function sample() {
    const raw = engine.lastInputs!.hands.right;
    expect(raw.holds).toBe(id);
    expect(w.hands.right.holds).toBe(id);
    const jointGap = Math.hypot(...raw.joints!.slice(0,3).map((v,i) => v - raw.wrist.p[i]!));
    if (attached) expect(jointGap).toBe(0);
    const head = w.men.Sal.headDrawn!;
    const own = (p: Vec3) => rot(qConj(head.q), sub(p,head.p));
    const shell = (p: Vec3, pad = 0) => Math.hypot(...p.map((v,j) => v/(head.halfM[j]!+pad)));
    const grip = w.hands.more.right.thing!.p;
    const centre = own(grip), surface = cell(centre,head.halfM);
    const scale = .17 / 103;
    let skin = 0, painted = 0;
    const cells: string[] = [];
    for (let x = -6; x <= 6; x++) for (let y = -1; y <= 1; y++) {
      const d: Vec3 = [(-1.5+3*x)*scale,(9+3*y)*scale-.033/2,.085];
      const point = own(add(tool.p,rot(tool.q,d)));
      if (shell(point) > 1) continue;
      const c = cell(point,head.halfM);
      if (c.bald) continue;
      if (c.grey) { painted++; cells.push([x,y,c.u,c.a].join(":")); }
      else skin++;
    }
    return { t:w.tick-1, jointGap, wrist:[...raw.wrist.p], grip:[...grip], table:[...tool.p], turn:[...tool.q],
      p:[...head.p], q:[...head.q], half:[...head.halfM], surface,
      gate:shell(centre,.06), casing:shell(own(tool.p)), tableGate:shell(own(tool.p),.06),
      skin, painted, cells, cut:w.shop.hair.salSidesCut, mask:w.shop.hair.salSidesMask ?? 0 };
  }
  const rows = [];
  for (let i=0; i<path.length; i++) {
    engine.step(1);
    rows.push(sample());
  }
  const events = night.set.shop.dispatchedEvents().filter(e => e.event.startsWith("use.clippers.") || e.event.startsWith("temper.sal."))
    .map(e => [e.event,e.dispatchedTick]);
  const sound = w.sound.events.filter(e => e.id === "clip.cut").map(e => [e.action,e.tick]);
  const frames = rows.filter(r => route==="down" ? r.t >= 1354 && r.t <= 1415 : r.t >= 1248 && r.t <= 1316);
  console.log("PATH "+JSON.stringify({route,events,sound,frames}));
  return {events,sound,rows};
}

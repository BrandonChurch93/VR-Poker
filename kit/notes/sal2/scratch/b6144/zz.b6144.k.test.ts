// B6144 (3), SCRATCH PRINT, no bar, no row, no source changed: what the proposed row (k) would read today.
// (k1) the least distance from a drawn point of his right hand's FINGERS to the keys' shape, at the touch and on every tick
//      the keys ride; (k2) drawn points of his right hand under the felt on any tick of the part, and inside the keys' shape
//      from the touch to the let go; (k3) at the touch, seen from above, whether the keys' place lies inside the outline of
//      his hand's drawn points.
// THE KEYS' SHAPE HERE is the solid the table holds for the kind (src/scenes/table/kinds.ts, `keys`: a disc), at the place and
// the turn the table draws it with on the tick (drawnOnMove). The made part's own drawn points are not read in this project.
// Env PL_SEED (3), PL_TIER (rough). Printed only.
import * as THREE from "three";
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
const seed = Number(process.env.PL_SEED ?? 3);
const tier = (process.env.PL_TIER ?? "rough") as "rough" | "film";
const NEAR_M = 0.005;
const ROOM_M = 0.0001;
const f1 = (m: number) => (m * 1000).toFixed(1);
type P2 = [number, number];
const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const hullOf = (pts: P2[]): P2[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const lo: P2[] = [], up: P2[] = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2]!, lo[lo.length - 1]!, q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]!; while (up.length >= 2 && cross(up[up.length - 2]!, up[up.length - 1]!, q) <= 0) up.pop(); up.push(q); }
  lo.pop(); up.pop();
  return lo.concat(up);
};
/** Over 0: inside the outline, by this much to its nearest edge. Under 0: outside, by this much. */
const insideBy = (h: P2[], q: P2): number => {
  let inside = true, least = Infinity;
  for (let i = 0; i < h.length; i++) {
    const a = h[i]!, b = h[(i + 1) % h.length]!;
    if (cross(a, b, q) < 0) inside = false;
    const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
    const t = l2 > 0 ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / l2)) : 0;
    least = Math.min(least, Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dz));
  }
  return inside ? least : -least;
};
it.skipIf(!builtOnDisk(tier))(`row (k) as a print, ${tier}, seed ${seed}`, async () => {
  await readTheList();
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hs = () => world.game.happenings as unknown as { kind: string }[];
  const keysOf = (): Thing => (world.things.list as Thing[]).find((t) => t && t.kind === "keys")!;
  let lost = -1;
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (hs().some((h) => h.kind === "keys_lost")) { lost = world.tick; break; } }
  const lay = [keysOf().p[0], keysOf().p[1], keysOf().p[2]] as [number, number, number];
  const size = kindOf(keysOf().kind).size;
  const shape = kindOf(keysOf().kind).shape;
  const rad = size[0] / 2, half = size[1] / 2;
  const handBones = man.bones.filter((o) => /_R$/.test(o.name) && /hand|thumb|index|middle|ring|little/.test(o.name));
  const handNames = new Set(handBones.map((b) => b.name));
  const isFinger = (n: string) => /_R$/.test(n) && /thumb|index|middle|ring|little/.test(n);
  type Skin = { mesh: THREE.SkinnedMesh; hand: number[]; finger: number[]; bone: Map<number, string> };
  const skins: Skin[] = [];
  man.root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh) return;
    const si = m.geometry.getAttribute("skinIndex"), sw = m.geometry.getAttribute("skinWeight");
    if (!si || !sw) return;
    const hand: number[] = [], finger: number[] = [], bone = new Map<number, string>();
    for (let i = 0; i < si.count; i++) {
      let w = 0, wf = 0, top = 0, topName = "";
      for (let k = 0; k < 4; k++) {
        const b = m.skeleton.bones[si.getComponent(i, k)]; const x = sw.getComponent(i, k);
        if (!b) continue;
        if (handNames.has(b.name)) w += x;
        if (isFinger(b.name)) wf += x;
        if (x > top) { top = x; topName = b.name; }
      }
      if (w > 0.5) { hand.push(i); bone.set(i, topName); }
      if (wf > 0.5) finger.push(i);
    }
    if (hand.length) skins.push({ mesh: m, hand, finger, bone });
  });
  const nHand = skins.reduce((n, s) => n + s.hand.length, 0), nFinger = skins.reduce((n, s) => n + s.finger.length, 0);
  const v = new THREE.Vector3(), loc = new THREE.Vector3(), kp = new THREE.Vector3(), kq = new THREE.Quaternion();
  type Row = { age: number; tick: number; action: string; part: string; near: number; nearBone: string; nearAll: number; nearAllBone: string; under: number; low: number; lowBone: string; inside: number; deep: number; deepBone: string; by: number; keys: string };
  const rows: Row[] = [];
  let since = -1, until = -1, first = -1, touch = -1, letGo = -1, asked = false, alone = false;
  for (let i = 0; i < 400 && !world.game.over; i++) {
    const sal = world.men.Sal!;
    const k = keysOf();
    if (since < 0 && sal.action === "take the keys") { since = sal.actionSince; until = sal.actionUntil; }
    if (first < 0 && k.data.mvSeat === "Sal" && k.data.mvKind === "keys") first = Number(k.data.mvFirst);
    if (first >= 0 && !asked && typeof k.data.mvSince === "number") {
      asked = true;
      const on = stepsOnMove(world.things.list as Thing[], k);
      if (on) { alone = on.alone === true; touch = on.steps.touch; letGo = on.steps.letGo; }
    }
    if (since >= 0) {
      const age = world.tick - since;
      man.drawAt(world, world.tick);
      man.root.updateMatrixWorld(true);
      const d = drawnOnMove(world, k, world.tick);
      const p = d ? d.p : k.p, q = d ? d.q : k.q;
      kp.set(p[0], p[1], p[2]); kq.set(q[0], q[1], q[2], q[3]).invert();
      let near = Infinity, nearBone = "", nearAll = Infinity, nearAllBone = "", under = 0, low = Infinity, lowBone = "", inside = 0, deep = 0, deepBone = "";
      const flat: P2[] = [];
      for (const s of skins) {
        const fing = new Set(s.finger);
        for (const ix of s.hand) {
          s.mesh.getVertexPosition(ix, v).applyMatrix4(s.mesh.matrixWorld);
          flat.push([v.x, v.z]);
          if (v.y < low) { low = v.y; lowBone = s.bone.get(ix) ?? ""; }
          if (v.y < TABLE.feltY) under++;
          loc.copy(v).sub(kp).applyQuaternion(kq);
          const dr = Math.hypot(loc.x, loc.z) - rad, dy = Math.abs(loc.y) - half;
          const out = Math.hypot(Math.max(dr, 0), Math.max(dy, 0));
          if (dr < -ROOM_M && dy < -ROOM_M) { inside++; const dd = Math.min(-dr, -dy); if (dd > deep) { deep = dd; deepBone = s.bone.get(ix) ?? ""; } }
          if (out < nearAll) { nearAll = out; nearAllBone = s.bone.get(ix) ?? ""; }
          if (fing.has(ix) && out < near) { near = out; nearBone = s.bone.get(ix) ?? ""; }
        }
      }
      const by = insideBy(hullOf(flat), [p[0], p[2]]);
      rows.push({ age, tick: world.tick, action: sal.action, part: d ? d.part : "as the world has it", near, nearBone, nearAll, nearAllBone, under, low: low - TABLE.feltY, lowBone, inside, deep, deepBone, by, keys: `${f1(p[0])},${f1(p[1])},${f1(p[2])}` });
      if (age >= 84) break;
    }
    night.engine.step(1);
  }
  off();
  const T = `K ${tier} seed ${seed}`;
  console.log(`${T}: keys_lost ${lost}; "take the keys" ${since} to ${until} as the world names it; the move's first tick ${first}, touch ${touch} (age ${touch - since}), let go ${letGo} (age ${letGo - since}), alone ${alone}; ticks read ${rows.length} (ages ${rows[0]?.age} to ${rows[rows.length - 1]?.age})`);
  console.log(`${T}: the keys' place (${lay.map(f1).join(", ")}); the kind's solid: ${shape}, ${f1(size[0])} by ${f1(size[1])} by ${f1(size[2])} mm; felt ${f1(TABLE.feltY)}; his right hand's drawn points ${nHand} (${skins.map((s) => `${s.mesh.name} ${s.hand.length}`).join(", ")}), of them the fingers' ${nFinger}`);
  const at = rows.find((r) => r.tick === touch);
  const ride = rows.filter((r) => r.tick >= touch && r.tick <= letGo && touch >= 0);
  if (at) console.log(`${T}: (k1) AT THE TOUCH (age ${at.age}, "${at.action}", keys ${at.part} at ${at.keys}): the least distance fingers' skin to the keys' solid ${f1(at.near)} mm (${at.nearBone}); any skin of the hand ${f1(at.nearAll)} mm (${at.nearAllBone}); against ${f1(NEAR_M)} mm: ${at.near <= NEAR_M ? "within" : "OVER"}`);
  else console.log(`${T}: (k1) AT THE TOUCH: no tick read at the touch (touch ${touch})`);
  if (ride.length) {
    const most = ride.reduce((a, b) => (b.near > a.near ? b : a)), least = ride.reduce((a, b) => (b.near < a.near ? b : a));
    const over = ride.filter((r) => r.near > NEAR_M);
    console.log(`${T}: (k1) RIDING, ${ride.length} ticks (ages ${ride[0]!.age} to ${ride[ride.length - 1]!.age}): the least distance at the most ${f1(most.near)} mm (age ${most.age}, ${most.nearBone}), at the least ${f1(least.near)} mm (age ${least.age}); ticks over ${f1(NEAR_M)} mm: ${over.length}${over.length ? ` (ages ${over[0]!.age} to ${over[over.length - 1]!.age})` : ""}`);
    const ins = ride.filter((r) => r.inside > 0);
    const deepest = ride.reduce((a, b) => (b.deep > a.deep ? b : a));
    console.log(`${T}: (k2) INSIDE THE KEYS' SOLID, touch to let go: point-ticks ${ride.reduce((n, r) => n + r.inside, 0)} on ${ins.length} ticks${ins.length ? ` (ages ${ins[0]!.age} to ${ins[ins.length - 1]!.age})` : ""}; the deepest ${f1(deepest.deep)} mm (age ${deepest.age}, ${deepest.deepBone || "none"})`);
  }
  const und = rows.filter((r) => r.under > 0);
  const lowest = rows.reduce((a, b) => (b.low < a.low ? b : a));
  console.log(`${T}: (k2) UNDER THE FELT, every tick read: point-ticks ${rows.reduce((n, r) => n + r.under, 0)} on ${und.length} ticks${und.length ? ` (ages ${und.map((r) => r.age).join(", ")})` : ""}; the lowest drawn point ${f1(lowest.low)} mm over the felt (age ${lowest.age}, ${lowest.lowBone})`);
  if (at) console.log(`${T}: (k3) AT THE TOUCH, from above: the keys' place is ${at.by >= 0 ? "INSIDE" : "OUTSIDE"} the outline of his hand's drawn points, ${f1(Math.abs(at.by))} mm from its edge; the lowest drawn point then ${f1(at.low)} mm over the felt (${at.lowBone})`);
  for (const r of rows) if (r.age % 4 === 0 && r.age >= 20 && r.age <= 64) console.log(`${T}: age ${r.age} "${r.action}" keys ${r.part} at ${r.keys} | fingers to the solid ${f1(r.near)} (${r.nearBone}) | hand to the solid ${f1(r.nearAll)} | inside ${r.inside} | lowest ${f1(r.low)} (${r.lowBone}) | from above ${r.by >= 0 ? "in" : "out"} ${f1(Math.abs(r.by))}`);
}, 300_000);

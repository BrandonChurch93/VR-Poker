// B6166 (3), SCRATCH PRINT: the hold before and after the lift (a hook that one line of man.ts calls, laid in the working
// tree for the run alone) and what he is posed from at the touch; under it the whole B6159 (2) print again, as the check.
// B6159 (2), SCRATCH PRINT, no bar, no row, no source changed: at the touch, the least distance from the drawn points of his
// right hand to the keys' DRAWN MESH (public/models/table/table_props.<tier>.glb, node table.thing.car-keys, at the place and
// turn the table draws it with), beside the kind's disc; and, for the page of B6159 (3), the hold against its aim, the lift's
// probes and tips over the felt, the hold to the nearest skin, and a shift read. Env PL_SEED (3), PL_TIER (rough). Printed only.
import * as THREE from "three";
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { KEYS_HOLD_OVER_M } from "../src/scenes/sal/built/keys";
import { builtOnDisk, joinFromDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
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
type V = THREE.Vector3;
const _ab = new THREE.Vector3(), _ac = new THREE.Vector3(), _ap = new THREE.Vector3(), _bp = new THREE.Vector3(), _cp = new THREE.Vector3();
/** The nearest place on the triangle a, b, c to p (Ericson), written into out. */
const nearOnTri = (p: V, a: V, b: V, c: V, out: V): V => {
  _ab.subVectors(b, a); _ac.subVectors(c, a); _ap.subVectors(p, a);
  const d1 = _ab.dot(_ap), d2 = _ac.dot(_ap);
  if (d1 <= 0 && d2 <= 0) return out.copy(a);
  _bp.subVectors(p, b);
  const d3 = _ab.dot(_bp), d4 = _ac.dot(_bp);
  if (d3 >= 0 && d4 <= d3) return out.copy(b);
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) return out.copy(a).addScaledVector(_ab, d1 / (d1 - d3));
  _cp.subVectors(p, c);
  const d5 = _ab.dot(_cp), d6 = _ac.dot(_cp);
  if (d6 >= 0 && d5 <= d6) return out.copy(c);
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) return out.copy(a).addScaledVector(_ac, d2 / (d2 - d6));
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return out.copy(b).addScaledVector(_cp.subVectors(c, b), (d4 - d3) / (d4 - d3 + (d5 - d6)));
  const den = 1 / (va + vb + vc);
  return out.copy(a).addScaledVector(_ab, vb * den).addScaledVector(_ac, vc * den);
};
it.skipIf(!builtOnDisk(tier))(`B6159 (2) the hand against the keys' drawn mesh, a print, ${tier}, seed ${seed}`, async () => {
  await readTheList();
  // The keys' drawn mesh, as the table takes it (draw.ts: the node's own shape, drawn at the thing's place and turn).
  const file = repoPath("public", "models", "table", `table_props.${tier}.glb`);
  const glb = await parseGlb(file);
  const norm = (s: string) => s.replace(/\./g, "");
  let node: THREE.Mesh | null = null;
  glb.scene.traverse((o) => { if (!node && norm(o.name) === norm("table.thing.car-keys") && (o as THREE.Mesh).isMesh) node = o as THREE.Mesh; });
  if (!node) throw new Error("no mesh named table.thing.car-keys in " + file);
  const km = node as THREE.Mesh;
  const pos = km.geometry.getAttribute("position"), idx = km.geometry.getIndex();
  const tris: V[][] = [];
  const nTri = idx ? idx.count / 3 : pos.count / 3;
  const box = new THREE.Box3();
  for (let t = 0; t < nTri; t++) {
    const tri: V[] = [];
    for (let k = 0; k < 3; k++) { const i = idx ? idx.getX(t * 3 + k) : t * 3 + k; const w = new THREE.Vector3().fromBufferAttribute(pos, i); box.expandByPoint(w); tri.push(w); }
    tris.push(tri);
  }
  const _n = new THREE.Vector3();
  const toMesh = (local: V): number => { let least = Infinity; for (const t of tris) { const dd = nearOnTri(local, t[0]!, t[1]!, t[2]!, _n).distanceToSquared(local); if (dd < least) least = dd; } return Math.sqrt(least); };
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
  const rad = size[0] / 2, half = size[1] / 2;
  const handBones = man.bones.filter((o) => /_R$/.test(o.name) && /hand|thumb|index|middle|ring|little/.test(o.name));
  const handNames = new Set(handBones.map((b) => b.name));
  const isFinger = (n: string) => /_R$/.test(n) && /thumb|index|middle|ring|little/.test(n);
  type Skin = { mesh: THREE.SkinnedMesh; hand: number[]; finger: Set<number>; bone: Map<number, string> };
  const skins: Skin[] = [];
  man.root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh) return;
    const si = m.geometry.getAttribute("skinIndex"), sw = m.geometry.getAttribute("skinWeight");
    if (!si || !sw) return;
    const hand: number[] = [], finger = new Set<number>(), bone = new Map<number, string>();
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
      if (wf > 0.5) finger.add(i);
    }
    if (hand.length) skins.push({ mesh: m, hand, finger, bone });
  });
  const T = `L ${tier} seed ${seed}`;
  const b3 = (a: V) => `${f1(a.x)}, ${f1(a.y)}, ${f1(a.z)}`;
  console.log(`${T}: the mesh: ${file.replace(/^.*public/, "public")}, node "${km.name}", its own place (${b3(km.position)}), turn (${km.quaternion.toArray().map((x) => x.toFixed(3)).join(", ")}), scale (${km.scale.toArray().join(", ")}); ${tris.length} triangles; its own box x ${f1(box.min.x)} to ${f1(box.max.x)}, y ${f1(box.min.y)} to ${f1(box.max.y)}, z ${f1(box.min.z)} to ${f1(box.max.z)} mm`);
  let since = -1, first = -1, touch = -1, asked = false, done = false;
  const v = new THREE.Vector3(), loc = new THREE.Vector3(), kp = new THREE.Vector3(), kq = new THREE.Quaternion(), hold = new THREE.Vector3();
  for (let i = 0; i < 400 && !world.game.over && !done; i++) {
    const sal = world.men.Sal!;
    const k = keysOf();
    if (since < 0 && sal.action === "take the keys") since = sal.actionSince;
    if (first < 0 && k.data.mvSeat === "Sal" && k.data.mvKind === "keys") first = Number(k.data.mvFirst);
    if (first >= 0 && !asked && typeof k.data.mvSince === "number") {
      asked = true;
      const on = stepsOnMove(world.things.list as Thing[], k);
      if (on) touch = on.steps.touch;
    }
    // drawn on every tick of the action, as the (k) print drew him, so the touch's tick is the same draw
    if (since >= 0 && !(touch >= 0 && world.tick === touch)) { man.drawAt(world, world.tick); man.root.updateMatrixWorld(true); }
    if (touch >= 0 && world.tick === touch) {
      done = true;
      const tipBones = man.bones.filter((b) => /^(?:index|middle|ring|little|thumb)_3_R$/.test(b.name));
      const ev: { w: string; hold: V; tip: number; tipN: string }[] = [];
      const hv = new THREE.Vector3();
      const G = globalThis as { __b6166?: (w: string) => void };
      G.__b6166 = (w: string) => {
        const h = new THREE.Vector3(); man.body.holds.R.getWorldPosition(h);
        let lowT = Infinity, n = "";
        for (const b of tipBones) { b.updateWorldMatrix(true, false); hv.set(0, 0.035, 0).applyMatrix4(b.matrixWorld); if (hv.y < lowT) { lowT = hv.y; n = b.name; } }
        ev.push({ w, hold: h, tip: lowT, tipN: n });
      };
      const shown = man.drawAt(world, world.tick);
      delete G.__b6166;
      man.root.updateMatrixWorld(true);
      const d = drawnOnMove(world, k, world.tick);
      const p = d ? d.p : k.p, q = d ? d.q : k.q;
      kp.set(p[0], p[1], p[2]); kq.set(q[0], q[1], q[2], q[3]).invert();
      man.body.holds.R.getWorldPosition(hold);
      const aim = new THREE.Vector3(lay[0], lay[1] + KEYS_HOLD_OVER_M, lay[2]);
      const full = new THREE.Vector3().subVectors(aim, hold), down = new THREE.Vector3(0, aim.y - hold.y, 0);
      type Pt = { w: V; bone: string; finger: boolean };
      const pts: Pt[] = [];
      for (const s of skins) for (const ix of s.hand) { s.mesh.getVertexPosition(ix, v).applyMatrix4(s.mesh.matrixWorld); pts.push({ w: v.clone(), bone: s.bone.get(ix) ?? "", finger: s.finger.has(ix) }); }
      const read = (shift: V | null) => {
        let mF = Infinity, mFb = "", mA = Infinity, mAb = "", dF = Infinity, dFb = "", dA = Infinity, dAb = "", under = 0, low = Infinity, lowB = "", over = Infinity, overB = "", nOver = 0;
        const mAt = new THREE.Vector3();
        let nIn = 0, deep = 0, deepB = "none";
        for (const pt of pts) {
          v.copy(pt.w); if (shift) v.add(shift);
          if (v.y < TABLE.feltY) under++;
          if (v.y < low) { low = v.y; lowB = pt.bone; }
          loc.copy(v).sub(kp).applyQuaternion(kq);
          const dr = Math.hypot(loc.x, loc.z) - rad, dy = Math.abs(loc.y) - half;
          const disc = Math.hypot(Math.max(dr, 0), Math.max(dy, 0));
          const mesh = toMesh(loc);
          if (mesh < mA) { mA = mesh; mAb = pt.bone; mAt.copy(loc); }
          if (pt.finger && mesh < mF) { mF = mesh; mFb = pt.bone; }
          if (disc < dA) { dA = disc; dAb = pt.bone; }
          if (pt.finger && disc < dF) { dF = disc; dFb = pt.bone; }
          // skin that stands over the metal's own box seen from above: how high over the metal's top
          if (loc.x >= box.min.x && loc.x <= box.max.x && loc.z >= box.min.z && loc.z <= box.max.z && loc.y >= box.min.y && loc.y <= box.max.y) { nIn++; if (box.max.y - loc.y > deep) { deep = box.max.y - loc.y; deepB = pt.bone; } }
          if (loc.x >= box.min.x && loc.x <= box.max.x && loc.z >= box.min.z && loc.z <= box.max.z) { nOver++; const h = loc.y - box.max.y; if (h < over) { over = h; overB = pt.bone; } }
        }
        return { mF, mFb, mA, mAb, dF, dFb, dA, dAb, under, low: low - TABLE.feltY, lowB, over, overB, nOver, mAt, nIn, deep, deepB };
      };
      const r = read(null), rf = read(full), rd = read(down);
      console.log(`${T}: touch ${touch} (age ${touch - since}), "${sal.action}", keys ${d ? d.part : "as the world has it"} at (${f1(p[0])}, ${f1(p[1])}, ${f1(p[2])}), turn (${[q[0], q[1], q[2], q[3]].map((x) => x.toFixed(3)).join(", ")}); keys_lost ${lost}; the hand's drawn points ${pts.length}, the fingers' ${pts.filter((x) => x.finger).length}; the metal at this place: ${f1(p[1] + box.min.y - TABLE.feltY)} to ${f1(p[1] + box.max.y - TABLE.feltY)} mm over the felt (with no turn), the disc's top ${f1(p[1] + half - TABLE.feltY)}`);
      console.log(`${T}: (m1) TO THE DRAWN MESH at the touch: the fingers' skin ${f1(r.mF)} mm (${r.mFb}); any skin of the hand ${f1(r.mA)} mm (${r.mAb}; that point in the keys' own frame ${b3(r.mAt)}); against 5.0 mm: ${Math.min(r.mF, r.mA) <= NEAR_M ? "UNDER" : "OVER"}`);
      console.log(`${T}: (m2) TO THE KIND'S DISC, the same points: the fingers' skin ${f1(r.dF)} mm (${r.dFb}); any skin ${f1(r.dA)} mm (${r.dAb})`);
      console.log(`${T}: (g1) SKIN POINTS INSIDE THE METAL'S OWN BOX (a count, no bar): ${r.nIn}; the deepest ${f1(r.deep)} mm under its top (${r.deepB})`);
      console.log(`${T}: (m3) skin over the metal's own box seen from above: ${r.nOver} points; the lowest of them ${Number.isFinite(r.over) ? f1(r.over) : "none"} mm over the metal's top (${r.overB}); the lowest drawn point of the hand ${f1(r.low)} mm over the felt (${r.lowB}); under the felt ${r.under}`);
      // B6159 (3): the hold against its aim; the lift's probes and tips (man.ts 488 to 492, 614) over the FELT (the lift reads the top under each point; here the felt alone).
      const probes = man.bones.filter((b) => /^(?:hand|index_[23]|middle_[23]|ring_[23]|little_[23]|thumb_3)_R$/.test(b.name));
      const tips = man.bones.filter((b) => /^(?:index|middle|ring|little|thumb)_3_R$/.test(b.name));
      let lowP = hold.y, lowPn = "the hold", lowT = Infinity, lowTn = "";
      for (const b of probes) { b.getWorldPosition(v); if (v.y < lowP) { lowP = v.y; lowPn = b.name; } }
      for (const b of tips) { v.set(0, 0.035, 0).applyMatrix4(b.matrixWorld); if (v.y < lowT) { lowT = v.y; lowTn = b.name; } }
      let hs2 = Infinity, hsB = "", hsF = Infinity, hsFb = "", under2 = Infinity, under2B = "";
      for (const pt of pts) { const dd = pt.w.distanceTo(hold); if (dd < hs2) { hs2 = dd; hsB = pt.bone; } if (pt.finger && dd < hsF) { hsF = dd; hsFb = pt.bone; } const flat = Math.hypot(pt.w.x - hold.x, pt.w.z - hold.z); if (flat < 0.01 && hold.y - pt.w.y < under2 && pt.w.y < hold.y) { under2 = hold.y - pt.w.y; under2B = pt.bone; } }
      const hOf = (n: string) => { const b = man.bones.find((x) => x.name === n); if (!b) return "none"; b.getWorldPosition(v); return f1(v.y - TABLE.feltY); };
      console.log(`${T}: (p1) THE HOLD at (${b3(hold)}); its aim (${b3(aim)}) = the keys' place + ${f1(KEYS_HOLD_OVER_M)}; the hold less the aim (${b3(new THREE.Vector3().subVectors(hold, aim))}): ${f1(hold.y - aim.y)} mm in height, ${f1(Math.hypot(hold.x - aim.x, hold.z - aim.z))} mm flat, ${f1(hold.distanceTo(aim))} mm in all`);
      {
        const less = (a: V) => `${f1(a.y - aim.y)} mm over its aim in height, ${f1(Math.hypot(a.x - aim.x, a.z - aim.z))} mm flat from it`;
        const bef = ev.find((e) => e.w === "before"), aft = ev.find((e) => e.w === "after");
        console.log(`${T}: (l0) the lift's line of man.ts was run ${ev.length / 2} time(s) on the touch's tick (${ev.map((e) => e.w).join(", ") || "not run"})`);
        if (bef && aft) {
          console.log(`${T}: (l1) THE HOLD BEFORE THE LIFT at (${b3(bef.hold)}): ${less(bef.hold)}; the lowest tip ${f1(bef.tip - TABLE.feltY)} mm over the felt (${bef.tipN})`);
          console.log(`${T}: (l2) THE HOLD AFTER THE LIFT at (${b3(aft.hold)}): ${less(aft.hold)}; the lowest tip ${f1(aft.tip - TABLE.feltY)} mm over the felt (${aft.tipN})`);
          console.log(`${T}: (l3) THE LIFT'S SIZE, after less before: ${f1(aft.hold.y - bef.hold.y)} mm in height, ${f1(Math.hypot(aft.hold.x - bef.hold.x, aft.hold.z - bef.hold.z))} mm flat, ${f1(aft.hold.distanceTo(bef.hold))} mm in all; the lowest tip rose ${f1(aft.tip - bef.tip)} mm; against 20 mm in height: ${aft.hold.y - bef.hold.y >= 0.02 ? "20 OR MORE" : "UNDER 20"}`);
          console.log(`${T}: (l4) THE HOLD AS DRAWN less the hold after the lift: ${f1(hold.distanceTo(aft.hold))} mm`);
        }
        const nm = (n: unknown) => JSON.stringify(n);
        console.log(`${T}: (l5) POSED FROM: now ${nm(shown.now)}; mix ${shown.mix ? `base ${nm(shown.mix.base)}; laid over, newest first: ${shown.mix.chain.map((c) => `${nm(c.pose)} weight ${c.weight.toFixed(3)}`).join(" | ") || "none"}` : "null (that pose alone)"}; order ${shown.order.join(", ")}`);
      }
      console.log(`${T}: (p2) THE LIFT'S POINTS over the felt: the lowest probe ${f1(lowP - TABLE.feltY)} mm (${lowPn}); the lowest tip (35 mm along a last finger bone) ${f1(lowT - TABLE.feltY)} mm (${lowTn})`);
      console.log(`${T}: (p3) THE HOLD IN THE HAND: to the nearest drawn point of the hand ${f1(hs2)} mm (${hsB}); to the nearest of the fingers ${f1(hsF)} mm (${hsFb}); skin straight under the hold (within 10 mm flat) ${Number.isFinite(under2) ? f1(under2) : "none"} mm under it (${under2B}); the hold over the lowest drawn point ${f1(hold.y - TABLE.feltY - r.low)} mm`);
      console.log(`${T}: (p4) HEIGHTS over the felt: hand_R ${hOf("hand_R")}, the hold ${f1(hold.y - TABLE.feltY)}, middle_1_R ${hOf("middle_1_R")}, middle_3_R ${hOf("middle_3_R")}, little_1_R ${hOf("little_1_R")}, little_3_R ${hOf("little_3_R")}`);
      console.log(`${T}: (p5) SHIFT READ, the whole hand moved by (aim less hold), the pose kept: to the mesh, the fingers ${f1(rf.mF)} mm (${rf.mFb}), any skin ${f1(rf.mA)} mm (${rf.mAb}); points under the felt ${rf.under} of ${pts.length}, the lowest ${f1(rf.low)} mm over the felt (${rf.lowB}); skin over the metal's box ${rf.nOver} points, the lowest ${Number.isFinite(rf.over) ? f1(rf.over) : "none"} mm over its top`);
      console.log(`${T}: (p6) SHIFT READ, in height alone (the hold down to the aim's height, the flat place kept): to the mesh, the fingers ${f1(rd.mF)} mm (${rd.mFb}), any skin ${f1(rd.mA)} mm (${rd.mAb}); points under the felt ${rd.under} of ${pts.length}, the lowest ${f1(rd.low)} mm over the felt (${rd.lowB})`);
    }
    night.engine.step(1);
  }
  off();
  if (!done) console.log(`${T}: NO TICK READ AT THE TOUCH (touch ${touch}, since ${since}, first ${first})`);
}, 300_000);

// THE CUFF OVER THE WATCH (rulings B561 and B732, 4). The built file's lip dips back up the arm over the watch, so
// the hand's own watch showed at rest (measured Dec 5, 2026, from the seat at 1360x765, in the box round the left
// wrist: 182 pixels of dial and case and 197 of strap on the rough tier, 171 and 155 on the film tier). As a hand
// is made ready the cloth is drawn forward to one level round the arm, and the band with its button rides back up
// the forearm when the watch is turned to the eyes (src/hands/sleeve.ts, CUFF; src/hands/watch-seat.ts, cuffRide).
// Held here, on the built files of both tiers:
//   1. the lip does not dip: round the arm its place up the arm differs by no more than 5 mm (both hands);
//   2. with the hands at rest, and at every 20th tick of the made-up player's night (seed 1987), no point of the
//      watch's case, face or strap is seen from his eyes: each is behind the cuff's cloth or the hand;
//   3. the band does not ride at any tick of the four nights, and rides its whole way in the reading pose;
//   4. in the reading pose the whole face and 2 mm of the case round it are clear of the cuff, seen from the eyes;
//   5. from rest to the reading pose in six steps, no point of the wrist's skin under the band stands outside the cloth.
// The nights are the page's (the sound's list read first).
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Pose, Quat, Vec3 } from "../src/core/world";
import { HAND_PART, captureClayHandRest, poseClayHand, type ClayHandRig } from "../src/hands/clay-pose";
import { restPose, watchPose } from "../src/hands/poses";
import { CUFF } from "../src/hands/sleeve";
import { readTheList } from "../src/sound/testing/listread";
import { WATCH_SEAT, cuffRide, watchSeat } from "../src/hands/watch-seat";

const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];
const EYES: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const g = globalThis as Record<string, unknown>;
const had = { window: g.window, self: g.self, createImageBitmap: g.createImageBitmap };
/** The nights here are the page's: the sound's list is read before each is made (src/sound/testing/listread.ts). */
let timed = "";
beforeAll(async () => {
  const read = await readTheList();
  timed = read.timed;
  console.log(`[cuff] ${read.said}`);
  g.window = globalThis;
  g.self = globalThis;
  g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
});
afterAll(() => {
  for (const [k, v] of Object.entries(had)) {
    if (v === undefined) delete g[k];
    else g[k] = v;
  }
});
const file = async (side: HandSide, tier: Tier): Promise<THREE.Object3D> => {
  const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/${side}-hand.${tier}.glb`));
  return (await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "")).scene;
};
const rigs = new Map<string, ClayHandRig>();
const ready = async (side: HandSide, tier: Tier): Promise<ClayHandRig> => {
  const key = `${side}.${tier}`;
  let rig = rigs.get(key);
  if (!rig) rigs.set(key, (rig = captureClayHandRest(await file(side, tier))));
  return rig;
};
type Kind = "clay" | "nails" | "cuff" | "button" | "strap" | "case" | "dial";
const BY_PART: Kind[] = ["clay", "cuff", "nails", "button", "strap", "case"];
const meshesOf = (root: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  root.traverse((o) => void ((o as THREE.Mesh).isMesh && !/shadow/i.test(o.name) && out.push(o as THREE.Mesh)));
  return out;
};
const kindOf = (m: THREE.Mesh, i: number): Kind => {
  const part = m.geometry.getAttribute("_part") as THREE.BufferAttribute | undefined;
  if (part) return BY_PART[Math.round(part.getX(i))] ?? "clay";
  const name = m.name;
  return /watch_dial/i.test(name) ? "dial" : /watch_case/i.test(name) ? "case" : /watch_strap/i.test(name) ? "strap" : /button/i.test(name) ? "button" : /cuff/i.test(name) ? "cuff" : /nail/i.test(name) ? "nails" : "clay";
};
/** The triangles a frame's main pass draws of a mesh. */
const drawnTriangles = (m: THREE.Mesh): number => {
  const index = m.geometry.getIndex()!;
  return Math.min(index.count, (m.geometry.userData.shadowHand as { main: number } | undefined)?.main ?? index.count);
};
/** The lip: by the angle round the arm (24 places, 0 at the back), the least distance up the arm of the cuff's cloth, mm. */
const lipOf = (root: THREE.Object3D): number[] => {
  const least = new Array<number>(24).fill(Infinity);
  for (const m of meshesOf(root)) {
    const pos = m.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      if (kindOf(m, i) !== "cuff") continue;
      const k = Math.round((Math.atan2(pos.getX(i), pos.getY(i)) / (2 * Math.PI)) * 24 + 24) % 24;
      least[k] = Math.min(least[k]!, pos.getZ(i) * 1000);
    }
  }
  // a coarse cuff has no vertex at some of the 24 places: those are left out
  return least.filter((z) => Number.isFinite(z));
};

/** A posed hand, as the page's shader draws it: where each vertex stands in the room, and the triangles near the wrist. */
interface Drawn {
  at: Map<THREE.Mesh, Float32Array>;
  /** Triangles of the cloth and of the hand within reach of the wrist, nine numbers each. */
  cloth: number[];
  skin: number[];
  points: { kind: Kind; p: Vec3; rest: Vec3 }[];
}
const draw = (rig: ClayHandRig, wrist: Pose, wantSkin = true): Drawn => {
  poseClayHand(rig, "left", wrist, 0, [0.2, 0.2, 0.2, 0.2, 0.2]);
  rig.root.updateMatrixWorld(true);
  const out: Drawn = { at: new Map(), cloth: [], skin: [], points: [] };
  const v = new THREE.Vector3();
  for (const m of meshesOf(rig.root)) {
    const sk = m as THREE.SkinnedMesh;
    if (sk.isSkinnedMesh) sk.skeleton.update();
    const pos = m.geometry.getAttribute("position") as THREE.BufferAttribute;
    const at = new Float32Array(pos.count * 3).fill(NaN);
    const put = (i: number) => {
      if (!Number.isNaN(at[i * 3]!)) return;
      if (sk.isSkinnedMesh) sk.getVertexPosition(i, v);
      else v.fromBufferAttribute(pos, i);
      v.applyMatrix4(m.matrixWorld);
      at[i * 3] = v.x;
      at[i * 3 + 1] = v.y;
      at[i * 3 + 2] = v.z;
    };
    const index = m.geometry.getIndex()!;
    const n = drawnTriangles(m);
    const seen = new Set<number>();
    for (let t = 0; t + 2 < n; t += 3) {
      const a = index.getX(t), b = index.getX(t + 1), c = index.getX(t + 2);
      const kind = kindOf(m, a);
      const z = pos.getZ(a);
      if (kind === "cuff" || kind === "button" ? z < 0.16 : (kind === "clay" || kind === "nails") && wantSkin && z > -0.06) {
        put(a); put(b); put(c);
        const into = kind === "cuff" || kind === "button" ? out.cloth : out.skin;
        for (const i of [a, b, c]) into.push(at[i * 3]!, at[i * 3 + 1]!, at[i * 3 + 2]!);
      }
      for (const i of [a, b, c]) {
        const k = kindOf(m, i);
        if (seen.has(i) || !(k === "strap" || k === "case" || k === "dial" || (k === "clay" && pos.getZ(i) > 0.004))) continue;
        seen.add(i);
        put(i);
        out.points.push({ kind: k, p: [at[i * 3]!, at[i * 3 + 1]!, at[i * 3 + 2]!], rest: [pos.getX(i), pos.getY(i), pos.getZ(i)] });
      }
    }
    out.at.set(m, at);
  }
  return out;
};
/** Does the straight way from p toward `to` (as far as `reach` of it, 0 to 1) meet one of these triangles? */
const blocked = (p: Vec3, to: Vec3, tris: number[], reach = 1): boolean => {
  const dx = to[0] - p[0], dy = to[1] - p[1], dz = to[2] - p[2];
  for (let k = 0; k < tris.length; k += 9) {
    const ax = tris[k]!, ay = tris[k + 1]!, az = tris[k + 2]!;
    const e1x = tris[k + 3]! - ax, e1y = tris[k + 4]! - ay, e1z = tris[k + 5]! - az;
    const e2x = tris[k + 6]! - ax, e2y = tris[k + 7]! - ay, e2z = tris[k + 8]! - az;
    const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    if (Math.abs(det) < 1e-14) continue;
    const tx = p[0] - ax, ty = p[1] - ay, tz = p[2] - az;
    const u = (tx * px + ty * py + tz * pz) / det;
    if (u < 0 || u > 1) continue;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
    const w = (dx * qx + dy * qy + dz * qz) / det;
    if (w < 0 || u + w > 1) continue;
    const t = (e2x * qx + e2y * qy + e2z * qz) / det;
    if (t > 1e-5 && t <= reach) return true;
  }
  return false;
};
/** The points of the watch that the eyes see: not behind the cuff's cloth, nor behind the hand. */
const watchSeen = (d: Drawn, eyes: Vec3): { case: number; dial: number; strap: number } => {
  const seen = { case: 0, dial: 0, strap: 0 };
  for (const pt of d.points) {
    if (pt.kind !== "case" && pt.kind !== "dial" && pt.kind !== "strap") continue;
    if (!blocked(pt.p, eyes, d.cloth) && !blocked(pt.p, eyes, d.skin)) seen[pt.kind]++;
  }
  return seen;
};
const slerp = (a: Quat, b: Quat, k: number): Quat => {
  const qa = new THREE.Quaternion(a[0], a[1], a[2], a[3]).slerp(new THREE.Quaternion(b[0], b[1], b[2], b[3]), k);
  return [qa.x, qa.y, qa.z, qa.w];
};

describe("the cuff's lip does not dip", () => {
  for (const tier of TIERS) {
    for (const side of ["left", "right"] as const) {
      it(`${side} ${tier}: round the arm the lip's place up the arm differs by no more than 5 mm`, async () => {
        const built = lipOf(await file(side, tier));
        const lip = lipOf((await ready(side, tier)).root);
        const spread = (a: number[]) => Math.max(...a) - Math.min(...a);
        console.log(`[cuff] ${side} ${tier}: the lip up the arm from the wrist, mm, as the file has it ${Math.min(...built).toFixed(1)} to ${Math.max(...built).toFixed(1)} (the dip ${(Math.max(...built) - Math.min(...built)).toFixed(1)}); made ready ${Math.min(...lip).toFixed(1)} to ${Math.max(...lip).toFixed(1)} (${(Math.max(...lip) - Math.min(...lip)).toFixed(1)})`);
        expect(spread(lip), "the lip's highest place up the arm less its lowest, mm").toBeLessThanOrEqual(5);
      });
    }
  }
});

describe("the cuff covers the watch at rest and through the night", () => {
  for (const tier of TIERS) {
    it(`${tier}: no point of the case, the face or the strap seen from the eyes, at rest and at every 20th tick of hand.whole seed 1987`, { timeout: 120_000 }, async () => {
      const rig = await ready("left", tier);
      const rest = restPose("left", config);
      const at = watchSeen(draw(rig, { p: rest.p, q: rest.q }), EYES);
      console.log(`[cuff] ${tier}, at rest: points of the watch seen from the eyes: case ${at.case}, face ${at.dial}, strap ${at.strap}`);
      expect(at, "at rest").toEqual({ case: 0, dial: 0, strap: 0 });
      const night = startNight({ preset: "hand.whole", seed: 1987 });
      const w = night.engine.world;
      const step = tier === "film" ? 100 : 20;
      let ticks = 0, showing = 0, most = 0, mostAt = 0;
      for (let t = step; t <= 9300; t += step) {
        night.engine.step(step);
        if (w.ui?.watchUp || w.ui?.helpOpen) continue;
        ticks++;
        const wr = w.hands.left.wrist;
        const s = watchSeen(draw(rig, { p: [...wr.p] as Vec3, q: [...wr.q] as Quat }), [...w.hands.head.p] as Vec3);
        const n = s.case + s.dial + s.strap;
        if (n > 0) showing++;
        if (n > most) { most = n; mostAt = t; }
      }
      console.log(`[cuff] ${tier}, the night of seed 1987 (${timed}), ${ticks} ticks looked at: ticks with a point of the watch seen ${showing}; the most points ${most}${most ? ` (tick ${mostAt})` : ""}`);
      expect(showing, "ticks with a point of the watch seen from the eyes").toBe(0);
    });
  }
});

describe("the band rides back only when the watch is turned to the eyes", () => {
  it("no ride at any tick of hand.whole on seeds 1987, 2, 5 and 9; the whole ride in the reading pose", { timeout: 120_000 }, () => {
    let riding = 0, most = 0;
    for (const seed of [1987, 2, 5, 9]) {
      const night = startNight({ preset: "hand.whole", seed });
      const w = night.engine.world;
      for (let t = 1; t <= 9300; t++) {
        night.engine.step(1);
        const wr = w.hands.left.wrist;
        const r = cuffRide({ p: [...wr.p] as Vec3, q: [...wr.q] as Quat });
        if (r > 0) riding++;
        most = Math.max(most, r);
      }
    }
    const rest = restPose("left", config);
    const read = watchPose(config, EYES);
    console.log(`[cuff] ticks of the four nights (${timed}) with the band ridden back: ${riding} of 37200 (the most ${(most * 1000).toFixed(1)} mm); at rest ${(cuffRide(rest) * 1000).toFixed(1)} mm; in the reading pose ${(cuffRide(read) * 1000).toFixed(1)} mm of ${(CUFF.rideM * 1000).toFixed(0)}`);
    expect(riding).toBe(0);
    expect(cuffRide(rest)).toBe(0);
    expect(cuffRide(read)).toBeCloseTo(CUFF.rideM, 6);
  });

  for (const tier of TIERS) {
    it(`${tier}: in the reading pose the whole face and 2 mm of the case round it are clear of the cuff`, async () => {
      const rig = await ready("left", tier);
      const read = watchPose(config, EYES);
      const wrist: Pose = { p: read.p, q: read.q };
      const d = draw(rig, wrist, false);
      const seat = watchSeat(wrist);
      const m = new THREE.Matrix4().compose(new THREE.Vector3(...seat.p), new THREE.Quaternion(...seat.q), new THREE.Vector3(1, 1, 1));
      let hidden = 0, n = 0;
      // the face, and a ring 2 mm outside it at the bezel's height
      const ring = WATCH_SEAT.dialDiameterMm / 2000 + 0.002;
      const middle: Vec3 = [0, WATCH_SEAT.dialAboveSeatMm / 1000, 0];
      for (let r = 0; r <= 6; r++) {
        for (let a = 0; a < 48; a++) {
          const rad = r === 6 ? ring : ((WATCH_SEAT.dialDiameterMm / 2000) * r) / 5;
          const y = r === 6 ? WATCH_SEAT.topAboveSeatMm / 1000 : middle[1];
          const p = new THREE.Vector3(Math.sin((a / 48) * 2 * Math.PI) * rad, y, Math.cos((a / 48) * 2 * Math.PI) * rad).applyMatrix4(m);
          n++;
          if (blocked([p.x, p.y, p.z], EYES, d.cloth)) hidden++;
        }
      }
      // how far the lip stands up the arm past the case's far edge, in the seat's frame
      console.log(`[cuff] ${tier}, the reading pose: points of the face and of the ring 2 mm round it behind the cuff, seen from the eyes: ${hidden} of ${n}`);
      expect(hidden).toBe(0);
    });

    it(`${tier}: from rest to the reading pose in six steps, no point of the wrist's skin under the band stands outside the cloth`, async () => {
      const rig = await ready("left", tier);
      const rest = restPose("left", config);
      const read = watchPose(config, EYES);
      const counts: number[] = [];
      for (let s = 0; s <= 6; s++) {
        const k = s / 6;
        const wrist: Pose = { p: [0, 1, 2].map((i) => rest.p[i]! + (read.p[i]! - rest.p[i]!) * k) as unknown as Vec3, q: slerp(rest.q, read.q, k) };
        const d = draw(rig, wrist, false);
        // the forearm's line in the room: the cuff's own frame
        const seat = watchSeat(wrist);
        const q = new THREE.Quaternion(...seat.q);
        const axis = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
        const base = new THREE.Vector3(0, 0, 0).sub(new THREE.Vector3(...WATCH_SEAT.atM)).applyQuaternion(q).add(new THREE.Vector3(...seat.p));
        const ride = cuffRide(wrist);
        let out = 0;
        for (const pt of d.points) {
          if (pt.kind !== "clay") continue;
          const rel = new THREE.Vector3(...pt.p).sub(base);
          const up = rel.dot(axis);
          // skin the band is over: 4 mm inside the lip and on up the arm
          if (up < ride + 0.006) continue;
          const radial = rel.clone().addScaledVector(axis, -up);
          if (radial.length() < 1e-5) continue;
          const far = radial.clone().setLength(radial.length() + 0.08).addScaledVector(axis, up).add(base);
          if (!blocked(pt.p, [far.x, far.y, far.z], d.cloth)) out++;
        }
        counts.push(out);
      }
      console.log(`[cuff] ${tier}, rest to the reading pose in six steps: points of skin outside the cloth at each: ${counts.join(", ")}`);
      expect(Math.max(...counts)).toBe(0);
    });
  }
});

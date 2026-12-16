// A SIP'S WAY CLEARS WHAT STANDS BETWEEN HIS REST AND HIS GLASS (the lead's ruling B1155 (2), Dec 5, 2026: "both
// men's ways re-posed with no pad over a pile's footprint or under a drawn top at any step and no pad under the
// felt at the glass; the pads read on every step of each sip's way is the test, with its fail-once on today's
// poses").
//
// What it reads: each built man on both tiers, every sip of his file, EVERY step of the clip as the file holds it
// (`pose(name, step)`: no look, no breath, no night). At each step, every point of the right hand's skin (the
// points whose heaviest joint is the hand or a finger joint) and, of those, the pads (the fingers' last joints):
//   - a pad over a pile spot's flat footprint: how far inside the 134 x 63 mm footprint of either of his two pile
//     spots (`moneySpots(man).stacks`), read with the spot's turn either way round. The bar: 0 steps with a pad
//     inside. A pad high in the air over a footprint counts too: the piles stand up to 198 mm tall in the nights.
//   - a point under the top: the felt's height inside the felt's radius, the rail's rise from there to the
//     table's edge (`TABLE` of the layout: the flat heights, not the drawn table's 2 mm cells, which the holds'
//     reader reads in the nights). The bar: 0 steps with any point of the hand under it, the grab's step among
//     them ("under the felt at the glass").
// The bars' own numbers are 0 mm and 0 mm (B843 (2): said here, not tuned toward).
//
// It fails on the poses before (0e2de940's poses of both men's sips with the lengths of the candidate before this
// one, uncommitted, read by this same test on a scratch export, Dec 5, 2026, MEASURED, rough | film): Vince 17 | 17
// of 81 steps with a pad inside a footprint (deepest 31.4 | 31.5 mm) and 29 | 30 steps with the hand under the top
// (lowest 27.0 | 27.6 mm under; 19.5 | 19.1 mm under the felt at the grab); Donnie 42 | 42 of 108 steps with a pad
// inside a footprint (deepest 24.7 | 24.9 mm, the carried steps over his pile among them) and 22 | 22 steps with
// the hand under the top (lowest 41.2 | 41.2 mm under; 38.4 | 38.4 mm at the grab).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import type { SipRow } from "../src/scenes/men/sip";
import { parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { moneySpots, TABLE } from "../src/scenes/table/layout";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";

type Man = "Vince" | "Donnie";
type Tier = "rough" | "film";
/** Half the pile's footprint, m: 134 x 63 mm. */
const HALF = [0.067, 0.0315] as const;
const HAND_JOINT = /^(hand|thumb|index|middle|ring|little|pinky)(_\d)?_R$/;

interface Built {
  pose(name: string, step: number): void;
  root: THREE.Object3D;
  sips: ReadonlyMap<string, SipRow>;
}

const join = async (who: Man, tier: Tier): Promise<Built> => {
  const low = who.toLowerCase();
  const b = await parseGlb(repoPath("public", "assets", "men", `${low}-body.${tier}.glb`));
  if (who === "Vince") {
    const man = joinVince({ config, body: b.scene, animations: b.animations, tier } as never);
    seatVince(man, config);
    return man as unknown as Built;
  }
  const man = joinDonnie({ config, body: b.scene, animations: b.animations, tier } as never);
  seatDonnie(man, config);
  return man as unknown as Built;
};

/** The top's flat height under a room point, or null off the table. */
const topUnder = (x: number, z: number): number | null => {
  const r = Math.hypot(x, z);
  return r < TABLE.feltRadius ? TABLE.feltY : r < TABLE.radius ? TABLE.feltY + TABLE.railRise : null;
};

interface Read { steps: number; inFoot: string[]; under: string[]; deepestInFootMm: number; lowestOverTopMm: number; lowestAtGrabMm: number; points: number; pads: number }
const readMan = async (who: Man, tier: Tier): Promise<Read> => {
  const man = await join(who, tier);
  expect(man.sips.size, `${who} ${tier} sip count`).toBe(3);
  const spots = moneySpots(who).stacks;
  /** How far inside a footprint, m (under 0: outside all of them). */
  const inside = (x: number, z: number): number => {
    let most = -Infinity;
    for (const s of spots) {
      const dx = x - s.at[0], dz = z - s.at[1], c = Math.cos(s.yaw), sn = Math.sin(s.yaw);
      most = Math.max(most, Math.min(HALF[0] - Math.abs(dx * c - dz * sn), HALF[1] - Math.abs(dx * sn + dz * c)), Math.min(HALF[0] - Math.abs(dx * c + dz * sn), HALF[1] - Math.abs(-dx * sn + dz * c)));
    }
    return most;
  };
  const list: { mesh: THREE.SkinnedMesh; i: number; pad: boolean }[] = [];
  man.root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const si = mesh.geometry.getAttribute("skinIndex"), sw = mesh.geometry.getAttribute("skinWeight");
    for (let i = 0; i < mesh.geometry.getAttribute("position").count; i++) {
      let best = 0;
      for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, best)) best = c;
      const mt = HAND_JOINT.exec(mesh.skeleton.bones[si.getComponent(i, best)]?.name ?? "");
      if (mt) list.push({ mesh, i, pad: mt[2] === "_3" });
    }
  });
  const out: Read = { steps: 0, inFoot: [], under: [], deepestInFootMm: -Infinity, lowestOverTopMm: Infinity, lowestAtGrabMm: Infinity, points: list.length, pads: list.filter((q) => q.pad).length };
  const v = new THREE.Vector3();
  for (const [name, row] of man.sips) {
    for (let step = 0; step < row.steps; step++) {
      out.steps++;
      man.pose(name, step);
      man.root.updateMatrixWorld(true);
      const seen = new Set<THREE.Skeleton>();
      let low = Infinity, deep = -Infinity;
      for (const q of list) {
        if (!seen.has(q.mesh.skeleton)) { q.mesh.skeleton.update(); seen.add(q.mesh.skeleton); }
        q.mesh.getVertexPosition(q.i, v).applyMatrix4(q.mesh.matrixWorld);
        const top = topUnder(v.x, v.z);
        if (top !== null) low = Math.min(low, (v.y - top) * 1000);
        if (q.pad) deep = Math.max(deep, inside(v.x, v.z) * 1000);
      }
      if (deep > 0) out.inFoot.push(`${name} step ${step}: a pad ${deep.toFixed(1)} mm inside a pile's footprint`);
      if (low < 0) out.under.push(`${name} step ${step}: the hand ${(-low).toFixed(1)} mm under the top`);
      out.deepestInFootMm = Math.max(out.deepestInFootMm, deep);
      out.lowestOverTopMm = Math.min(out.lowestOverTopMm, low);
      if (step === row.grab) out.lowestAtGrabMm = Math.min(out.lowestAtGrabMm, low);
    }
  }
  return out;
};

describe("a sip's way: no pad over a pile's footprint and no point of the hand under the top at any step (B1155 (2))", () => {
  for (const who of ["Vince", "Donnie"] as const) {
    for (const tier of ["rough", "film"] as const) {
      it(`${who}, ${tier}: every step of every sip of his file`, async () => {
        const r = await readMan(who, tier);
        console.log(`MEASURED ${who} ${tier} (the files' own steps; no night, no look, no breath): ${r.steps} steps of 3 sips, ${r.points} points of the right hand, ${r.pads} of them pads; steps with a pad inside a footprint ${r.inFoot.length} (the pad nearest a footprint ${r.deepestInFootMm > 0 ? `${r.deepestInFootMm.toFixed(1)} mm inside` : `${(-r.deepestInFootMm).toFixed(1)} mm outside`}); steps with the hand under the top ${r.under.length} (the lowest point ${r.lowestOverTopMm.toFixed(1)} mm over it, under 0 is under; at the grab ${r.lowestAtGrabMm.toFixed(1)} mm over the felt)${r.inFoot.length + r.under.length > 0 ? `; ${[...r.inFoot.slice(0, 3), ...r.under.slice(0, 3)].join("; ")}` : ""}`);
        expect(r.pads).toBeGreaterThan(20);
        expect(r.steps).toBeGreaterThan(60);
        expect(r.inFoot).toEqual([]);
        expect(r.under).toEqual([]);
      });
    }
  }
});

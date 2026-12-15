// THE MEN'S HANDS AGAINST THE TABLE ON EVERY STEP OF A TOP UP, AS DRAWN (the lead's B8024 (4)(i), Dec 15, 2026:
// "the hands under the table top at a top up").
//
// What it reads: Vince and Donnie of a tier, seated, each with his reach made as on the page; every step of every
// top-up clip of his, drawn by his own `drawAt` (the page's way: whatever the men's code lays over the file's pose
// is in it). Every vertex weighted most to a hand's or a finger's joint is set against the table as the men's
// tests of record read it (tests/men.resthands.test.ts, `topUnder`): the felt's top inside TABLE.feltRadius, the
// rail's top (felt + TABLE.railRise) from there to TABLE.radius; outside TABLE.radius there is no table: a hand
// that goes down to a pocket goes down there. A vertex under the top inside the radius is IN OR UNDER THE TABLE.
//
// Run: npx tsx src/scenes/men/topuphands.tool.ts [--tier rough]
import * as THREE from "three";
import { TABLE } from "../table/layout";
import { freshWorld, seatThree, type Man, type SeatedMen, type Tier } from "./nightwrists.tool";

const HAND_JOINT = /^(hand|thumb|index|middle|ring|little|pinky)(_\d)?_([LR])$/;

export interface TopUpStep {
  clip: string; step: number; side: "L" | "R";
  /** Hand vertices under the table's top inside its radius, and how many the hand has. */
  under: number; of: number;
  /** The lowest hand vertex inside the radius against the top below it, mm (under 0: under the top); null: the whole hand is outside the radius. */
  lowestMm: number | null;
  /** The wrist (the bone hand_L or hand_R) in the room: its distance from the table's middle and its height over the felt, mm. */
  wristRMm: number; wristOverMm: number;
}

const topUnder = (x: number, z: number): number | null => {
  const r = Math.hypot(x, z);
  return r < TABLE.feltRadius ? TABLE.feltY : r < TABLE.radius ? TABLE.feltY + TABLE.railRise : null;
};

/** Every step of every clip of `m` whose name holds `part` (".top-up-his-money"), both hands, as drawn; `how` "file": as the file alone holds it (`pose`). */
export const readClipSteps = (seated: SeatedMen, m: Man, part = ".top-up-his-money", seed = 2, how: "drawn" | "file" = "drawn", tick = 0): TopUpStep[] => {
  const man = seated.men[m];
  const world = freshWorld(seed);
  const list: { s: THREE.SkinnedMesh; i: number; side: "L" | "R" }[] = [];
  man.root.traverse((o) => {
    const s = o as THREE.SkinnedMesh;
    if (!s.isSkinnedMesh) return;
    const si = s.geometry.getAttribute("skinIndex"), sw = s.geometry.getAttribute("skinWeight");
    for (let i = 0; i < s.geometry.getAttribute("position").count; i++) {
      let best = 0;
      for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, best)) best = k;
      const mt = HAND_JOINT.exec(s.skeleton.bones[si.getComponent(i, best)]?.name ?? "");
      if (mt) list.push({ s, i, side: mt[3] as "L" | "R" });
    }
  });
  const v = new THREE.Vector3(), w = new THREE.Vector3();
  const out: TopUpStep[] = [];
  const prefix = `${m.toLowerCase()}.`;
  for (const clip of Object.keys(seated.steps).filter((n) => n.startsWith(prefix) && n.includes(part)).sort()) {
    for (let step = 0; step < seated.steps[clip]!; step++) {
      if (how === "file") (man as unknown as { pose(name: string, step: number): void }).pose(clip, step);
      else man.drawAt(world, tick, { play: { name: clip, step } });
      man.root.updateMatrixWorld(true);
      const seen = new Set<THREE.Skeleton>();
      for (const side of ["L", "R"] as const) {
        let under = 0, of = 0, lowest: number | null = null;
        for (const q of list) {
          if (q.side !== side) continue;
          if (!seen.has(q.s.skeleton)) { q.s.skeleton.update(); seen.add(q.s.skeleton); }
          q.s.getVertexPosition(q.i, v).applyMatrix4(q.s.matrixWorld);
          of++;
          const top = topUnder(v.x, v.z);
          if (top === null) continue;
          const mm = (v.y - top) * 1000;
          if (mm < 0) under++;
          if (lowest === null || mm < lowest) lowest = mm;
        }
        seated.bones[m][side].getWorldPosition(w);
        out.push({ clip, step, side, under, of, lowestMm: lowest, wristRMm: Math.hypot(w.x, w.z) * 1000, wristOverMm: (w.y - TABLE.feltY) * 1000 });
      }
    }
  }
  return out;
};

const main = async (): Promise<void> => {
  const i = process.argv.indexOf("--tier");
  const tier = (i > 0 ? process.argv[i + 1] : "rough") as Tier;
  const part = process.argv.indexOf("--part") > 0 ? process.argv[process.argv.indexOf("--part") + 1]! : ".top-up-his-money";
  const seated = await seatThree(tier);
  console.log(`table: felt radius ${TABLE.feltRadius * 1000} mm, radius ${TABLE.radius * 1000} mm, felt ${TABLE.feltY * 1000} mm, rail +${TABLE.railRise * 1000} mm`);
  for (const m of ["Vince", "Donnie"] as const) {
    for (const r of readClipSteps(seated, m, part)) {
      if (r.side === "L" && r.under === 0) continue;
      console.log(`${m} ${tier} ${r.clip} step ${String(r.step).padStart(2)} ${r.side}: under ${String(r.under).padStart(4)} of ${r.of}, lowest ${r.lowestMm === null ? "  (outside)" : r.lowestMm.toFixed(1).padStart(7) + " mm"}; wrist ${r.wristRMm.toFixed(0)} mm from the middle, ${r.wristOverMm.toFixed(0)} mm over the felt`);
    }
  }
  seated.leave();
};

if (process.argv[1] && process.argv[1].endsWith("topuphands.tool.ts")) void main();

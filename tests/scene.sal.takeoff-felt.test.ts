// B3729 (2) (the lead, Dec 8, 2026): THE HAND THAT TAKES A THING OFF THE TABLE AND THE FELT.
//
// THE ROW, each tier: on ages 0 to 135 of a take-off no finger point and no palm point of the measure lies more
// than 1 mm under the felt inside the table's radius.
//
// THE STAGE (that of tests/scene.sal.takeoff-fingers.test.ts): night.later seed 1987, the clippers bought on
// tick 30, the bought thing named for the take-off after 600 ticks and kept named; Sal on his seat, drawn as the
// game draws, the field written after each step of the night as the shop writes it.
//
// THE MEASURE (the points of tests/scene.sal.serve.test.ts row 8, and the palm beside them): every skinned
// vertex of the man with 0.25 or more of its weight on the reaching side's finger bones is a finger point; every
// other vertex with 0.5 or more of its weight on hand_<side> is a palm point. Each is skinned as the tick is
// drawn; where it stands inside TABLE.radius of the table's middle, its height over TABLE.feltY is read.
//
// AS THIS FILE WAS FIRST WRITTEN (red, no mend in its commit; MEASURED on 94d04519, Dec 8, 2026, after the
// fingers' mends (a), (a2), (b), (c1) and (c2) of B3714 (2)): the print is in the commit's message.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { TABLE } from "../src/scenes/table/layout";

// The lead's B3729 (2).
const UNDER_FELT_M = 0.001;
const LAST_AGE_READ = 135;
const BUY_ON_TICK = 30;
const NAMED_AFTER_TICKS = 600;
const mm = (m: number): string => (m * 1000).toFixed(1);

interface Part {
  /** How many points of the part the man has. */
  points: number;
  /** The lowest point's height over the felt (under it: less than 0), its age and the bone it hangs on most. */
  lowestM: number;
  lowestAge: number;
  lowestBone: string;
  /** The ages on which a point lies more than the bar under the felt. */
  agesUnder: number[];
}
interface Read {
  side: "L" | "R";
  fingers: Part;
  palm: Part;
}
interface Points {
  mesh: THREE.SkinnedMesh;
  verts: number[];
  bone: string[];
}

const runsOf = (ages: number[]): string => {
  const out: [number, number][] = [];
  for (const a of ages) {
    const last = out[out.length - 1];
    if (last && a === last[1] + 1) last[1] = a;
    else out.push([a, a]);
  }
  return (
    out.map(([p, q]) => (p === q ? `${p}` : `${p} to ${q}`)).join(", ") ||
    "none"
  );
};

const readTakeOff = async (tier: "rough" | "film"): Promise<Read> => {
  await readTheList();
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  try {
    man.stepped = false;
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const hands = scriptedHands(
      config,
      tablePort,
      night.engine.ctx.random,
      [],
    ) as unknown as {
      at(tick: number, w: Readonly<World>): Inputs;
    };
    let n = 0;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = hands.at(tick, w);
        if (n === BUY_ON_TICK) inputs.presses.push("shop.buy:clippers");
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    for (let i = 0; i < NAMED_AFTER_TICKS; i++) night.engine.step(1);
    const thing = world.things.list.find(
      (t) => typeof t.data?.bought === "string" && t.where === "table",
    );
    expect(
      thing,
      `${tier}: a bought thing lies on the table at tick ${world.tick}`,
    ).toBeDefined();
    const named = { thing: thing!.id, since: world.tick + 1 };
    const side = thing!.p[0] < 0 ? "R" : "L";
    const FINGER = new RegExp(
      `^(thumb|index|middle|ring|little)_[123]_${side}$`,
    );
    const sets: { fingers: Points[]; palm: Points[] } = {
      fingers: [],
      palm: [],
    };
    man.root.traverse((o) => {
      const sm = o as THREE.SkinnedMesh;
      if (!sm.isSkinnedMesh) return;
      const pos = sm.geometry.getAttribute("position");
      const sIdx = sm.geometry.getAttribute("skinIndex");
      const sWt = sm.geometry.getAttribute("skinWeight");
      if (!pos || !sIdx || !sWt) return;
      const names = sm.skeleton.bones.map((b) => b.name);
      const f: Points = { mesh: sm, verts: [], bone: [] };
      const p: Points = { mesh: sm, verts: [], bone: [] };
      for (let i = 0; i < pos.count; i++) {
        let wF = 0;
        let wP = 0;
        let best = -1;
        let bestW = -1;
        for (let k = 0; k < 4; k++) {
          const bi = sIdx.getComponent(i, k);
          const bw = sWt.getComponent(i, k);
          if (bw <= 0) continue;
          if (FINGER.test(names[bi]!)) wF += bw;
          if (names[bi] === `hand_${side}`) wP += bw;
          if (bw > bestW) {
            bestW = bw;
            best = bi;
          }
        }
        if (wF >= 0.25) {
          f.verts.push(i);
          f.bone.push(names[best]!);
        } else if (wP >= 0.5) {
          p.verts.push(i);
          p.bone.push(names[best]!);
        }
      }
      if (f.verts.length) sets.fingers.push(f);
      if (p.verts.length) sets.palm.push(p);
    });
    const part = (list: Points[]): Part => ({
      points: list.reduce((s, x) => s + x.verts.length, 0),
      lowestM: Infinity,
      lowestAge: -1,
      lowestBone: "",
      agesUnder: [],
    });
    const out: Read = {
      side,
      fingers: part(sets.fingers),
      palm: part(sets.palm),
    };
    expect(
      out.fingers.points,
      `${tier}: finger points on side ${side}`,
    ).toBeGreaterThan(0);
    expect(
      out.palm.points,
      `${tier}: palm points on side ${side}`,
    ).toBeGreaterThan(0);
    const v = new THREE.Vector3();
    for (let i = 0; i <= LAST_AGE_READ; i++) {
      night.engine.step(1);
      (world.shop as { takeOff: unknown }).takeOff = { ...named };
      man.drawAt(world as never, world.tick);
      const age = world.tick - named.since;
      man.root.updateMatrixWorld(true);
      for (const [list, to] of [
        [sets.fingers, out.fingers],
        [sets.palm, out.palm],
      ] as const) {
        let low = Infinity;
        let lowBone = "";
        for (const s of list) {
          s.mesh.skeleton.update();
          const pos = s.mesh.geometry.getAttribute("position");
          for (let k = 0; k < s.verts.length; k++) {
            const vi = s.verts[k]!;
            v.fromBufferAttribute(pos, vi);
            s.mesh.applyBoneTransform(vi, v);
            v.applyMatrix4(s.mesh.matrixWorld);
            if (Math.hypot(v.x, v.z) >= TABLE.radius) continue;
            const h = v.y - TABLE.feltY;
            if (h < low) {
              low = h;
              lowBone = s.bone[k]!;
            }
          }
        }
        if (low < -UNDER_FELT_M) to.agesUnder.push(age);
        if (low < to.lowestM) {
          to.lowestM = low;
          to.lowestAge = age;
          to.lowestBone = lowBone;
        }
      }
    }
    return out;
  } finally {
    man.dispose();
  }
};

describe(
  "B3729 (2): the hand that takes a thing off the table stays over the felt",
  () => {
    for (const tier of ["rough", "film"] as const) {
      it(`${tier}: on ages 0 to ${LAST_AGE_READ} of a take-off no finger or palm point lies more than ${UNDER_FELT_M * 1000} mm under the felt inside the table's radius`, async () => {
        const r = await readTakeOff(tier);
        const line = (nm: string, p: Part): string =>
          `${nm} (${p.points} points): lowest ${mm(p.lowestM)} mm over the felt (age ${p.lowestAge}, ${p.lowestBone}); ages over ${UNDER_FELT_M * 1000} mm under: ${runsOf(p.agesUnder)} (${p.agesUnder.length})`;
        const print = `${tier} hand_${r.side}: ${line("fingers", r.fingers)}; ${line("palm", r.palm)}`;
        console.log(`MEASURED B3729 (2) ${print}`);
        expect(
          r.fingers.agesUnder.length + r.palm.agesUnder.length,
          print,
        ).toBe(0);
      }, 120_000);
    }
  },
);

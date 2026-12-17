// B3765 (i) (the lead, Dec 8, 2026): THE FINGERS AND THE THING AS HE BEGINS TO CARRY IT.
//
// THE ROW, each tier: on ages 60 to 67 of a take-off no finger point of the measure stands more than 2.0 mm in
// the thing he takes.
//
// THE STAGE (that of tests/scene.sal.takeoff-fingers.test.ts): night.later seed 1987, the clippers bought on
// tick 30, the bought thing named for the take-off once it lies asleep on the table (B9566; never before 600
// ticks) and kept named; Sal on his seat, drawn as the game draws, the field written after each step of the
// night as the shop writes it.
//
// THE MEASURE (that of tests/scene.sal.serve.test.ts row 8): every skinned vertex of the man with 0.25 or more
// of its weight on the reaching side's finger bones, skinned as the tick is drawn; how deep it stands in the
// thing where the world has it on that tick (`thingSignedDepth` of src/scenes/sal/built/serve.ts: the kind's
// shape and size, not the drawn mesh). Ages 38 to 59 (the touch) and 68 to 190 (the carry) are printed beside,
// under no bar here.
//
// AS THIS FILE WAS FIRST WRITTEN (red, no mend in its commit; MEASURED on 94d04519, Dec 8, 2026): rough 13.6 mm
// (age 61), film 16.2 mm (age 61). With one hold a take-off (B3714 (2c)) the fingers stand as he carries from
// age 60 on, while the hand comes to its place against the thing only at age 68: at the touch his arm, at the
// lean's cap, does not reach the hold's target (22.5 mm short on rough, 28.4 mm on film).
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
import { seatSal } from "../src/scenes/sal/built/man";
import { thingSignedDepth } from "../src/scenes/sal/built/serve";
import { kindOf } from "../src/scenes/table/kinds";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";

// The lead's B3765 (i).
const IN_THING_M = 0.002;
const FIRST_AGE = 60;
const LAST_AGE = 67;
const LAST_AGE_READ = 190;
const BUY_ON_TICK = 30;
const NAMED_AFTER_TICKS = 600;
// The latest tick by which the bought thing must lie on the table (B9566): a wait past it is a miss, not a wait.
const SETTLED_BY_TICK = 3000;
const mm = (m: number): string => (m * 1000).toFixed(1);

interface Read {
  side: "L" | "R";
  points: number;
  /** The deepest finger point in the thing, by age (metres; under 0: clear of it). */
  deepest: Map<number, number>;
}
interface Points {
  mesh: THREE.SkinnedMesh;
  verts: number[];
}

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
    // B9566 (the lead, Dec 16, 2026): the take-off is named from the tick the world itself has the bought
    // thing down, asleep on the table, and not from a count of ticks; never before the stage's 600. MEASURED
    // on b19ad7397 that day: the order of tick 30 is not served before tick 570, the thing first leaves his
    // hand on 771 and lies asleep on the table on 851, so that at tick 600 there was no thing to name.
    const lying = () =>
      world.things.list.find(
        (t) =>
          typeof t.data?.bought === "string" &&
          t.where === "table" &&
          t.asleep === true,
      );
    let thing = lying();
    while (
      (!thing || world.tick < NAMED_AFTER_TICKS) &&
      world.tick < SETTLED_BY_TICK
    ) {
      night.engine.step(1);
      thing = lying();
    }
    expect(
      thing,
      `${tier}: a bought thing lies asleep on the table by tick ${world.tick}`,
    ).toBeDefined();
    console.log(
      `MEASURED B9566 ${tier}: the bought ${thing!.kind} lies asleep on the table at tick ${world.tick}; the take-off is named from ${world.tick + 1}`,
    );
    const named = { thing: thing!.id, since: world.tick + 1 };
    const side = thing!.p[0] < 0 ? "R" : "L";
    const kind = kindOf(thing!.kind);
    const FINGER = new RegExp(
      `^(thumb|index|middle|ring|little)_[123]_${side}$`,
    );
    const sets: Points[] = [];
    man.root.traverse((o) => {
      const sm = o as THREE.SkinnedMesh;
      if (!sm.isSkinnedMesh) return;
      const pos = sm.geometry.getAttribute("position");
      const sIdx = sm.geometry.getAttribute("skinIndex");
      const sWt = sm.geometry.getAttribute("skinWeight");
      if (!pos || !sIdx || !sWt) return;
      const names = sm.skeleton.bones.map((b) => b.name);
      const f: Points = { mesh: sm, verts: [] };
      for (let i = 0; i < pos.count; i++) {
        let wF = 0;
        for (let k = 0; k < 4; k++) {
          const bw = sWt.getComponent(i, k);
          if (bw > 0 && FINGER.test(names[sIdx.getComponent(i, k)]!)) wF += bw;
        }
        if (wF >= 0.25) f.verts.push(i);
      }
      if (f.verts.length) sets.push(f);
    });
    const out: Read = {
      side,
      points: sets.reduce((s, x) => s + x.verts.length, 0),
      deepest: new Map(),
    };
    expect(
      out.points,
      `${tier}: finger points on side ${side}`,
    ).toBeGreaterThan(0);
    const v = new THREE.Vector3();
    for (let i = 0; i <= LAST_AGE_READ; i++) {
      night.engine.step(1);
      (world.shop as { takeOff: unknown }).takeOff = { ...named };
      man.drawAt(world as never, world.tick);
      const age = world.tick - named.since;
      const live = world.things.list.find((t) => t.id === thing!.id);
      if (!live || (live.where !== "table" && live.where !== "air")) continue;
      man.root.updateMatrixWorld(true);
      let deep = -Infinity;
      for (const s of sets) {
        s.mesh.skeleton.update();
        const pos = s.mesh.geometry.getAttribute("position");
        for (let k = 0; k < s.verts.length; k++) {
          const vi = s.verts[k]!;
          v.fromBufferAttribute(pos, vi);
          s.mesh.applyBoneTransform(vi, v);
          v.applyMatrix4(s.mesh.matrixWorld);
          const d = thingSignedDepth(
            [v.x, v.y, v.z],
            live.p,
            live.q,
            kind.shape,
            kind.size,
          );
          if (d > deep) deep = d;
        }
      }
      out.deepest.set(age, deep);
    }
    return out;
  } finally {
    man.dispose();
  }
};

describe("B3765 (i): the fingers are not in the thing as he begins to carry it", () => {
  for (const tier of ["rough", "film"] as const) {
    it.skipIf(!builtOnDisk(tier))(
      `${tier}: on ages ${FIRST_AGE} to ${LAST_AGE} of the clippers' take-off no finger point stands more than ${IN_THING_M * 1000} mm in the thing`,
      async () => {
        const r = await readTakeOff(tier);
        const most = (a: number, b: number): { m: number; age: number } => {
          let m = -Infinity;
          let age = -1;
          for (let x = a; x <= b; x++) {
            const d = r.deepest.get(x);
            if (d !== undefined && d > m) {
              m = d;
              age = x;
            }
          }
          return { m, age };
        };
        const ages: number[] = [];
        for (let a = FIRST_AGE; a <= LAST_AGE; a++) ages.push(a);
        for (const a of ages)
          expect(
            r.deepest.has(a),
            `${tier}: age ${a} was read with the thing in the room`,
          ).toBe(true);
        const bar = most(FIRST_AGE, LAST_AGE);
        const touch = most(38, 59);
        const carry = most(68, LAST_AGE_READ);
        const print = `${tier} hand_${r.side} (${r.points} finger points): deepest in the thing on ages ${FIRST_AGE} to ${LAST_AGE} ${mm(bar.m)} mm (age ${bar.age}); by age: ${ages.map((a) => `${a} ${mm(r.deepest.get(a)!)}`).join(", ")}; no bar: ages 38 to 59 ${mm(touch.m)} mm (age ${touch.age}), ages 68 to ${LAST_AGE_READ} ${mm(carry.m)} mm (age ${carry.age})`;
        console.log(`MEASURED B3765 (i) ${print}`);
        expect(bar.m, print).toBeLessThanOrEqual(IN_THING_M);
      },
      120_000,
    );
  }
});

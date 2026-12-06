// NO HAND GETS MORE WRIST STEPS OVER 60 MM THAN ON THE BASE (the lead's rulings B1051 (3), Dec 5, 2026: "a hand
// with more wrist steps over 60 mm in the nights than before is NOT MET", and B1414 (1), Dec 6, 2026: "no hand with
// more wrist steps over 60 mm than on the base caf5727a, clip alone and in the nights. Your scratch reader becomes a
// row in a test file of your own before the next push, so that the wrist is read every time").
//
// What it reads: each built man on both tiers, EVERY clip of his file, every step as the file holds it
// (`pose(name, step)`: no look, no breath, no night, no reach's pacing). At each step the two wrists (the bones
// hand_L and hand_R) in the room; a wrist's step is its way from one step of the clip to the next, and the way
// from the clip's last step to its first is read with them (every clip ends at his rest and is entered from it).
// The bar's own number is 60 mm (B843 (2): said here, not tuned toward). This is the clip alone; the nights' count
// is not read here.
//
// The base: the men's builder's commit caf5727a, read by this same measure (MEASURED, Dec 6, 2026, the same on both
// tiers). A clip and hand not in BASE had 0 steps over 60 mm there. The right hands' steps of the money clips are
// the files' own (in the game the reach paces the way in to the stacks, tests/men.reach.test.ts); Donnie's left
// hand's two steps of swap-cards.1 (89.2 mm) are on the base and the men's builder's (B1414 (2)). Donnie's left
// hand had 6, 6 and 3 steps over 60 mm (63.4 mm) in show-his-cards.1, .2 and .3 on the base; they are 0 since
// the arms' commits, and the bar here is the base's count, so those three rows hold room they do not use.
//
// It fails on the files before (MEASURED by this test on the four body files of this branch's commit 64ebf23d laid
// in this tree, uncommitted, then put back, Dec 6, 2026, both tiers the same): Vince's left hand 6 steps over
// 60 mm in pull-in-the-pot.1 (82.0 mm), 4 in fold.1, 5 in fold.2, 5 in ask-for-cards.1 (123.1 mm) and 3 in
// show-his-cards.1 (101.7 mm), 0 on the base in each; Donnie's right hand 1 in ask-for-cards.3 (65.8 mm), 0 on
// the base. The cause: way points round the men's standing glasses (the lead's ruling B1402 (2)) written without
// reading the wrist. The mend is by a shorter way and equal steps, never by a longer clip.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";

type Man = "Vince" | "Donnie";
type Tier = "rough" | "film";
type Side = "L" | "R";
/** The bar: metres of a wrist in one step of a clip. */
const BAR_M = 0.06;

/** Steps over the bar on the base caf5727a, by the clip's name after "<man>.action." and the hand: [left, right]. */
const BASE: Record<Man, Record<string, readonly [number, number]>> = {
  Vince: {
    "push-a-bet.1": [0, 2], "push-a-bet.2": [0, 2], "push-a-bet.3": [0, 2],
    "call.1": [0, 2], "call.2": [0, 2], "call.3": [0, 2],
    "raise.1": [0, 2], "raise.2": [0, 2], "raise.3": [0, 2],
  },
  Donnie: {
    "push-a-bet.1": [0, 1], "push-a-bet.2": [0, 2],
    "call.1": [0, 1], "call.2": [0, 2],
    "raise.1": [0, 1], "raise.2": [0, 1], "raise.3": [0, 2],
    "swap-cards.1": [2, 0],
    "show-his-cards.1": [6, 0], "show-his-cards.2": [6, 0], "show-his-cards.3": [3, 0],
  },
};

interface Built {
  pose(name: string, step: number): void;
  root: THREE.Object3D;
  clips: ReadonlyMap<string, { steps: number }>;
  bones: readonly THREE.Object3D[];
}

const join = async (who: Man, tier: Tier): Promise<Built> => {
  const b = await parseGlb(repoPath("public", "assets", "men", `${who.toLowerCase()}-body.${tier}.glb`));
  if (who === "Vince") {
    const man = joinVince({ config, body: b.scene, animations: b.animations, tier } as never);
    seatVince(man, config);
    return man as unknown as Built;
  }
  const man = joinDonnie({ config, body: b.scene, animations: b.animations, tier } as never);
  seatDonnie(man, config);
  return man as unknown as Built;
};

interface Row { clip: string; side: Side; over: number; base: number; longestMm: number; atStep: number }
const readMan = async (who: Man, tier: Tier): Promise<Row[]> => {
  const man = await join(who, tier);
  const rows: Row[] = [];
  for (const [name, clip] of man.clips) {
    const short = name.slice(name.indexOf(".action.") + 8);
    for (const side of ["L", "R"] as const) {
      const wrist = man.bones.find((o) => o.name === `hand_${side}`)!;
      const at: THREE.Vector3[] = [];
      for (let step = 0; step < clip.steps; step++) {
        man.pose(name, step);
        man.root.updateMatrixWorld(true);
        at.push(wrist.getWorldPosition(new THREE.Vector3()));
      }
      let over = 0, longest = 0, atStep = 0;
      for (let step = 0; step < clip.steps; step++) {
        const d = at[step]!.distanceTo(at[(step + clip.steps - 1) % clip.steps]!);
        if (d > BAR_M) over++;
        if (d > longest) { longest = d; atStep = step; }
      }
      rows.push({ clip: short, side, over, base: BASE[who][short]?.[side === "L" ? 0 : 1] ?? 0, longestMm: Math.round(longest * 10000) / 10, atStep });
    }
  }
  return rows;
};

describe("the wrists' steps of every clip, the clip alone (B1051 (3), B1414 (1))", () => {
  for (const who of ["Vince", "Donnie"] as const) {
    for (const tier of ["rough", "film"] as const) {
      it(`${who}, ${tier}: no clip gives a hand more wrist steps over 60 mm than the base caf5727a had`, async () => {
        const rows = await readMan(who, tier);
        const sum = (side: Side, k: "over" | "base"): number => rows.filter((r) => r.side === side).reduce((a, r) => a + r[k], 0);
        const more = rows.filter((r) => r.over > r.base);
        const longest = (side: Side): Row => rows.filter((r) => r.side === side && r.over === 0).reduce((a, r) => (r.longestMm > a.longestMm ? r : a));
        const lL = longest("L"), lR = longest("R");
        console.log(
          `MEASURED ${who} ${tier} (the clip alone, ${rows.length / 2} clips): wrist steps over 60 mm, base -> this file: left ${sum("L", "base")} -> ${sum("L", "over")}, right ${sum("R", "base")} -> ${sum("R", "over")}; ` +
            `clips with more than the base ${more.length}${more.length ? ` (${more.map((r) => `${r.clip} ${r.side} ${r.base} -> ${r.over}, ${r.longestMm} mm at step ${r.atStep}`).join("; ")})` : ""}; ` +
            `the longest step of a clip with none over: left ${lL.longestMm} mm (${lL.clip} step ${lL.atStep}), right ${lR.longestMm} mm (${lR.clip} step ${lR.atStep})`,
        );
        expect(rows.length).toBeGreaterThan(0);
        for (const r of rows) expect(r.over, `${who} ${tier} ${r.clip}, the ${r.side === "L" ? "left" : "right"} wrist: steps over 60 mm (longest ${r.longestMm} mm at step ${r.atStep}); the base had ${r.base}`).toBeLessThanOrEqual(r.base);
      });
    }
  }
});

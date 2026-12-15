// THE FOLLOW, FOURTH FORM (the lead's B5372 (4), Dec 9, 2026): "a form in which what is DRAWN goes in six equal
// steps". Bars written before any build: kit/notes/men_follow_hand_bars4.txt, L1 to L4 (L5 to L9 are read by a
// probe on two trees and by the gate, not here).
// After the last let go of a push that takes a stack the clip's own wrist stands for up to two drawn steps while
// what it let go goes on alone. The form (src/scenes/men/reach.ts, REACH.goOnSteps) has the wrist go on at once,
// along the reach's own wanted way, in straight steps of one length.
// What is read: the page's night (night.first, seed 2, the sound's list read first), the two built men of the rough
// tier seated with their givers registered, the engine stepped to tick 3,604, Vince drawn on every tick; his ante
// since tick 3,540 (clip vince.action.push-a-bet.3, the let go on tick 3,580): the wrist's joint (hand_R) on the
// let go's whole step and on the six after it.
//   ROW 2 (L1; the numbers of the lead's bar G1, B5155 (2), not moved): each of the six drawn steps 6.9 to 7.3 mm.
//   ROW 3 (L2; the forecast, 7.166 mm): each within 0.10 mm of it; the longest less the shortest at most 0.10 mm.
//   ROW 4 (L3): none of the first two under REACH.stillM (4 mm).
//   ROW 5 (L4): the form's own arithmetic by clip and grab of both men: n and the one step length as the forecast
//     has them, within 0.01 mm; on no step the wrist under the reach's floor for that step's own pose.
// No bar is tuned: 6.9 to 7.3 is the lead's, the rest are the forecast's numbers as written before the build.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, World } from "../src/core/world";
import { REACH } from "../src/scenes/men/reach";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { MEN, seatMen, type Man, type Seated } from "./men.reach.helpers";

/** The place the bars name. */
const SINCE = 3540;
// 3,580 from Dec 15, 2026 (it was 3,576): Vince's two piles were laid apart (the lead's B8025 item 4 (i), the
// table's layout.ts), the ante's stack lies farther from the clip's own reach, and the reach's rule (a) has the
// touch and the let go one whole step later (reach.ts, `late`). The bars L1 to L4 are not moved: only the tick
// they are read from. Typed by the table's first builder on the joiner's red; the men's builder is told.
const LET_GO = 3580;
const CLIP = "vince.action.push-a-bet.3";
const N = 6;
/** The lead's G1, metres. */
const G1 = [0.0069, 0.0073] as const;
/** The forecast's one step for this ante, and how near each drawn step is asked to it. Metres. */
const FORECAST_M = 0.007166;
const NEAR_M = 0.0001;
/** The forecast's arithmetic by clip and grab: n and the one step in mm (null: the form does nothing). Within this, mm. */
const TABLE_NEAR_MM = 0.01;
const TABLE: Record<Man, Record<string, ([number, number] | null)[]>> = {
  Vince: {
    "vince.action.call.1": [[4, 6.141]],
    "vince.action.call.2": [[4, 10.977]],
    "vince.action.call.3": [[4, 6.141]],
    "vince.action.push-a-bet.1": [[4, 6.141]],
    "vince.action.push-a-bet.2": [[4, 10.977]],
    "vince.action.push-a-bet.3": [[6, 7.166], [4, 10.977]],
    "vince.action.raise.1": [[6, 5.845], [4, 6.141]],
    "vince.action.raise.2": [[4, 6.141]],
    "vince.action.raise.3": [[4, 6.141]],
  },
  Donnie: {
    "donnie.action.call.1": [[3, 3.596]],
    "donnie.action.call.2": [null],
    "donnie.action.call.3": [[4, 2.698]],
    "donnie.action.push-a-bet.1": [[4, 2.698]],
    "donnie.action.push-a-bet.2": [[4, 2.698]],
    "donnie.action.push-a-bet.3": [null],
    "donnie.action.raise.1": [null],
    "donnie.action.raise.2": [[4, 4.888]],
    "donnie.action.raise.3": [[4, 1.796]],
  },
};
/** Under the floor by more than this counts (the forecast's print has 0.001 mm places). Metres. */
const UNDER_M = 0.0000005;

interface GoOn { n: number; stepsM: number[]; todayM: number[]; aheadM: number[]; underM: number }
type GoOnOf = (clip: string, grab: number) => GoOn | null;

let seated: Seated | null = null;
let steps: number[] | null = null;
const mm = (m: number): string => (m * 1000).toFixed(3);

describe("the follow, fourth form: after its last let go the wrist goes on at once in equal drawn steps (B5372 (4))", () => {
  it("the read is made: night.first seed 2, rough, the list read, Vince's ante since tick 3,540 drawn to tick 3,604", async () => {
    seated = await seatMen("rough");
    try {
      const list = await readTheList();
      seated.enter();
      const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const vince = seated.men.Vince as unknown as { root: THREE.Object3D; bones: THREE.Object3D[]; drawAt(w: World, tick: number): { now: { name: string; step: number; as: string } } };
      const hand = vince.bones.find((o) => o.name === "hand_R")!;
      const at = new Map<number, THREE.Vector3>();
      let letGo = NaN;
      let clip = "";
      let since = NaN;
      let action = "";
      for (let n = 0; n < LET_GO + 4 * (N + 1) && !world.game.over; n++) {
        night.engine.step(1);
        const shown = vince.drawAt(world, world.tick);
        if (world.tick < LET_GO - 16) continue;
        if (world.tick === LET_GO - 16) {
          const sl = (world.men as unknown as Record<string, { action: string; actionSince: number }>).Vince!;
          [action, since, clip] = [String(sl.action), sl.actionSince, shown.now.name];
          for (const t of world.things.list as Thing[]) {
            if (t.kind !== "stack" || t.data.mvSeat !== "Vince") continue;
            const on = stepsOnMove(world.things.list, t);
            if (on && !on.alone) letGo = on.steps.letGo;
          }
        }
        if (world.tick % 4 !== 0) continue;
        vince.root.updateMatrixWorld(true);
        at.set(world.tick, hand.getWorldPosition(new THREE.Vector3()));
      }
      const out: number[] = [];
      for (let i = 1; i <= N; i++) out.push(at.get(LET_GO + 4 * i)!.distanceTo(at.get(LET_GO + 4 * (i - 1))!));
      steps = out;
      console.log(`MEASURED rough, night.first seed 2, ${list.timed}; tick ${world.tick}; Vince ${action} since ${since}, clip ${clip}, the let go ${letGo}; the wrist's ${N} drawn steps after it: ${out.map(mm).join(", ")} mm (sum ${mm(out.reduce((a, b) => a + b, 0))}); the step onto the let go's ${mm(at.get(LET_GO)!.distanceTo(at.get(LET_GO - 4)!))} mm; the step after the ${N}th ${mm(at.get(LET_GO + 4 * (N + 1))!.distanceTo(at.get(LET_GO + 4 * N)!))} mm`);
      expect([action, since, clip, letGo], "the place the bars name").toEqual(["ante", SINCE, CLIP, LET_GO]);
    } finally {
      seated.leave();
    }
  });

  it("L1: each of the wrist's six drawn steps after the let go is 6.9 to 7.3 mm", () => {
    expect(steps, "the row before made the read").not.toBeNull();
    const off = steps!.map((s, i) => ({ step: i + 1, mm: mm(s), in: s >= G1[0] && s <= G1[1] })).filter((r) => !r.in);
    expect(off, `${off.length} of ${N} steps outside 6.9 to 7.3 mm: ${steps!.map(mm).join(", ")}`).toEqual([]);
  });

  it("L2: each of the six is within 0.10 mm of the forecast's 7.166 mm, and the longest less the shortest is at most 0.10 mm", () => {
    expect(steps, "the first row made the read").not.toBeNull();
    const off = steps!.map((s, i) => ({ step: i + 1, mm: mm(s) })).filter((_, i) => Math.abs(steps![i]! - FORECAST_M) > NEAR_M);
    expect(off, `${off.length} of ${N} steps further than 0.10 mm from 7.166: ${steps!.map(mm).join(", ")}`).toEqual([]);
    expect(Math.max(...steps!) - Math.min(...steps!), `the longest less the shortest of ${steps!.map(mm).join(", ")}`).toBeLessThanOrEqual(NEAR_M);
  });

  it("L3: neither of the first two drawn steps after the let go is under REACH.stillM", () => {
    expect(steps, "the first row made the read").not.toBeNull();
    expect(steps!.slice(0, 2).filter((s) => s < REACH.stillM).map(mm), `the first two steps ${steps!.slice(0, 2).map(mm).join(", ")} mm against ${mm(REACH.stillM)}`).toEqual([]);
  });

  it("L4: the form's own arithmetic by clip and grab reads as the forecast (n, the one step within 0.01 mm), with no step under the floor of its own pose", () => {
    expect(seated, "the first row seated the men").not.toBeNull();
    const lines: string[] = [];
    const off: string[] = [];
    for (const man of MEN) {
      const reach = seated!.reach[man] as unknown as { clips: readonly string[]; grabsOf(clip: string): readonly unknown[]; goOnOf?: GoOnOf };
      expect(typeof reach.goOnOf, `${man}: the reach has the form (goOnOf)`).toBe("function");
      expect([...reach.clips].sort(), `${man}: the clips the forecast lists`).toEqual(Object.keys(TABLE[man]).sort());
      for (const clip of [...reach.clips].sort()) {
        const want = TABLE[man][clip]!;
        expect(reach.grabsOf(clip).length, `${clip}: its grabs`).toBe(want.length);
        want.forEach((w, grab) => {
          const way = reach.goOnOf!(clip, grab);
          const said = way ? `n ${way.n}, steps ${way.stepsM.map(mm).join(", ")} mm (without the form ${way.todayM.map(mm).join(", ")}), ahead ${way.aheadM.map(mm).join(", ")}, under the floor ${mm(way.underM)}` : "nothing";
          lines.push(` ${clip} grab ${grab}: ${said}`);
          if (w === null) {
            if (way) off.push(`${clip} grab ${grab}: the forecast has nothing, the form ${said}`);
            return;
          }
          if (!way) return void off.push(`${clip} grab ${grab}: the forecast has n ${w[0]}, ${w[1]} mm, the form nothing`);
          if (way.n !== w[0] || way.stepsM.length !== w[0] || way.stepsM.some((s) => Math.abs(s * 1000 - w[1]) > TABLE_NEAR_MM)) off.push(`${clip} grab ${grab}: the forecast has n ${w[0]}, ${w[1]} mm, the form ${said}`);
          if (way.underM > UNDER_M) off.push(`${clip} grab ${grab}: the wrist ${mm(way.underM)} mm under the floor of a step's own pose`);
        });
      }
    }
    console.log(`MEASURED the form by clip and grab:\n${lines.join("\n")}`);
    expect(off).toEqual([]);
  });
});

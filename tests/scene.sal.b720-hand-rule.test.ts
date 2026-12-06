// B720 (lead, Dec 5, 2026): "IN AN OVERRUN THE STACKS DO NOT SLIDE ALONE: NOTHING ON THE TABLE MOVES WITHOUT THE HAND."
//
// (a) No Sal action's touch may come after its cutAt (sal.action.call.2 chips_grab@20 / call_set@25 and
//     sal.action.top-up-his-money.1 wallet_out@16 / chips_grab@24 hold actionUntil through letGo without
//     moving busyUntil, so wait growth for the player and other men is 0.000 s).
// (b) Over hand.whole (seeds 2, 5, 9) and night.first (seed 2): at every tick in which a chip, stack, card,
//     or glass of Sal's moves under Sal's StepsGiver / sip carry, a hand of his holds it (rides at holdAt)
//     or it is in the flight of a toss/slide thrown by one of the named clips below (<= 60 mm/tick). 0 ticks
//     otherwise (0 overrun slides where touch > cutAt; 0 noSteps on discard).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { joinFromDisk, builtOnDisk } from "../src/scenes/sal/built/testing";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { playedFor } from "../src/scenes/sal/built/played";
import {
  STEPS,
  forgetNoSteps,
  handStepsOf,
  moveOf,
  placeOnMove,
  type HandMove,
  type HandSteps,
} from "../src/scenes/table/handsteps";

/** Named Sal clips that throw or slide a table thing into post-release flight after `letGo`. */
export const SAL_TOSS_CLIPS: ReadonlySet<string> = new Set([
  "sal.action.deal.1",
  "sal.action.deal.2",
  "sal.action.deal.3",
  "sal.action.deal-the-draw.1",
  "sal.action.deal-the-draw.2",
  "sal.action.deal-the-draw.3",
  "sal.action.push-a-bet.1",
  "sal.action.push-a-bet.2",
  "sal.action.push-a-bet.3",
  "sal.action.call.1",
  "sal.action.call.2",
  "sal.action.call.3",
  "sal.action.raise.1",
  "sal.action.raise.2",
  "sal.action.raise.3",
  "sal.action.fold.1",
  "sal.action.fold.2",
  "sal.action.fold.3",
  "sal.action.pull-in-the-pot.1",
  "sal.action.pull-in-the-pot.2",
  "sal.action.pull-in-the-pot.3",
  "sal.action.push-the-pot.1",
  "sal.action.push-the-pot.2",
  "sal.action.push-the-pot.3",
  "sal.action.top-up-his-money.1",
  "sal.action.ask-for-cards.1",
  "sal.action.ask-for-cards.2",
  "sal.action.ask-for-cards.3",
  "sal.action.swap-cards.1",
]);

const dist3 = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe.skipIf(!builtOnDisk("rough"))("B720: Sal hand rule — no overrun slides, nothing moves without his hand or a named clip toss", () => {
  let sal: BuiltSal;
  let clipNames: ReadonlySet<string>;
  let unregister: () => void;
  const tickHz = clockNumbers(config).tickHz;

  beforeAll(async () => {
    sal = await joinFromDisk("rough");
    const fr = frameOf("Sal", config);
    sal.root.position.set(fr.seat[0], fr.seat[1], fr.seat[2]);
    sal.root.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0);
    sal.root.scale.set(1, 1, 1);
    sal.root.updateMatrixWorld(true);
    clipNames = new Set(sal.clips.keys());
    unregister = registerSalHandSteps(sal, config);
  });

  afterAll(() => {
    unregister?.();
    sal?.dispose?.();
  });

  const auditRun = (preset: string, seed: number, maxTicks: number): void => {
    forgetNoSteps();
    const n = startNight({ preset, seed, mode: "capture", autoplay: true });
    const world = n.engine.world;

    const seen = new Map<string, { mv: HandMove; steps: HandSteps | null }>();
    const lastSig = new Map<string, string>();
    for (let t = 0; t < maxTicks; t++) {
      n.engine.step(1);
      for (const thing of world.things.list) {
        const d = thing.data;
        if (!d || d.mvSeat !== "Sal" || typeof d.mvSince !== "number") continue;
        const sig = `${d.mvKind}|${d.mvSince}|${d.mvActionSince ?? ""}|${d.mvCutAt ?? ""}`;
        if (lastSig.get(thing.id) === sig) continue;
        lastSig.set(thing.id, sig);
        const to: Vec3 = [
          typeof d.toX === "number" ? d.toX : thing.p[0],
          typeof d.toY === "number" ? d.toY : thing.p[1],
          typeof d.toZ === "number" ? d.toZ : thing.p[2],
        ];
        const mv = moveOf(thing, to);
        if (!mv) continue;
        const key = `${mv.kind}|${mv.thing}|${mv.first}|${mv.actionSince}`;
        const prev = seen.get(key);
        if (prev && prev.mv.cutAt === mv.cutAt) continue;
        seen.set(key, { mv, steps: handStepsOf(mv) });
      }
      if ((world.game.view as { nightOver?: boolean }).nightOver) break;
    }

    let touchAfterCut = 0;
    let discardNoSteps = 0;
    let unhandedFlightTicks = 0;
    let overStepBarTicks = 0;

    for (const { mv, steps } of seen.values()) {
      if (mv.kind === "discard" && !steps) discardNoSteps++;
      if (!steps) continue;

      // (a) No action's touch may come after its cutAt.
      if (mv.cutAt !== null && steps.touch > mv.cutAt) {
        touchAfterCut++;
        continue;
      }

      // (b) Every moving tick is either riding in Sal's hand or in flight of a named toss clip (<= 60 mm/tick).
      const clipName = playedFor(mv.action, mv.variant, clipNames).name;
      const isTossClip = clipName !== null && SAL_TOSS_CLIPS.has(clipName);
      let prev = placeOnMove(mv, steps, mv.first, tickHz).p;
      const endTick = Math.max(steps.letGo, mv.first) + 120;
      for (let tick = mv.first + 1; tick <= endTick; tick++) {
        const cur = placeOnMove(mv, steps, tick, tickHz);
        const stepM = dist3(prev, cur.p);
        if (stepM > 1e-5) {
          if (cur.part === "goes") {
            if (!isTossClip) unhandedFlightTicks++;
            if (stepM > STEPS.stepMostM + 1e-6) overStepBarTicks++;
          } else if (cur.part !== "rides" && cur.part !== "landed") {
            unhandedFlightTicks++;
          }
        }
        prev = cur.p;
        if (cur.part === "landed") break;
      }
    }

    const label = `${preset} seed=${seed}`;
    expect(touchAfterCut, `${label}: touch > cutAt overruns`).toBe(0);
    expect(discardNoSteps, `${label}: discard noSteps`).toBe(0);
    expect(unhandedFlightTicks, `${label}: ticks moving without hand or named toss clip`).toBe(0);
    expect(overStepBarTicks, `${label}: flight ticks > 60 mm`).toBe(0);
  };

  it("hand.whole seed 2: 0 touch > cutAt, 0 discard noSteps, 0 unhanded/over-60mm ticks", () => {
    auditRun("hand.whole", 2, 10000);
  });

  it("hand.whole seed 5: 0 touch > cutAt, 0 discard noSteps, 0 unhanded/over-60mm ticks", () => {
    auditRun("hand.whole", 5, 10000);
  });

  it("hand.whole seed 9: 0 touch > cutAt, 0 discard noSteps, 0 unhanded/over-60mm ticks", () => {
    auditRun("hand.whole", 9, 10000);
  });

  it("night.first seed 2 (first 35,000 ticks — all 9 move kinds / 10 Sal actions): 0 touch > cutAt, 0 discard noSteps, 0 unhanded/over-60mm ticks", () => {
    // B1369 (4): cap night.first seed 2 at 35,000 ticks (410 Sal moves covering every kind/action of the full
    // 66,819-tick night; no longer walks ticks 35,000..66,818) so the test stays <= 20,000 ms alone under the 30 s limit.
    auditRun("night.first", 2, 35000);
  });
});

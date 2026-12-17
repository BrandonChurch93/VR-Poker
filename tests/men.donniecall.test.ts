// B9404: Donnie's call of one stack that breaks his own roll, none of his lying (night.first seed 2, the roll out of
// his money on tick 41521). The played night is read: his hand's steps for the roll, its change and the paid stack,
// the money's counts, the wrist's and the stacks' steps. MEASURED before: no mark, the call drawn as variant 1, the
// roll gone with no hand's steps, four stacks of change with no stamp.
import * as THREE from "three";
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { REACH } from "../src/scenes/men/reach";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen } from "./men.reach.helpers";

it("Donnie's call on his own roll's break is his hand's: seed 2", async () => {
  const seated = await seatMen("rough");
  try {
    await readTheList();
    const { engine } = startNight({ preset: "night.first", mode: "capture", seed: 2, autoplay: true });
    const w = engine.world as World;
    const man = seated.men.Donnie;
    const wrist = man.root.getObjectByName("hand_R")!;
    const first = 41521, since = 41524, k = 4;
    const ids = [15, 16, 17, 18, 19].map((i) => "stack.Donnie." + i);
    let start = 0, pot = 0, wristAt = 0, was: THREE.Vector3 | null = null, wristMost = 0, stackMost = 0, between = 0;
    const last = new Map<string, THREE.Vector3>();
    while (w.tick < since + 30 * k && !w.game.over) {
      engine.step(1);
      const t = w.tick;
      if (t < first - 1) continue;
      const view = w.game.view!, list = w.things.list;
      const roll = list.find((o) => o.id === "roll.Donnie.0")!;
      if (t === first - 1) {
        start = view.seats.Donnie.stacks;
        pot = view.potStacks;
        expect([roll.where, roll.owner, roll.data.spot === "gone"]).toEqual(["table", "Donnie", false]);
        continue;
      }
      // The game's counts: one stack to the pot, from the break's tick to his let go (step 12) and its slide.
      if (t <= since + 20 * k) expect([view.seats.Donnie.stacks, view.potStacks], "tick " + t).toEqual([start - 1, pot + 1]);
      if (t === first) expect([roll.data.mvOwn, roll.data.mvSeat, roll.data.mvKind]).toEqual([first, "Donnie", "roll_in"]);
      if (t < since + 1) continue;
      const s = w.men.Donnie;
      if (t === since + 1) expect([s.action, s.variant, s.actionSince]).toEqual(["call", 2, since]);
      man.drawAt(w, t);
      man.root.updateMatrixWorld(true);
      const hand = wrist.getWorldPosition(new THREE.Vector3());
      if (was && t <= since + 13 * k) {
        const step = hand.distanceTo(was);
        if ((t - since) % k) between = Math.max(between, step);
        else {
          if (step > wristMost) wristAt = t;
          wristMost = Math.max(wristMost, step);
        }
      }
      was = hand;
      // The roll: his hand's from step 2 to the tick before step 3, where it lay until then, away after.
      if (t <= since + 3 * k - 1) {
        const on = stepsOnMove(list, roll)!;
        expect([on.alone ?? false, on.steps.touch, on.steps.letGo], "roll, tick " + t).toEqual([false, since + 2 * k, since + 3 * k - 1]);
      }
      expect(roll.where === "away", "roll away, tick " + t).toBe(t >= since + 3 * k);
      // The five stacks: each his hand's; the change let go on step 8, the paid stack on step 12.
      for (const [i, id] of ids.entries()) {
        const o = list.find((x) => x.id === id)!;
        const d = drawnOnMove(w, o, t);
        const at = new THREE.Vector3(...(d?.p ?? o.p));
        const prev = last.get(id);
        if (prev && t > since + 3 * k) stackMost = Math.max(stackMost, at.distanceTo(prev));
        last.set(id, at);
        expect([o.owner, o.data.spot], id + " tick " + t).toEqual(i === 0 ? [null, "pot"] : ["Donnie", "pile"]);
        if (t <= since + 8 * k) {
          const on = stepsOnMove(list, o)!;
          expect([on.alone ?? false, on.steps.touch, on.steps.letGo], id + " tick " + t).toEqual([false, since + 3 * k, since + (i === 0 ? 12 : 8) * k]);
        }
      }
    }
    console.log(`MEN DONNIE CALL seed 2: wrist's longest step of his body ${(wristMost * 1000).toFixed(1)} mm (tick ${wristAt}, his step ${(wristAt - since) / k}), between steps ${(between * 1000).toFixed(3)} mm; a stack's longest step in a tick ${(stackMost * 1000).toFixed(1)} mm`);
    for (const [i, id] of ids.entries()) {
      const o = w.things.list.find((x) => x.id === id)!;
      expect([o.where, o.data.path === true, o.owner], id + " at rest").toEqual(["table", false, i === 0 ? null : "Donnie"]);
    }
    expect(between, "his hand stands between the steps of his body").toBeLessThan(1e-6);
    expect(wristMost, "the wrist's step of his body").toBeLessThanOrEqual(REACH.stepMostM + 1e-9);
    expect(stackMost, "a stack's step in a tick").toBeLessThanOrEqual(0.060 + 1e-9);
  } finally { seated.leave(); }
}, 600000);

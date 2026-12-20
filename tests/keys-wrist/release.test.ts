// The keys follow a pot push. The reaching hand needs full IK on the next
// tick, but the other wrist is still on the very same step of the push.
import { Vector3 } from "three";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { sinceBodyStep } from "../../src/scenes/men/lookhold";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { KEYS_ACTION, KEYS_TAKE } from "../../src/scenes/sal/built/keys";
import { seatSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { marksOf } from "../../src/scenes/sal/puppet/api";
import { STEPS } from "../../src/scenes/table/handsteps";
import { drawnOnMove } from "../../src/scenes/table/onmove";
import { readTheList } from "../../src/sound/testing/listread";

it("Sal releases the pot in body steps while his right hand takes the keys and comes home", async () => {
  await readTheList();
  const man = await joinFromDisk("rough", { stepped: false });
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  try {
    const { engine } = startNight({ preset: "night.first", seed: 3, mode: "capture", autoplay: true });
    const w = engine.world;
    const k = config.clock.tickHz / config.clock.puppetStepHz;
    const wrist = man.body.root.getObjectByName("hand_L")!;
    const previous = new Vector3(), previousWrist = new Vector3();
    let start = -1, touch = -1, release = -1, count = 0;
    let between = 0, whole = 0, at = -1, gap = 0;
    while (!w.game.over && w.tick < 400_000) {
      engine.step(1);
      const s = w.men.Sal;
      if (start < 0) {
        if (s.action !== KEYS_ACTION || s.before?.action !== "push the pot") continue;
        start = s.actionSince;
        expect(w.tick).toBe(start);
        touch = marksOf(s, "Sal").find(m => m.mark === "grab")!.tick - KEYS_TAKE.touchBeforeGrabTicks;
        // This long carry uses the action's end, not the earlier release mark.
        release = s.actionUntil;
        expect(release).toBeGreaterThan(touch);
      }
      man.drawAt(w, w.tick);
      man.root.updateMatrixWorld(true);
      const left = man.body.holds.L.getWorldPosition(new Vector3());
      const hand = wrist.getWorldPosition(new Vector3());
      if (w.tick > start) {
        const step = Math.max(left.distanceTo(previous), hand.distanceTo(previousWrist));
        if (!sinceBodyStep(w.tick, s.actionSince, k)) whole = Math.max(whole, step);
        else if (step > between) { between = step; at = w.tick; }
      }
      previous.copy(left);
      previousWrist.copy(hand);
      const ring = w.things.list.find(t => t.kind === "keys")!;
      const drawn = drawnOnMove(w, ring, w.tick);
      const carrying = w.tick >= touch && w.tick <= release;
      expect(drawn?.part === "rides", "ring at " + w.tick).toBe(carrying);
      if (carrying) {
        const right = man.body.holds.R.getWorldPosition(new Vector3());
        gap = Math.max(gap, right.distanceTo(new Vector3(...drawn!.p)));
        count++;
      }
      if (w.tick >= release + KEYS_TAKE.homeTicks) break;
    }
    console.log({ start, touch, release, end: w.tick, count, gap, whole, between, at });
    expect(start).toBeGreaterThan(0);
    expect(w.tick).toBe(release + KEYS_TAKE.homeTicks);
    expect(count).toBe(release - touch + 1);
    expect(gap).toBeLessThanOrEqual(STEPS.touchMostM);
    expect(whole).toBeLessThanOrEqual(STEPS.stepMostM);
    expect(between, "left hold or wrist at " + at).toBeLessThanOrEqual(0.005);
  } finally {
    off();
    man.dispose();
  }
}, 240_000);

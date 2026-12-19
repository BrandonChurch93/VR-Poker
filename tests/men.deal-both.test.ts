// A free wrist still has to make the trip. Observe both arms on the two
// first nights, including the step into and out of the deal, at every tick.
import { expect, it } from "vitest";
import { Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { BAR_MM } from "../src/scenes/men/nightwrists.tool";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { dealRideWindow } from "../src/scenes/sal/built/dealride";

for (const seed of [2, 1987]) it("Sal, both wrists and holds, first three complete deals, seed " + seed, async () => {
  await readTheList();
  const { engine } = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const w = engine.world, k = config.clock.tickHz / config.clock.puppetStepHz;
  expect([w.seed, k, BAR_MM]).toEqual([seed, 4, 60]);
  const rigs = await Promise.all((["rough", "film"] as const).map(async tier => {
    const man = await joinFromDisk(tier);
    seatSal(man, config);
    const bones = [man.root.getObjectByName("hand_L")!, man.root.getObjectByName("hand_R")!,
      man.body.holds.L, man.body.holds.R];
    return { man, tier, bones, prev: [] as Vector3[], peaks: [0, 0, 0, 0] };
  }));
  const off = registerSalHandSteps(rigs[0].man, config);
  let n = 0, event = -1, done = -1, start = -1, end = -1, prior = -1, last = -1;
  const clips = new Set<string>();
  try {
    while (n < 3 && !w.game.over && w.tick < 600 * config.clock.tickHz) {
      engine.step(1);
      const t = w.tick, s = w.men.Sal;
      for (const e of w.game.happenings) {
        if (e.kind === "deal_started") {
          expect([event, e.hand, e.tick + 1]).toEqual([-1, n + 1, t]);
          event = e.tick;
        }
        if (e.kind === "deal_done") {
          expect([done, e.hand, e.tick + 1, e.seatsDealt.length]).toEqual([-1, n + 1, t, 4]);
          expect(e.tick).toBeGreaterThan(event);
          done = e.tick;
        }
      }
      if (event < 0) continue;
      if (start < 0 && s.action === "deal") {
        expect(done).toBeGreaterThan(event);
        expect([prior, s.actionSince]).toEqual([t - 1, t]);
        expect(t - done).toBeGreaterThanOrEqual(1);
        expect(t - done).toBeLessThanOrEqual(k);
        start = t; end = s.actionUntil;
      }
      if (start < 0 && done >= 0 && t >= done + k) throw Error("missing deal at " + t);
      if (start >= 0 && t < end && (s.action !== "deal" || s.actionSince !== start || s.actionUntil !== end))
        throw Error("interrupted deal at " + t);
      for (const r of rigs) {
        const { now } = r.man.drawAt(w, t);
        r.man.root.updateMatrixWorld(true);
        if (t === start) {
          const keys = dealRideWindow(now.name)!;
          last = start + k * keys.to;
          expect(last).toBeLessThan(end);
          clips.add(now.name);
        }
        const p = r.bones.map(b => b.getWorldPosition(new Vector3()));
        if (start >= 0) p.forEach((v, i) => {
          const mm = 1000 * v.distanceTo(r.prev[i]);
          const still = t < end && (t - start) % k !== 0 && (i % 2 === 1 || t > last);
          if (!(mm <= (still ? 0.01 : BAR_MM))) throw Error(r.tier + " " + r.bones[i].name + " " + mm + " mm at " + t);
          r.peaks[i] = Math.max(mm, r.peaks[i], 0);
        });
        r.prev = p;
      }
      prior = t;
      if (end > 0 && t === end + k) {
        console.log({ seed, hand: ++n, start, last, end, peaks: rigs.map(r => r.peaks.slice()) });
        for (const r of rigs) r.peaks.fill(0);
        event = done = start = end = -1;
      }
    }
    expect(n).toBe(3);
    expect(clips.size).toBe(seed === 2 ? 2 : 3);
  } finally {
    off();
    for (const r of rigs) r.man.dispose();
  }
}, 180000);

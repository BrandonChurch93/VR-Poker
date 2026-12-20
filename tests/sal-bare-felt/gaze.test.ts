import { describe, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3, World } from "../../src/core/world";
import { HEAD_NUMBERS_STATED, lookAtTick, lookFromNow } from "../../src/faces";
import { frameOf, plainSeatedHead } from "../../src/scenes/sal/puppet/pose";
import { placeOf } from "../../src/scenes/table/layout";

const k = config.clock.tickHz / config.clock.puppetStepHz;
const night = (gag?: string) =>
  startNight({ preset: "night.later", mode: "live", seed: 1987, autoplay: false, gag }).engine;
// Only the producer's receipt is supplied. The live engine owns Sal, speech and the clock.
const cue = (w: World, at = w.tick) => {
  (w.shop as { salBareFeltAt?: number }).salBareFeltAt = at;
};

describe("Sal cannot collect a fine (001, temper rule 8)", () => {
  it("reads tick zero once, aims head and eyes at the missing pile, then lets go without a word", () => {
    const engine = night(), w = engine.world, s = w.men.Sal;
    const [x, z] = placeOf("money.You").at;
    const spot = [x, config.seat.tableHeightM, z];
    const starts = new Set<number>();
    // The other men can talk. Compare the seeded opening, not a silent room.
    const control = night();
    for (let i = 0; i < 100; ++i) {
      cue(w, 0);
      engine.step(1);
      control.step(1);
      expect(w.talk.started).toEqual(control.world.talk.started);
      expect(w.talk.speaking.some(l => l.lineId.startsWith("H2."))).toBe(false);
      if (s.lookAt === "bare-felt") starts.add(s.lookSince);
      expect(s.lineId).toBeNull();
      expect(s.busyUntil).toBeNull();
      expect(s.action).toBe("idle");
      if (w.tick !== 60) continue;
      expect(s.lookAt).toBe("bare-felt");
      expect(s.lookPoint).toEqual(spot);
      const aim = lookFromNow(w, "Sal", w.tick, config);
      for (const p of [aim.eyes, aim.head]) p.forEach((v, j) => expect(v).toBeCloseTo(spot[j], 5));
      const look = lookAtTick(w, "Sal", w.tick, config, {
        eyes: plainSeatedHead("Sal", config) as Vec3, forward: frameOf("Sal", config).f as Vec3, up: [0, 1, 0],
      }, HEAD_NUMBERS_STATED);
      expect(look.held).toBe(true);
      for (const turn of [look.head, look.eyes.left, look.eyes.right]) {
        expect(turn.pitch).toBeGreaterThan(0);
        expect(turn.yaw).toBeLessThan(0);
      }
    }
    expect(starts.size).toBe(1);
    const [start] = starts;
    expect(start % k).toBe(0);
    expect(s.lookSince - start).toBe(config.clock.tickHz);
    expect(s.lookAt).toBe("You");
    expect(w.talk).toEqual(control.world.talk);
    cue(w);
    engine.step(k);
    expect(s.lookAt).toBe("bare-felt");
    engine.step(24);
    expect(s.action).toBe("call the ante");
    expect(s.lineId).toBe("A1.01");
    expect(s.lookAt).toBe("You");
  });

  it("the ante's body still owns the gaze after the short game beat ends", () => {
    const engine = night(), w = engine.world, s = w.men.Sal;
    engine.step(120);
    cue(w);
    engine.step(72);
    expect(s.action).toBe("call the ante");
    expect(s.actionUntil).toBeGreaterThan(w.tick);
    expect(s.lookAt).not.toBe("bare-felt");
  });

  it("waits for the original reaction at rest, then looks just once", () => {
    const engine = night(), w = engine.world, s = w.men.Sal;
    engine.step(400);
    s.inbox.push({ action: "answer", args: ["hands.pat.sal"], look: "You" });
    engine.step(k);
    expect(s.action).toBe("answer");
    const done = s.actionUntil;
    cue(w);
    engine.step(k);
    expect(s.lookAt).not.toBe("bare-felt");
    const starts = new Set<number>();
    for (let i = 0; i < 400; ++i) {
      engine.step(1);
      if (s.lookAt === "bare-felt") {
        starts.add(s.lookSince);
        expect(w.tick).toBeGreaterThanOrEqual(done);
        expect(s.lineId).toBeNull();
      }
    }
    expect(starts.size).toBe(1);
    expect(s.lookAt).not.toBe("bare-felt");
  });

  it("a mandatory pot push immediately owns the next puppet step; an absent receipt stays inactive", () => {
    const engine = night(), w = engine.world, s = w.men.Sal;
    engine.step(16);
    expect(s.lookAt).not.toBe("bare-felt");
    cue(w);
    engine.step(k);
    expect(s.lookAt).toBe("bare-felt");
    s.inbox.push({ action: "push the pot", args: ["You"], must: true });
    engine.step(k);
    expect(s.action).toBe("push the pot");
    expect(s.actionSince).toBe(w.tick);
    expect(s.lookAt).not.toBe("bare-felt");
  });

  it("a receipt during real collection goes stale without displacing the serve or delaying a beat", () => {
    const trace = (signal: boolean) => {
      const engine = night("buy.quarters"), w = engine.world, s = w.men.Sal;
      const beats: string[] = [];
      let last = "", sent = false;
      for (let i = 0; i < 960; ++i) {
        if (!sent && s.action === "take the money") {
          if (signal) cue(w);
          sent = true;
        }
        engine.step(1);
        const state = [s.action, s.actionSince, s.busyUntil, s.lookAt, s.lineId, w.shop.serve?.uid].join("/");
        if (state !== last) beats.push(w.tick + ":" + state);
        last = state;
      }
      expect(sent).toBe(true);
      expect(beats.some(b => b.includes("/serve_thing/"))).toBe(true);
      expect(beats.some(b => b.includes("bare-felt"))).toBe(false);
      expect(w.shop.bought.map(b => b.item)).toEqual(["quarters"]);
      return beats;
    };
    expect(trace(true)).toEqual(trace(false));
  }, 30_000);
});

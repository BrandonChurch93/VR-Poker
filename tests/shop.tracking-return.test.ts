import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Vec3 } from "../src/core/world";
import { counterPose, stepCounter } from "../src/scenes/men/counter";
import { createShopEngine } from "../src/shop/engine";
import { placeOf } from "../src/sound/places";

const k = config.clock.tickHz / config.clock.puppetStepHz;
const gap = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const start: Vec3 = [0.2627322, 1.2, 0.5435642];

describe("Donnie's return follows the player, never the other way around", () => {
  for (const how of ["slap", "pat"] as const) {
    for (const [route, release] of [["back early", 16], ["moving at contact", 40], ["just seated", 26], ["held lean", 100]] as const) {
      it(how + ": " + route + " on every clock phase", () => {
        for (let phase = 0; phase < k; phase++) {
          const w = emptyWorld(config, 1);
          const home = w.hands.head.p;
          const length = gap(start, home);
          const since = 128 + phase;
          const shop = createShopEngine({ config, startTick: since });
          w.tick = since;
          w.hands.head.p = [...start];
          const point = ([x, y, z]: Vec3): Vec3 =>
            how === "slap" ? [x + 0.08, y - 0.05, z] : [x + 0.18, y - 0.22, z];
          shop.beginAnswer({ man: "Donnie", event: "hands." + how + ".donnie", tick: since, heldItem: null });
          let cursor = shop.syncWorld(w);
          const first = w.shop.returns!;
          expect(first[0]).toEqual({ man: "Donnie", how, since, impactTick: since + 64, at: point(start) });
          let side: string | undefined;
          // Same order as the joined game: new head, men, shop and then the world clock.
          for (let elapsed = 1; elapsed <= 64; elapsed++) {
            const a = Math.min(1, Math.max(0, elapsed - release) * 0.7 / config.clock.tickHz / length);
            const head: Vec3 = [start[0] * (1 - a), start[1], start[2] + (home[2] - start[2]) * a];
            w.hands.head.p = [...head];
            const T = since + elapsed;
            const before = w.shop.returns;
            const prior = w.men.Donnie.counter;
            stepCounter(w, "Donnie", T, k, config);
            if (T % k !== 0) expect(w.men.Donnie.counter).toBe(prior);
            const pose = w.men.Donnie.counter;
            if (pose?.man === "Donnie") {
              side ??= pose.side;
              expect(pose.side).toBe(side);
            }
            shop.advanceTicks(1);
            cursor = shop.syncWorld(w, cursor);
            w.tick = T;
            expect(w.hands.head).toEqual({ p: head, q: [0, 0, 0, 1] });
            const at = point(head);
            expect(w.shop.returns![0]!.at).toEqual(at);
            if (gap(before![0]!.at, at) === 0) expect(w.shop.returns).toBe(before);
            else expect(w.shop.returns).not.toBe(before);
            const hits = w.sound.events.filter(e => e.source === "head" && e.id === "hit." + how);
            expect(hits.length).toBe(elapsed === 64 ? 1 : 0);
            if (elapsed === 64) {
              const drawn = counterPose(w.men.Donnie, T, k)!;
              expect(drawn.share).toBe(1);
              expect(gap(drawn.at, at)).toBeLessThan(0.012);
              expect(hits[0]!.at).toEqual(at);
            }
          }
          expect(first[0]!.at).toEqual(point(start));
          const landed = w.men.Donnie.counter;
          w.hands.head.p = [-0.2, 1.14, 0.8];
          for (let i = 1; i <= 19 * k; i++) {
            stepCounter(w, "Donnie", w.tick + 1, k, config);
            shop.advanceTicks(1);
            cursor = shop.syncWorld(w, cursor);
            w.tick++;
            expect(w.shop.returns).toBeUndefined();
            if (i <= k) expect(w.men.Donnie.counter).toBe(landed);
          }
          expect(w.men.Donnie.counter).toBeUndefined();
          expect(w.sound.events.filter(e => e.source === "head" && e.id === "hit." + how)).toHaveLength(1);
        }
      });
    }
  }

  it("uses the same bounded fallback for the hand and sound after a bad head sample", () => {
    const w = emptyWorld(config, 1);
    const shop = createShopEngine();
    shop.beginAnswer({ man: "Donnie", event: "hands.slap.donnie", tick: 0, heldItem: null });
    const cursor = shop.syncWorld(w);
    w.hands.head.p = [NaN, Infinity, 0];
    stepCounter(w, "Donnie", 64, k, config);
    shop.advanceTicks(64);
    shop.syncWorld(w, cursor);
    const seat = placeOf("seat:You", w, config);
    expect(w.shop.returns![0]!.at).toEqual(seat);
    expect(counterPose(w.men.Donnie, 64, k)!.at).toEqual(seat);
    expect(w.sound.events.find(e => e.id === "hit.slap")!.at).toEqual(seat);
  });
});

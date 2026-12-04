// The serve as the world holds it and as it is drawn (kit/13-SHOP.md, section 4): Sal "reaches under his side of
// the table (the sound shop.under) and slides the thing across the felt (the sound shop.slide) to where the player
// can take it". world.shop.serve says what is being served and since when; src/shop/serve.ts says where the
// sliding thing is from that alone.
import { describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ShopServe } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { ACTIVE_PROP_SLOTS } from "../src/shop/props3d";
import { servePath, servePoseAt, serveSlot } from "../src/shop/serve";

const HZ = config.clock.tickHz;
const UNDER = Math.max(1, Math.round(config.shop.reachUnderSeconds * HZ));
const SLIDE = Math.max(1, Math.round(config.shop.slideAcrossSeconds * HZ));

describe("the serve", () => {
  it("nothing slides while Sal takes the price or reaches under, or when no serve is under way", () => {
    expect(servePoseAt(null, 10)).toBeNull();
    expect(servePoseAt(undefined, 10)).toBeNull();
    expect(servePoseAt({ item: "flare", phase: "pay", since: 0, slot: 0 }, 10)).toBeNull();
    expect(servePoseAt({ item: "flare", phase: "under", since: 0, slot: 0 }, 10)).toBeNull();
  });

  it("for each of the eighteen places: the thing starts on Sal's side, stays on the felt, never goes back, slows to a stop, and stops where the bought thing then stands", () => {
    for (let slot = 0; slot < ACTIVE_PROP_SLOTS.length; slot++) {
      const serve: ShopServe = { item: "flare", phase: "slide", since: 100, slot };
      const path = servePath(slot);
      const first = servePoseAt(serve, 100)!;
      expect([first.x, first.z], `slot ${slot}`).toEqual(path.from);
      expect(first.z, `slot ${slot}`).toBeLessThan(0); // Sal's side of the table's middle
      expect(first.z, `slot ${slot}`).toBeLessThan(ACTIVE_PROP_SLOTS[slot].z);
      let gone = -1;
      let speed = Infinity;
      for (let i = 0; i <= SLIDE * 4; i++) {
        const pose = servePoseAt(serve, 100 + i / 4)!;
        expect(Math.hypot(pose.x, pose.z), `slot ${slot} at ${i / 4}`).toBeLessThan(TABLE.feltRadius - 0.03);
        expect(pose.along, `slot ${slot} at ${i / 4}`).toBeGreaterThanOrEqual(gone);
        expect(pose.speed, `slot ${slot} at ${i / 4}`).toBeLessThanOrEqual(speed + 1e-12);
        gone = pose.along;
        speed = pose.speed;
      }
      const last = servePoseAt(serve, 100 + SLIDE)!;
      expect(last.along).toBe(1);
      expect(last.speed).toBe(0);
      expect(last.x).toBeCloseTo(ACTIVE_PROP_SLOTS[slot].x, 12);
      expect(last.z).toBeCloseTo(ACTIVE_PROP_SLOTS[slot].z, 12);
      expect(last.yaw).toBeCloseTo(ACTIVE_PROP_SLOTS[slot].yaw, 12);
      // past the end it stays there
      expect(servePoseAt(serve, 100 + SLIDE + 50)).toEqual(last);
    }
    // a nineteenth thing has no place of its own: it goes to the last
    expect(serveSlot(18)).toBe(ACTIVE_PROP_SLOTS[17]);
    expect(serveSlot(Number.NaN)).toBe(ACTIVE_PROP_SLOTS[0]);
  });

  it("in a night a bought flare is taken through pay, under and slide by the world, each sound at its phase's first tick, and it is among the bought things from the tick the slide ends", () => {
    const preset = "shop.flare";
    const night = startNight({ preset });
    const w = night.engine.world;
    const seen: { tick: number; phase: string; since: number; slot: number; item: string }[] = [];
    let boughtAt = -1;
    const soundAt: Record<string, number> = {};
    let heard = 0;
    for (let i = 0; i < gamePresets[preset].seconds * HZ; i++) {
      night.engine.step(1);
      const s = w.shop.serve;
      if (s && (seen.length === 0 || seen[seen.length - 1].phase !== s.phase)) seen.push({ tick: w.tick, ...s });
      if (boughtAt < 0 && w.shop.bought.some((b) => b.item === "flare")) boughtAt = w.tick;
      for (; heard < w.sound.events.length; heard++) {
        const e = w.sound.events[heard];
        if ((e.id === "shop.under" || e.id === "shop.slide") && soundAt[e.id] === undefined) soundAt[e.id] = e.tick;
      }
      if (boughtAt >= 0 && !s) break;
    }
    const phases = seen.map((s) => s.phase);
    expect(phases.slice(-2)).toEqual(["under", "slide"]);
    expect(phases.length === 2 || (phases.length === 3 && phases[0] === "pay")).toBe(true);
    const under = seen[seen.length - 2];
    const slide = seen[seen.length - 1];
    expect(under.item).toBe("flare");
    expect(slide.item).toBe("flare");
    expect(slide.slot).toBe(0);
    expect(slide.since - under.since).toBe(UNDER);
    // a sound's row carries the tick it was made in; the phase is counted from the state that tick leaves
    expect(under.since - soundAt["shop.under"]).toBeGreaterThanOrEqual(0);
    expect(under.since - soundAt["shop.under"]).toBeLessThanOrEqual(1);
    expect(slide.since - soundAt["shop.slide"]).toBeGreaterThanOrEqual(0);
    expect(slide.since - soundAt["shop.slide"]).toBeLessThanOrEqual(1);
    // the phase is counted from the first state that holds it
    expect(under.tick).toBe(under.since);
    expect(slide.tick).toBe(slide.since);
    // the thing stands among the bought ones at the state the slide would end in, and the serve is over
    expect(boughtAt - slide.since).toBe(SLIDE);
    // in the last state of the slide it is within a fifth of a millimetre of where it then stands
    const last = servePoseAt({ item: "flare", phase: "slide", since: slide.since, slot: 0 }, boughtAt - 1)!;
    expect(Math.hypot(last.x - ACTIVE_PROP_SLOTS[0].x, last.z - ACTIVE_PROP_SLOTS[0].z)).toBeLessThan(0.0002);
    expect(w.shop.serve).toBeNull();
    expect(w.shop.bought.map((b) => b.item)).toEqual(["flare"]);
  });
});

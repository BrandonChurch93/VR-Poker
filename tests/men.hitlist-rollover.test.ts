// THE EARLIER HITS OF A MAN AT THE ROLLOVER (the lead's B8611 and B8618, Dec 16, 2026). Past tick 360,000 Sal's
// drawn body asks his face for a tick counted from the last whole multiple of 360,000 and moves the ticks of his
// state back with it (src/scenes/sal/built/man.ts, `shiftManTicks`). The list of his earlier hits
// (`startledBefore`, written by the men's step) is moved the same way: a small fixture, by ticks, no night run.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type ManState } from "../src/core/world";
import { ACT_SECONDS, hitsKnown } from "../src/faces/acts";
import { HIT_WINDOW_SECONDS } from "../src/faces/hit-window";
import { MAX_FACE_TICK, shiftManTicks } from "../src/scenes/sal/built/man";

const WINDOW = Math.round(HIT_WINDOW_SECONDS * config.clock.tickHz);

describe("the earlier hits of a man at the rollover of his drawn face", () => {
  const manWith = (over: Partial<ManState>): ManState => ({ ...emptyWorld(config, config.seed).men.Sal, ...over });

  it("the list moves back with his last hit: the same hits are known at the shifted tick, each `shift` earlier", () => {
    expect(WINDOW).toBe(72);
    expect(ACT_SECONDS).toBe(HIT_WINDOW_SECONDS);
    for (const turns of [1, 2]) {
      const shift = turns * MAX_FACE_TICK;
      const tick = shift + 60;
      const world = emptyWorld(config, config.seed);
      world.men.Sal = manWith({ startledAt: shift + 50, startledBefore: [shift + 10, shift + 30], actionSince: shift + 40, actionUntil: shift + 130 });
      const before = hitsKnown(world, "Sal", tick, WINDOW);
      expect(before).toEqual([shift + 10, shift + 30, shift + 50]);
      const moved = shiftManTicks(world.men.Sal, shift);
      expect(moved.startledAt).toBe(50);
      expect(moved.startledBefore).toEqual([10, 30]);
      expect(moved.actionSince).toBe(40);
      // The world's own state is not written: the shifted state is a copy, its list a new list.
      expect(world.men.Sal.startledBefore).toEqual([shift + 10, shift + 30]);
      expect(moved.startledBefore).not.toBe(world.men.Sal.startledBefore);
      const shifted = { ...world, men: { ...world.men, Sal: moved } };
      expect(hitsKnown(shifted, "Sal", tick - shift, WINDOW)).toEqual(before.map((t) => t - shift));
      // Left unshifted, the list would name ticks later than the tick asked for: none of them known.
      const stale = { ...world, men: { ...world.men, Sal: { ...moved, startledBefore: world.men.Sal.startledBefore } } };
      expect(hitsKnown(stale, "Sal", tick - shift, WINDOW)).toEqual([50]);
    }
  });

  it("a hit across the rollover: one before the multiple, one after; both are known after the shift, the older one at a tick below 0", () => {
    const shift = MAX_FACE_TICK;
    const world = emptyWorld(config, config.seed);
    world.men.Sal = manWith({ startledAt: shift + 20, startledBefore: [shift - 30] });
    const moved = shiftManTicks(world.men.Sal, shift);
    expect(moved.startledBefore).toEqual([-30]);
    expect(hitsKnown({ ...world, men: { ...world.men, Sal: moved } }, "Sal", 25, WINDOW)).toEqual([-30, 20]);
    // An entry older than the window is ignored, shifted or not.
    expect(hitsKnown({ ...world, men: { ...world.men, Sal: moved } }, "Sal", 42, WINDOW)).toEqual([20]);
  });

  it("with no shift it is the same object; a state with no list gets none; a state never hit stays so", () => {
    const hit = manWith({ startledAt: 50 });
    expect(shiftManTicks(hit, 0)).toBe(hit);
    expect("startledBefore" in shiftManTicks(hit, MAX_FACE_TICK)).toBe(false);
    const never = manWith({});
    const moved = shiftManTicks(never, MAX_FACE_TICK);
    expect(moved.startledAt ?? null).toBeNull();
    expect("startledBefore" in moved).toBe(false);
    console.log(`[rollover] MEASURED: shift ${MAX_FACE_TICK}; hits 360010, 360030, 360050 at tick 360060 are known as 10, 30, 50 at tick 60; left unshifted the list gives 50 alone`);
  });
});

// A LOST WEBGL CONTEXT, THE HOLD'S OWN STATE (the manager's call M45; ruling B154): src/core/contexthold.ts
// with a timer of the test's own. No browser, and nothing waits: the test fires the timer itself.
import { describe, expect, it } from "vitest";
import { CONTEXT_LOST_ENDS_AFTER_SECONDS, createContextHold, type HoldTimers } from "../src/core/contexthold";

const timersOf = () => {
  const set: { run: () => void; ms: number; id: number }[] = [];
  const cleared: number[] = [];
  let next = 1;
  const timers: HoldTimers = {
    set: (run, ms) => {
      const id = next++;
      set.push({ run, ms, id });
      return id;
    },
    clear: (handle) => void cleared.push(handle as number),
  };
  return { timers, set, cleared };
};

describe("the hold on a lost WebGL context (M45)", () => {
  it("the named number is 5 seconds, a starting number, and the timer is asked for that long", () => {
    expect(CONTEXT_LOST_ENDS_AFTER_SECONDS).toBe(5);
    const t = timersOf();
    const hold = createContextHold({ timers: t.timers, end: () => {} });
    expect(hold.state()).toEqual({ lost: false, waiting: false, losses: 0, restores: 0, ends: 0, afterMs: 5000 });
    hold.lose();
    expect(t.set.map((x) => x.ms)).toEqual([5000]);
    expect(hold.state()).toEqual({ lost: true, waiting: true, losses: 1, restores: 0, ends: 0, afterMs: 5000 });
  });

  it("a loss that is restored in time ends nothing, and the old timer can no longer end anything", () => {
    const t = timersOf();
    let ends = 0;
    const hold = createContextHold({ timers: t.timers, end: () => void ends++ });
    hold.lose();
    hold.lose(); // the same loss told twice is one loss
    expect(hold.lost()).toBe(true);
    hold.restore();
    expect(hold.state()).toEqual({ lost: false, waiting: false, losses: 1, restores: 1, ends: 0, afterMs: 5000 });
    expect(t.cleared).toEqual([1]);
    // A timer that fires late, after the restore: nothing.
    t.set[0].run();
    expect(ends).toBe(0);
    expect(hold.fire()).toBe(false);
    hold.restore(); // a restore with nothing lost is nothing
    expect(hold.state().restores).toBe(1);
  });

  it("a loss that lasts the whole time ends the session once; the context stays lost until its restore", () => {
    const t = timersOf();
    let ends = 0;
    const hold = createContextHold({ timers: t.timers, end: () => void ends++ });
    hold.lose();
    expect(hold.fire()).toBe(true);
    expect(ends).toBe(1);
    expect(hold.state()).toEqual({ lost: true, waiting: false, losses: 1, restores: 0, ends: 1, afterMs: 5000 });
    // Fired once: not again, by the test or by the timer itself.
    expect(hold.fire()).toBe(false);
    t.set[0].run();
    expect(ends).toBe(1);
    hold.restore();
    expect(hold.state()).toEqual({ lost: false, waiting: false, losses: 1, restores: 1, ends: 1, afterMs: 5000 });
  });

  it("sitting down again on a context still lost starts the count again; on a whole context it starts nothing", () => {
    const t = timersOf();
    let ends = 0;
    const hold = createContextHold({ timers: t.timers, end: () => void ends++ });
    hold.again();
    expect(t.set.length).toBe(0);
    hold.lose();
    hold.fire();
    hold.again();
    expect(t.set.length).toBe(2);
    expect(hold.state().waiting).toBe(true);
    expect(hold.fire()).toBe(true);
    expect(ends).toBe(2);
    // A second loss after a restore counts from its own start.
    hold.restore();
    hold.lose();
    expect(t.set.length).toBe(3);
    expect(hold.state()).toEqual({ lost: true, waiting: true, losses: 2, restores: 1, ends: 2, afterMs: 5000 });
  });

  it("another length can be handed in (for a later measure in a headset)", () => {
    const t = timersOf();
    const hold = createContextHold({ timers: t.timers, end: () => {}, seconds: 2.5 });
    hold.lose();
    expect(t.set[0].ms).toBe(2500);
  });
});

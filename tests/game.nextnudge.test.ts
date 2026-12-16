// THE NEXT NUDGE OF A SLOW PLAYER, READ AHEAD (the lead's B8262, Dec 16, 2026).
//
// `Night.nextNudgeTick` (src/game/night.ts) and `world.game.nextNudgeTick`: the tick the next nudge_due is
// recorded on while the player has still not moved. A sibling of `nextStepTick`, which is null on a human
// turn by its own contract. THE BARS, by ticks:
//   1. On the player's turn with nobody moving for him: nextStepTick is null and nextNudgeTick is the wait's
//      first tick plus the first nudge time; nudge_due is recorded on exactly that tick, never sooner; then it
//      names the next one, and null when every nudge of the wait is said.
//   2. It is null while the table waits on a man.
//   3. Reading it changes nothing: a night read on every tick has the same events as one never read.
//   4. In a world: world.game.nextNudgeTick is the night's, and the men's nights with a made-up player hold both reads.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { startNight } from "../src/capture/worldtake";
import { createNight } from "../src/game/night";

const ticksOf = (seconds: number) => Math.max(0, Math.round(seconds * config.clock.tickHz));

describe("the next nudge of a slow player, read without advancing the game", () => {
  it("is null on a man's wait; on the player's it is the exact tick nudge_due is recorded on, one nudge after another, then null", () => {
    const n = createNight({ seed: 1987, player: null });
    let onMen = 0;
    for (let i = 0; i < 4000 && n.pending()?.actor !== "You"; i++) {
      expect(n.nextNudgeTick, `tick ${n.tick}, waiting on ${n.pending()?.actor}`).toBeNull();
      onMen++;
      n.step();
    }
    expect(onMen).toBeGreaterThan(0);
    expect(n.pending()?.actor).toBe("You");
    // The sibling read's own contract: a human turn has no scheduled move.
    expect(n.nextStepTick).toBeNull();
    const first = n.nextNudgeTick;
    expect(first).not.toBeNull();
    expect(first!).toBeGreaterThan(n.tick);
    const said: number[] = [];
    const foretold: number[] = [first!];
    for (let i = 0; i < 40000 && n.nextNudgeTick !== null; i++) {
      const due = n.nextNudgeTick!;
      const before = n.events.length;
      n.step();
      const nudges = n.events.slice(before).filter((e) => e.kind === "nudge_due");
      if (nudges.length > 0) {
        // Recorded on exactly the tick read before the step, and on no tick before it.
        expect(nudges.length).toBe(1);
        expect(nudges[0].tick).toBe(due);
        said.push(nudges[0].tick);
        if (n.nextNudgeTick !== null) {
          expect(n.nextNudgeTick).toBeGreaterThan(due);
          foretold.push(n.nextNudgeTick);
        }
      } else expect(n.nextNudgeTick).toBe(due);
    }
    expect(said.length).toBeGreaterThan(1);
    expect(said).toEqual(foretold);
    // Every nudge of this wait is said: none is to come, and none comes in the next 30 seconds.
    expect(n.nextNudgeTick).toBeNull();
    const before = n.events.length;
    for (let i = 0; i < ticksOf(30); i++) n.step();
    expect(n.events.slice(before).filter((e) => e.kind === "nudge_due")).toEqual([]);
    console.log(`seed 1987, nobody moving for the player: nudges said on ticks ${said.join(", ")} (each the tick read ahead)`);
  });

  it("reading it on every tick changes nothing of the night", () => {
    const a = createNight({ seed: 7, player: null }), b = createNight({ seed: 7, player: null });
    let read = 0;
    for (let i = 0; i < 6000; i++) {
      if (a.nextNudgeTick !== null) read++;
      void a.nextStepTick;
      a.step();
      b.step();
    }
    expect(read).toBeGreaterThan(0);
    expect(a.events).toEqual(b.events);
    expect(a.tick).toBe(b.tick);
    expect(a.nextNudgeTick).toBe(b.nextNudgeTick);
  });

  it("in a world: the game's own read, on a night with the made-up player, and each nudge_due of it on the tick read the step before", () => {
    const engine = startNight({ preset: "night.first", seed: 1, mode: "capture", autoplay: true } as never).engine;
    const w = engine.world;
    let nudges = 0, withNudge = 0, withStep = 0;
    let before: number | null | undefined = undefined;
    for (let i = 0; i < 13000; i++) {
      engine.step(1);
      for (const e of w.game.happenings) {
        if (e.kind !== "nudge_due") continue;
        nudges++;
        // The world shows a happening the step after the game's tick it was recorded on.
        expect(before, `nudge_due at ${e.tick}`).toBe(e.tick);
      }
      before = w.game.nextNudgeTick;
      if (w.game.nextNudgeTick != null) withNudge++;
      if (w.game.nextStepTick != null) withStep++;
    }
    expect(nudges).toBeGreaterThan(0);
    expect(withNudge).toBeGreaterThan(0);
    expect(withStep).toBeGreaterThan(0);
    console.log(`night.first seed 1, 13,000 ticks: ${nudges} nudges, each on the tick read ahead; ticks with a nudge to come ${withNudge}, with a step scheduled ${withStep}`);
  }, 120000);
});

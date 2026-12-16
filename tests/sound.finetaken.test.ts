// SAL TAKES THE FINE, HEARD (the men's 7b803a49a70b: in the gag temper.sal.3 Sal begins "take the money" on the puppet
// step that reads the fine; before it his answer won the step and the money was never taken, so `money.handle` was
// never played in any night: MEASURED and mailed by the sound, Dec 15, 2026).
//
// WHAT IS ASKED: the gag's own night (its preset and seed, the list read, nothing handed to it) says the fine
// (money_spent to Sal); Sal's action becomes "take the money"; and on the tick of that action's mark "grab" the
// sound's log holds one play of `money.handle` (the row of MARK_SOUNDS, src/sound/system.ts), and no second one for
// the same take. WHAT THIS DOES NOT SHOW: his hand at the money (the men's builder: "his hand's reach to the money
// itself is not built yet"), the page, a speaker. Ticks are counted. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { presetOfGag } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";

describe("the fine taken", () => {
  it("in the gag temper.sal.3 Sal takes the money and money.handle plays once while he does", async () => {
    await readTheList();
    const night = startNight({ preset: presetOfGag("temper.sal.3") });
    const world = night.engine.world as World;
    let fineAt = -1;
    let takeFrom = -1;
    let takeTo = -1;
    for (let n = 0; n < 3000 && takeTo < 0; n++) {
      night.engine.step(1);
      for (const e of world.game.happenings ?? []) if (e.kind === "money_spent" && (e as { to?: string }).to === "Sal" && fineAt < 0) fineAt = world.tick;
      const s = world.men.Sal;
      if (s.action === "take the money" && takeFrom < 0) takeFrom = s.actionSince;
      if (takeFrom >= 0 && s.action !== "take the money") takeTo = world.tick;
    }
    night.engine.step(120);
    const plays = world.sound.events.filter((e) => e.id === "money.handle" && e.action === "play");
    console.log(`MEASURED (the gag temper.sal.3): the fine said on tick ${fineAt}; "take the money" from tick ${takeFrom} to ${takeTo}; money.handle played on ${plays.map((e) => e.tick).join(", ") || "no tick"}, source ${plays.map((e) => e.source).join(", ")}`);
    expect(fineAt, "the fine is said").toBeGreaterThan(0);
    expect(takeFrom, "he takes it").toBeGreaterThanOrEqual(fineAt);
    expect(takeTo, "the take ends").toBeGreaterThan(takeFrom);
    expect(plays.length, "one play of money.handle").toBe(1);
    expect(plays[0]!.tick).toBeGreaterThanOrEqual(takeFrom);
    expect(plays[0]!.tick).toBeLessThanOrEqual(takeTo);
  }, 120000);
});

// A ROLL THE TABLE STAMPS ANEW FOR HIS HAND GETS ONE FRESH "BREAK A ROLL" OF SAL'S (the lead's B8982, B9009 and
// B9018, Dec 16, 2026: "when the player's held roll evades Sal's touch, a real reach from the release position
// (take only, new stamp) not a roll flying alone, with no duplicate payment/change or new game event"; "a fresh
// real Sal action at table builder's new released-roll stamp").
//
// The table's side (table_builder_twenty, table/rollways.ts on 0f94b89168: `handOffAgain`, `mvAgain`, a new
// `roll_in` stamp for seat "Sal" with no action written on it) is not built here: this row writes those fields
// itself on the player's roll as it lies at his place on a tick Sal is idle with nothing queued, and holds what
// Sal does with them, by ticks only: before the stamp he begins no break; after it he begins ONE, on a whole
// step, the break he stands for (its arguments the stood break's, its length `FINE.rollTicks`), with nothing for
// the game to wait for (`busyUntil` null); the table writes that action on the roll; and while it runs and after
// he begins no second one.
// What is NOT here: the miss and the release themselves (the table's tests/table.awardride.test.ts, EVADE and
// HOLDROLL); the drawn body (tests/men.rollbreakhome.test.ts); a headset.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { FINE, fineAskOf } from "../src/scenes/sal/built/fine";
import { ROLL_BREAK, ROLL_BREAK_ACTION, ROLL_IN, rollBreakAgainWaits } from "../src/scenes/sal/built/rollbreak";
import { readTheList } from "../src/sound/testing/listread";

describe("men.rollbreakagain: a roll stamped anew for his hand (night.later, seed 93, no order pressed)", () => {
  vi.setConfig({ testTimeout: 600_000 });
  beforeAll(async () => { await readTheList(); });
  const K = ROLL_BREAK.stepTicks;

  it("he begins no break before the stamp, one after it on a whole step with busyUntil null, and no second", () => {
    const night = startNight({ preset: "night.later", seed: 93, autoplay: true });
    const w = night.engine.world;
    const sal = w.men.Sal;
    const starts: number[] = [];
    let was = { action: sal.action, since: sal.actionSince };
    const step = (): void => {
      night.engine.step(1);
      if (sal.action === ROLL_BREAK_ACTION && (was.action !== sal.action || was.since !== sal.actionSince)) starts.push(w.tick);
      was = { action: sal.action, since: sal.actionSince };
    };
    // To a tick he is idle with nothing queued and the player's roll lies at his place.
    const rollOf = () => w.things.list.find((t) => t.kind === "roll" && t.owner === "You" && t.where === "table" && t.heldBy === null);
    for (let i = 0; i < 2_000 && !(i >= 300 && sal.action === "idle" && sal.queue.length === 0 && sal.awaits.length === 0 && rollOf()); i++) step();
    const roll = rollOf()!;
    expect(roll, "the player's roll lies at his place").toBeTruthy();
    expect(starts, "a break begun before the stamp").toEqual([]);
    expect(rollBreakAgainWaits(w.things), "a roll waits before the stamp").toBe(false);
    const R = w.tick;
    Object.assign(roll.data, { handOffAgain: R, handOffBy: "Sal", mvSeat: "Sal", mvKind: ROLL_IN, mvFirst: R, mvNth: 0, mvOf: 1, mvFx: roll.p[0], mvFy: roll.p[1], mvFz: roll.p[2], mvAgain: true });
    expect(rollBreakAgainWaits(w.things), "the roll waits once stamped").toBe(true);
    for (let i = 0; i < 2 * K && starts.length === 0; i++) step();
    console.log(`MEN ROLLBREAKAGAIN stamped ${R - night.startTick}, begun +${(starts[0] ?? NaN) - R}, until +${sal.actionUntil - R}, busy until ${String(sal.busyUntil)}, args ${JSON.stringify(sal.args.slice(0, 2))}`);
    expect(starts.length, "breaks begun within two steps of the stamp").toBe(1);
    const since = sal.actionSince;
    expect(since - R, "the first step after the stamp").toBeLessThanOrEqual(K);
    expect(fineAskOf(sal.args)?.kind, "the break he stands for").toBe("roll");
    expect(sal.actionUntil - since, "its length").toBe(FINE.rollTicks);
    expect(sal.busyUntil, "what the game waits for").toBeNull();
    for (let i = 0; i < K + 1 && typeof roll.data.mvSince !== "number"; i++) step();
    expect(roll.data.mvSince, "the action written on the roll").toBe(since);
    expect(rollBreakAgainWaits(w.things), "the roll waits with his action written on it").toBe(false);
    while (w.tick < since + FINE.rollTicks + 40 * K && !w.game.over) step();
    expect(starts, "breaks begun in all").toEqual([since]);
  });
});

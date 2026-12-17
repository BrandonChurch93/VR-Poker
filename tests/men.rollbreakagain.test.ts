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
import { ROLL_BREAK_ACTION, ROLL_IN, rollBreakAgainWaits, rollBreakReachAt } from "../src/scenes/sal/built/rollbreak";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { rollReachOf } from "../src/scenes/table/handsteps";
import { readTheList } from "../src/sound/testing/listread";

describe("men.rollbreakagain: a roll stamped anew for his hand (night.later, seed 93, no order pressed)", () => {
  vi.setConfig({ testTimeout: 600_000 });
  beforeAll(async () => { await readTheList(); });
  const K = 4; // ticks of one puppet step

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

  // OUT OF HIS REACH (the lead's B9348, Dec 16, 2026: "own the actual dealer reach when released/outside standing
  // reach ... must be collected once physically available ... without putting a roll across the room in a tick").
  // The same stamp written on the roll LYING WHERE HIS HAND DOES NOT REACH (this row puts it there itself: the
  // dealer's far side of the felt, right of his right arm's standing reach): he begins no break on any step, nothing
  // is written on the roll and it lies where it lay, every tick; put back where it lay at the player's place, with
  // the stamp's from there, he begins ONE on a whole step within two.
  it("out of his seated and his standing reach he begins none and the roll lies; back in reach he begins one", () => {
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
    const rollOf = () => w.things.list.find((t) => t.kind === "roll" && t.owner === "You" && t.where === "table" && t.heldBy === null);
    for (let i = 0; i < 2_000 && !(i >= 300 && sal.action === "idle" && sal.queue.length === 0 && sal.awaits.length === 0 && rollOf()); i++) step();
    const roll = rollOf()!;
    expect(roll, "the player's roll lies at his place").toBeTruthy();
    const fr = frameOf("Sal");
    const seat = { at: fr.seat as [number, number, number], forward: fr.f as [number, number, number] };
    const home: [number, number, number] = [roll.p[0], roll.p[1], roll.p[2]];
    const far: [number, number, number] = [0.4, roll.p[1], 0.2];
    const stamp = (at: readonly [number, number, number]): number => {
      roll.p = [at[0], at[1], at[2]];
      roll.v = [0, 0, 0];
      Object.assign(roll.data, { handOffAgain: w.tick, handOffBy: "Sal", mvSeat: "Sal", mvKind: ROLL_IN, mvFirst: w.tick, mvNth: 0, mvOf: 1, mvFx: at[0], mvFy: at[1], mvFz: at[2], mvAgain: true });
      return w.tick;
    };
    // The reading by place the table asks before it stamps (`rollBreakReachAt`): the same answers, nothing stamped.
    expect(rollBreakReachAt(w.things, far, seat), "by place, out of reach").toBe(false);
    expect(rollBreakReachAt(w.things, home, seat), "by place, at the player's place").toBe(true);
    expect(rollBreakReachAt(w.things, [-0.2, roll.p[1], -0.2], seat), "by place, in his seated reach").toBe(true);
    // The same reading as the table has it once his scene has begun the night (handsteps.ts, `registerRollReach`).
    expect(rollReachOf("Sal", w.things, far), "the table's reading of his reach, out of reach").toBe(false);
    expect(rollReachOf("Sal", w.things, home), "the table's reading of his reach, at the player's place").toBe(true);
    const R = stamp(far);
    expect(rollBreakAgainWaits(w.things), "the roll waits, stamped").toBe(true);
    expect(rollBreakAgainWaits(w.things, seat), "his hand reaches it where it lies").toBe(false);
    let moved = 0;
    let written = 0;
    for (let i = 0; i < 60 * K && !w.game.over; i++) {
      step();
      moved = Math.max(moved, Math.hypot(roll.p[0] - far[0], roll.p[2] - far[2]));
      if (typeof roll.data.mvSince === "number" || roll.where !== "table") written++;
    }
    console.log(`MEN ROLLBREAKAGAIN out of reach: stamped ${R - night.startTick} at (${(far[0] * 1000).toFixed(0)}, ${(far[2] * 1000).toFixed(0)}) mm, read ${w.tick - R} ticks: breaks begun ${starts.length}, ticks with an action written on the roll or the roll off the table ${written}, the roll moved most ${(moved * 1000).toFixed(1)} mm`);
    expect(starts, "breaks begun with the roll out of his reach").toEqual([]);
    expect(written, "ticks with an action written on the roll or the roll off the table").toBe(0);
    expect(moved * 1000, "the roll moved, mm").toBeLessThan(1);
    const R2 = stamp(home);
    expect(rollBreakAgainWaits(w.things, seat), "his hand reaches it at the player's place").toBe(true);
    for (let i = 0; i < 2 * K && starts.length === 0; i++) step();
    console.log(`MEN ROLLBREAKAGAIN back in reach: stamped ${R2 - night.startTick}, begun +${(starts[0] ?? NaN) - R2}, until +${sal.actionUntil - R2}, busy until ${String(sal.busyUntil)}`);
    expect(starts.length, "breaks begun within two steps of the roll lying in reach").toBe(1);
    expect(fineAskOf(sal.args)?.kind, "the break he stands for").toBe("roll");
    expect(sal.busyUntil, "what the game waits for").toBeNull();
  });
});

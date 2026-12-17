// A "BREAK A ROLL" ASKED WHILE SAL IS IN "serve" IS NOT LOST (the lead's B9368, Dec 16, 2026: "no autonomous moving
// money, no queue loss"). MEASURED by the joiner on 9a396f0539 (tests/table.awardride, mouse night 1987, four buys):
// the roll was broken on tick 6149 inside his serve, the reaction was dropped and the table wrote the roll and its
// five stacks ALONE at +4.
//
// A MADE STATE, by ticks only: on a tick he is idle with the player's roll lying at his place this row writes the
// table's stamp on the roll itself (a "roll_in" for seat "Sal", no action written), puts him in "serve" with no
// order of the shop's in hand (the stay after a serve: it ends on his next step), and puts the game's reaction in
// his inbox. Held: "break a roll" stands in his inbox on every tick until he begins it; he begins ONE, within two
// steps of the serve's end; the serve is not cut by it.
// What is NOT here: a real order of the shop's and its serve, the table's own stamp and wait
// (tests/table.awardride.test.ts), the drawn body, a headset.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { ROLL_BREAK_ACTION, ROLL_IN, rollBreakStampWaits } from "../src/scenes/sal/built/rollbreak";
import { readTheList } from "../src/sound/testing/listread";

describe("men.breakinserve: a roll broken while he serves (night.later, seed 93, no order pressed)", () => {
  vi.setConfig({ testTimeout: 600_000 });
  beforeAll(async () => { await readTheList(); });
  const K = 4; // ticks of one puppet step

  it("the reaction waits in his inbox through the serve and he begins one break on the first steps after it", () => {
    const night = startNight({ preset: "night.later", seed: 93, autoplay: true });
    const w = night.engine.world;
    const sal = w.men.Sal;
    const rollOf = () => w.things.list.find((t) => t.kind === "roll" && t.owner === "You" && t.where === "table" && t.heldBy === null);
    for (let i = 0; i < 2_000 && !(i >= 300 && sal.action === "idle" && sal.queue.length === 0 && sal.awaits.length === 0 && rollOf()); i++) night.engine.step(1);
    const roll = rollOf()!;
    expect(roll, "the player's roll lies at his place").toBeTruthy();
    const R = w.tick;
    Object.assign(roll.data, { mvSeat: "Sal", mvKind: ROLL_IN, mvFirst: R, mvNth: 0, mvOf: 1, mvFx: roll.p[0], mvFy: roll.p[1], mvFz: roll.p[2], brokeAt: R });
    expect(rollBreakStampWaits(w.things), "the roll's stamp waits for his action").toBe(true);
    Object.assign(sal, { action: "serve", args: ["made.0", "sliding"], actionSince: R - 2 * K, actionUntil: R + 2 * K });
    sal.inbox.push({ action: ROLL_BREAK_ACTION, look: "You" });
    const starts: number[] = [];
    const cuts: number[] = [];
    let inInbox = 0;
    let read = 0;
    let serveEnd = NaN;
    let was = { action: sal.action, since: sal.actionSince };
    for (let i = 0; i < 12 * K && starts.length === 0; i++) {
      night.engine.step(1);
      read++;
      if (sal.inbox.some((r) => r.action === ROLL_BREAK_ACTION)) inInbox++;
      if (was.action === "serve" && sal.action !== "serve") {
        serveEnd = w.tick;
        if (sal.action === ROLL_BREAK_ACTION) cuts.push(w.tick);
      }
      if (sal.action === ROLL_BREAK_ACTION && (was.action !== sal.action || was.since !== sal.actionSince)) starts.push(w.tick);
      was = { action: sal.action, since: sal.actionSince };
    }
    console.log(`MEN BREAKINSERVE stamped ${R - night.startTick}: the serve ended +${serveEnd - R}; "break a roll" in his inbox on ${inInbox} of the ${read - 1} ticks before he began; begun +${(starts[0] ?? NaN) - R}; serves cut by it ${cuts.length}`);
    expect(starts.length, "breaks begun").toBe(1);
    expect(inInbox, "ticks it stood in his inbox before he began").toBe(read - 1);
    expect(cuts, "serves the break cut").toEqual([]);
    expect(starts[0]! - serveEnd, "ticks from the serve's end to the break").toBeLessThanOrEqual(2 * K);
    for (let i = 0; i < K + 1 && typeof roll.data.mvSince !== "number"; i++) night.engine.step(1);
    expect(roll.data.mvSince, "the action written on the roll").toBe(sal.actionSince);
    expect(roll.data.mvAlone, "the roll sent alone").not.toBe(true);
    while (w.tick < starts[0]! + 120 * K && !w.game.over) {
      night.engine.step(1);
      if (sal.action === ROLL_BREAK_ACTION && (was.action !== sal.action || was.since !== sal.actionSince)) starts.push(w.tick);
      was = { action: sal.action, since: sal.actionSince };
    }
    expect(starts.length, "breaks begun in all").toBe(1);
  });
});

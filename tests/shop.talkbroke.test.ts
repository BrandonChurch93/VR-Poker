// THE WORDS ON A PLAYER WHO IS OUT OF MONEY, AND THE WORDS ON HIS BUYS (the lead's B1421, 4 and B1427, 1 and 2).
//
// B12.m01 is what the men say when the player cannot pay the ante: "That's it? You're tapped?" (B12.04), then
// Sal's offer of one last hand for the car keys (B12.05), kit/02-SUBJECT.md line 95. Two faults were measured in
// the whole game (tests/shop.heldback.test.ts, the keys kept with a price held): the moment waited behind seven
// lines on buys, each of its own level, for 1,678 ticks; the keys' 20 seconds ran out in the wait, the game gave
// a held price back, and B12.04 was then begun with 40 dollars in the player's hand, and B12.05 never.
//
// Held here, on a talk with no poker under it (the test says what happens):
//   (1) B12.m01 is not begun when the player's dollars are over 0 on the tick its first line would begin: it is
//       dropped unsaid. With 0 dollars it is said.
//   (2) B12.m01 belongs to the hand itself: it goes ahead of every waiting line on a buy, and it cuts no line that
//       is being said. With four buys waiting, B12.05 is begun before half of the keys' hold time is gone.
import { describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import { MOMENT } from "../src/talk/data";
import { createTalk } from "../src/talk/engine";
import { firstNightMemory, type Happening, type Said, type TableView } from "../src/talk/facts";

const hz = config.clock.tickHz;
const HOLD = Math.round(config.game.keysHoldSeconds * hz);

const bench = () => {
  const table = { dollars: 0 };
  const view: TableView = {
    strength: () => null,
    bluffing: () => false,
    handKind: () => null,
    stillIn: () => true,
    salBald: () => true,
    donnieMustacheWhole: () => true,
    playerDollars: () => table.dollars,
  };
  const talk = createTalk({ seed: 1, view, memory: { ...firstNightMemory(), nightsPlayed: 1 }, config });
  const said: Said[] = [];
  let tick = 0;
  const b = {
    table,
    said,
    tick: () => tick,
    tell: (kind: string) => { said.push(...talk.tell({ kind, tick } as unknown as Happening)); },
    run: (ticks: number) => { for (let i = 0; i < ticks; i++) { tick++; said.push(...talk.step(tick)); } },
    settle: () => { const limit = tick + 120 * hz; while (talk.busy() && tick < limit) { tick++; said.push(...talk.step(tick)); } },
    line: (id: string) => said.find((s) => s.what === "line" && s.lineId === id),
    lines: () => said.filter((s) => s.what === "line").map((s) => `${s.tick} ${s.moment} ${s.lineId}`),
  };
  b.tell("night.start");
  b.run(hz);
  b.settle();
  return b;
};

/** Four buys set off on four ticks running; the first line on the first is being said, the rest wait. */
const fourBuysWaiting = () => {
  const b = bench();
  const before = b.lines().length;
  for (const buy of ["buy.darts", "buy.dice", "buy.camera", "buy.extinguisher"]) { b.tell(buy); b.run(1); }
  for (let i = 0; i < 30 * hz && b.lines().length === before; i++) b.run(1);
  b.run(4);
  return b;
};

describe("the words on a player who is out of money and the words on his buys (B1421, 4; B1427, 1 and 2)", () => {
  test("the keys' hold time is 20 seconds, and the words on the four buys are of B12.m01's own level", () => {
    expect(HOLD).toBe(1200);
    for (const m of ["G3.m01", "G2.m05", "G3.m12", "G4.m13"]) expect(MOMENT.get(m)?.level, m).toBe(MOMENT.get("B12.m01")?.level);
  });

  test("B12.m01 is said to a player with 0 dollars: B12.04, then Sal's offer B12.05", () => {
    const b = bench();
    b.table.dollars = 0;
    b.tell("player.broke");
    b.tell("keys.offer");
    b.run(HOLD / 2);
    expect(b.line("B12.04"), `lines begun: ${b.lines().join("; ")}`).toBeTruthy();
    expect(b.line("B12.05"), `lines begun: ${b.lines().join("; ")}`).toBeTruthy();
  });

  test("B12.m01 is not begun when the player's dollars are over 0 on the tick its first line would begin: no B12.04, no line of the moment at all", () => {
    const b = fourBuysWaiting();
    const beingSaid = b.said.filter((s) => s.what === "line").slice(-1)[0];
    expect(beingSaid.endTick, "a line on a buy is being said").toBeGreaterThan(b.tick());
    b.table.dollars = 0;
    b.tell("player.broke");
    // the money comes back while the moment waits for the line that is being said to end
    b.run(1);
    b.table.dollars = 40;
    b.run(60 * hz);
    b.settle();
    expect(b.said.filter((s) => s.moment === "B12.m01").map((s) => `${s.what} ${s.lineId} ${s.tick}`), `lines begun: ${b.lines().join("; ")}`).toEqual([]);
  });

  test("with four buys waiting, B12.m01 goes ahead of the lines on the buys and cuts no line: B12.04 is the next line begun after the one being said, and B12.05 is begun before half the hold time is gone", () => {
    const b = fourBuysWaiting();
    const beingSaid = b.said.filter((s) => s.what === "line").slice(-1)[0];
    expect(beingSaid.endTick, "a line on a buy is being said").toBeGreaterThan(b.tick());
    const before = b.lines().length;
    b.table.dollars = 0;
    const broke = b.tick();
    b.tell("player.broke");
    b.tell("keys.offer");
    b.run(HOLD);
    b.settle();
    const after = b.said.filter((s) => s.what === "line").slice(before);
    expect(after[0]?.lineId, `lines begun: ${b.lines().join("; ")}`).toBe("B12.04");
    // no line that was being said is cut for it
    expect(after[0].tick, "B12.04 begins once the line being said has ended").toBeGreaterThanOrEqual(beingSaid.endTick);
    expect(b.said.filter((s) => s.what === "stop").map((s) => `${s.lineId} ${s.tick}`)).toEqual([]);
    const offer = b.line("B12.05");
    expect(offer, `lines begun: ${b.lines().join("; ")}`).toBeTruthy();
    expect((offer as Said).tick - broke, `B12.05 begun ${(offer as Said).tick - broke} ticks after the player is out`).toBeLessThan(HOLD / 2);
    // the words on the buys are still said, after it
    const buys = after.filter((s) => /^G\d\./.test(s.moment)).map((s) => s.moment);
    expect(buys.length, `lines begun: ${b.lines().join("; ")}`).toBeGreaterThanOrEqual(3);
    console.log(`MEASURED four buys waiting, the player out on tick ${broke}: B12.04 begun ${after[0].tick - broke} ticks after, B12.05 ${(offer as Said).tick - broke} ticks after (the hold ${HOLD}); lines begun: ${b.lines().join("; ")}`);
  });
});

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
//   (3) THE PLAYER'S TIME TO ANSWER (the lead's B1454, 4): from B12.05's last word at least 480 ticks of the keys'
//       hold are left, with four buys waiting. No line is cut for it.
//   (4) SAL DOES NOT OFFER WHAT IS ALREADY STAKED (the lead's B1454, 5; kit/02-SUBJECT.md line 95): once the keys are
//       past the line no line of B12.m01 that offers the hand for them, leads into the offer or answers it is
//       begun; a line being said is not cut; the moment goes on from its first line that still makes sense.
//       By the script's own words: B12.04 "That's it? You're tapped?" (Sal to the player: the question his keys have
//       answered, and the lead-in to the offer) and B12.05 "Tell you what, those keys — put 'em in the middle, I
//       deal you one more." (the offer) are Sal's; B12.06 "Pal, don't... do it. No, don't." (Donnie to the player)
//       answers the offer. B12.07 "What's he drive?" (Vince to Donnie) is about the car and still makes sense with
//       the keys on the felt; B12.08 "It's nice! It's... it runs." answers B12.07. So after the stake the moment
//       goes on from B12.07.
import { describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import { LINE, MOMENT } from "../src/talk/data";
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
    // B1454 (4): the player's time to answer: what is left of the hold when the offer's last word is said
    const left = broke + HOLD - (offer as Said).endTick;
    expect(left, `B12.05 ends on tick ${(offer as Said).endTick}, the hold runs out on ${broke + HOLD}: ${left} ticks left`).toBeGreaterThanOrEqual(480);
    console.log(`MEASURED four buys waiting, the player out on tick ${broke}: B12.04 begun ${after[0].tick - broke} ticks after, B12.05 ${(offer as Said).tick - broke} ticks after, its last word ${(offer as Said).endTick - broke} ticks after: ${left} ticks of the hold's ${HOLD} left; lines begun: ${b.lines().join("; ")}`);
  });

  test("the script's own words (B1454, 5): B12.05 is the offer for the keys, B12.06 answers it, B12.07 and B12.08 are about the car", () => {
    expect([LINE.get("B12.04")?.speaker, LINE.get("B12.04")?.text]).toEqual(["Sal", "That's it? You're tapped?"]);
    expect([LINE.get("B12.05")?.speaker, LINE.get("B12.05")?.text]).toEqual(["Sal", "Tell you what, those keys — put 'em in the middle, I deal you one more."]);
    expect([LINE.get("B12.06")?.speaker, LINE.get("B12.06")?.text]).toEqual(["Donnie", "Pal, don't... do it. No, don't."]);
    expect([LINE.get("B12.07")?.speaker, LINE.get("B12.07")?.text]).toEqual(["Vince", "What's he drive?"]);
    expect([LINE.get("B12.08")?.speaker, LINE.get("B12.08")?.text]).toEqual(["Donnie", "It's nice! It's... it runs."]);
    expect(MOMENT.get("B12.m01")?.entries.map((e) => e.id)).toEqual(["B12.04", "B12.05", "B12.06", "B12.07", "B12.08"]);
  });

  test("the keys kept in his pocket: all five lines of B12.m01 are said in their order", () => {
    const b = bench();
    b.tell("player.broke");
    b.tell("keys.offer");
    b.run(HOLD);
    b.settle();
    expect(b.said.filter((s) => s.what === "line" && s.moment === "B12.m01").map((s) => s.lineId), `lines begun: ${b.lines().join("; ")}`).toEqual(["B12.04", "B12.05", "B12.06", "B12.07", "B12.08"]);
  });

  test("the keys put in on the tick after they are offered, four buys waiting (B1454, 5): B12.04, B12.05 and B12.06 are not begun; the moment goes on from B12.07 \"What's he drive?\" and B12.08, and no line is cut", () => {
    const b = fourBuysWaiting();
    const before = b.lines().length;
    b.table.dollars = 0;
    const broke = b.tick();
    b.tell("player.broke");
    b.tell("keys.offer");
    b.run(1);
    b.tell("keys.in");
    b.run(HOLD);
    b.settle();
    const after = b.said.filter((s) => s.what === "line").slice(before);
    console.log(`MEASURED the keys in on the tick after the offer (out on tick ${broke}): lines begun after it: ${after.map((s) => `${s.tick} ${s.moment} ${s.lineId}`).join("; ")}`);
    expect(after.filter((s) => s.moment === "B12.m01").map((s) => s.lineId), "the lines of B12.m01 begun after the stake").toEqual(["B12.07", "B12.08"]);
    expect(b.said.filter((s) => s.what === "stop").map((s) => `${s.lineId} ${s.tick}`), "lines cut").toEqual([]);
    // the words on the keys going in are still said
    expect(b.line("B12.09"), "B12.09, on the keys going in").toBeTruthy();
  });

  test("the keys put in while Sal's offer is being said (B1454, 5): B12.05 is said to its end, B12.06 is not begun, the moment goes on from B12.07", () => {
    const b = bench();
    b.tell("player.broke");
    b.tell("keys.offer");
    for (let i = 0; i < HOLD && !b.line("B12.05"); i++) b.run(1);
    const offer = b.line("B12.05") as Said;
    expect(offer, "B12.05 is begun").toBeTruthy();
    b.run(10);
    expect(offer.endTick, "B12.05 is being said").toBeGreaterThan(b.tick());
    b.tell("keys.in");
    b.run(HOLD);
    b.settle();
    expect(b.said.filter((s) => s.what === "line" && s.moment === "B12.m01").map((s) => s.lineId), `lines begun: ${b.lines().join("; ")}`).toEqual(["B12.04", "B12.05", "B12.07", "B12.08"]);
    expect(b.said.filter((s) => s.what === "stop").map((s) => `${s.lineId} ${s.tick}`), "lines cut").toEqual([]);
    const next = b.line("B12.07") as Said;
    expect(next.tick, "B12.07 begins once the offer has ended").toBeGreaterThanOrEqual(offer.endTick);
  });

  test("the keys put in after Donnie's answer has begun: nothing of the moment is passed over", () => {
    const b = bench();
    b.tell("player.broke");
    b.tell("keys.offer");
    for (let i = 0; i < HOLD && !b.line("B12.06"); i++) b.run(1);
    expect(b.line("B12.06"), "B12.06 is begun").toBeTruthy();
    b.run(2);
    b.tell("keys.in");
    b.run(HOLD);
    b.settle();
    expect(b.said.filter((s) => s.what === "line" && s.moment === "B12.m01").map((s) => s.lineId), `lines begun: ${b.lines().join("; ")}`).toEqual(["B12.04", "B12.05", "B12.06", "B12.07", "B12.08"]);
    expect(b.said.filter((s) => s.what === "stop").map((s) => `${s.lineId} ${s.tick}`), "lines cut").toEqual([]);
  });
});

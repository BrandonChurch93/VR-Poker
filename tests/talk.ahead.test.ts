// The answer to a thing used goes ahead of the words on a buy (the lead's ruling B369, Dec 4, 2026).
//
// Before it, every event of the shop was a moment of level 2 and the waiting moments were said oldest first, so
// the answer to a use started after every line of every older remark. Now a row set off by an event `use.*` or
// `hands.*` goes ahead of the other waiting moments of its level, and the lines not yet said of a started
// exchange on a buy that it went ahead of are dropped for the night, by the rule kit/11-TALK.md, section 4, has
// for an exchange that is cut. Kept, and measured here: a line of level 1 goes first; a line that is being said
// is never stopped; two answers that both go ahead keep the order they were set off in; with no use the
// exchange on a buy is said as before; a happening of the table that sets off the same row is played as before.
import { describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import { createBench, type Bench } from "../src/talk/bench";
import { brokenRules } from "../src/talk/check";
import { MOMENT, SHOP_EVENTS } from "../src/talk/data";
import type { Happening, Said } from "../src/talk/facts";
import { answersAUse, isABuy, ROWS } from "../src/talk/triggers";

const hz = config.clock.tickHz;
const T = config.talk;
const sec = (s: number) => Math.round(s * hz);
const voices = (said: Said[]) => said.filter((s) => s.what === "line" || s.what === "sound" || s.what === "cue");
const lineOf = (b: Bench, id: string) => voices(b.said).find((s) => s.lineId === id);
const tell = (b: Bench, kind: string, fields: Partial<Happening> = {}) => b.tell(kind as Happening["kind"], fields);
const oneTick = (b: Bench, n = 1) => b.run(n / hz);

/** The five exchanges on a buy that have two lines, and a use to answer during the first of them. */
const CASES = [
  { buy: "buy.beer", moment: "G2.m04", first: "G2.04", second: "G2.05", use: "use.hairspray.spray.donnie", answer: "G4.m02" },
  { buy: "buy.peanuts", moment: "G2.m06", first: "G2.07", second: "G2.08", use: "hands.peanut.donnie", answer: "C6.m04" },
  { buy: "buy.boombox", moment: "G3.m16", first: "G3.17", second: "G3.18", use: "use.boombox.play", answer: "G3.m17" },
  { buy: "buy.hairspray", moment: "G4.m01", first: "G4.01", second: "G4.02", use: "use.hairspray.fire", answer: "G4.m04" },
  { buy: "buy.clippers", moment: "G5.m01", first: "G5.01", second: "G5.02", use: "use.clippers.mustache.donnie", answer: "G5.m03" },
] as const;

/** A night in which the thing has been bought and the first line on it is being said, four ticks in. */
const duringTheFirstLine = (buy: string, first: string): { b: Bench; line: Said } => {
  const b = createBench();
  tell(b, buy);
  for (let i = 0; i < sec(30) && !lineOf(b, first); i++) oneTick(b);
  const line = lineOf(b, first) as Said;
  expect(line, `${first} is said on ${buy}`).toBeTruthy();
  oneTick(b, 4);
  expect(b.tick(), `${first} is still being said`).toBeLessThan(line.endTick);
  return { b, line };
};
const toTheEnd = (b: Bench) => {
  b.run(40);
  b.settle();
};

describe("the answer to a use and the words on a buy (ruling B369)", () => {
  test("the five exchanges on a buy that have two lines are the five of script/moments.json, and each second line answers the first", () => {
    const two = SHOP_EVENTS.filter((e) => e.moment && isABuy(e.event) && (MOMENT.get(e.moment)?.entries.length ?? 0) > 1).map((e) => e.event);
    expect(two.sort()).toEqual(CASES.map((c) => c.buy).sort());
    for (const c of CASES) {
      const entries = MOMENT.get(c.moment)?.entries ?? [];
      expect(entries.map((e) => e.id)).toEqual([c.first, c.second]);
      expect(entries[1].after).toEqual([c.first]);
      expect(MOMENT.get(c.answer)?.level).toBe(MOMENT.get(c.moment)?.level);
    }
  });

  for (const c of CASES)
    test(`${c.buy}: a use during ${c.first} drops ${c.second} for the night, and the answer starts as ${c.first} ends`, () => {
      const { b, line } = duringTheFirstLine(c.buy, c.first);
      const useTick = b.tick();
      tell(b, c.use);
      toTheEnd(b);
      const all = voices(b.said);
      const answer = all.find((s) => s.moment === c.answer) as Said;
      expect(answer, `${c.use} is answered`).toBeTruthy();
      expect(answer.setOffTick).toBe(useTick);
      // It starts as the line being said ends. Rule 7 is kept: lines of two causes start at least
      // talk.betweenCausesSeconds apart, so after a line shorter than that the answer starts that long after it began.
      const wanted = Math.max(line.endTick, line.tick + sec(T.betweenCausesSeconds));
      expect(answer.tick, "the answer's start").toBe(wanted);
      // Nothing is said between the line and the answer, and the second line is not said at all.
      expect(all.filter((s) => s.tick > line.tick && s.tick < answer.tick)).toEqual([]);
      expect(b.ids()).not.toContain(c.second);
      // The line that was being said is said whole: nothing stopped it.
      expect(b.said.filter((s) => s.what === "stop" && s.level <= 2)).toEqual([]);
      const notes = b.talk.takeNotes().filter((n) => n.moment === c.moment);
      expect(notes.map((n) => n.note).join(" | ")).toContain("went ahead of the rest of it: dropped for the night");
      // Dropped for the night: bought again after the lockout, neither line of the exchange is said.
      b.run(T.lockoutSeconds + 20);
      const before = b.said.length;
      tell(b, c.buy);
      toTheEnd(b);
      expect(voices(b.said.slice(before)).filter((s) => s.moment === c.moment)).toEqual([]);
      expect(b.ids()).not.toContain(c.second);
      expect(brokenRules(b.said, b.happenings), c.buy).toEqual([]);
      console.log(`MEASURED ${c.buy} then ${c.use}: ${c.first} ticks ${line.tick} to ${line.endTick}, use at ${useTick}, answer ${answer.lineId} at ${answer.tick} (${((answer.tick - useTick) / hz).toFixed(2)} s after the use), ${c.second} not said`);
    });

  test("with no use, each of the five exchanges is said whole, the second line its written wait after the first", () => {
    for (const c of CASES) {
      const b = createBench();
      tell(b, c.buy);
      toTheEnd(b);
      const one = lineOf(b, c.first) as Said;
      const two = lineOf(b, c.second) as Said;
      expect(one, c.first).toBeTruthy();
      expect(two, c.second).toBeTruthy();
      const gap = sec((T.gapSeconds as Record<string, number | null>)[two.lands] ?? 0);
      expect(two.tick, `${c.second} lands "${two.lands}"`).toBe(one.endTick + gap);
      expect(voices(b.said).filter((s) => s.moment === c.moment).map((s) => s.lineId)).toEqual([c.first, c.second]);
      expect(b.talk.takeNotes().filter((n) => n.moment === c.moment)).toEqual([]);
      expect(brokenRules(b.said, b.happenings), c.buy).toEqual([]);
    }
  });

  test("a use after the exchange is over changes nothing of it, and a buy after a use is said whole", () => {
    const b = createBench();
    tell(b, "buy.clippers");
    toTheEnd(b);
    tell(b, "use.clippers.mustache.donnie");
    toTheEnd(b);
    expect(b.ids().filter((id) => ["G5.01", "G5.02", "G5.05"].includes(id))).toEqual(["G5.01", "G5.02", "G5.05"]);
    // The use is set off first and its answer is being said when the thing is bought: the answer did not go ahead
    // of the exchange, it was there first, and both lines of the exchange are said after it.
    const c = createBench();
    tell(c, "use.hairspray.spray.donnie");
    for (let i = 0; i < sec(10) && !lineOf(c, "G4.03"); i++) oneTick(c);
    oneTick(c, 4);
    tell(c, "buy.beer");
    toTheEnd(c);
    expect(c.ids().filter((id) => ["G4.03", "G2.04", "G2.05"].includes(id))).toEqual(["G4.03", "G2.04", "G2.05"]);
  });

  test("an exchange on a buy that has not started when the answer goes ahead is not dropped: it is said whole after the answer", () => {
    // The ruling drops the unsaid rest of an exchange, by the rule of an exchange that is cut, and that rule is
    // of an exchange that had started. Words on a buy of which no line has been said wait, and are said after.
    const { b, line } = duringTheFirstLine("buy.dice", "G2.06");
    tell(b, "buy.beer");
    oneTick(b, 2);
    tell(b, "use.hairspray.spray.donnie");
    toTheEnd(b);
    const after = voices(b.said).filter((s) => s.tick >= line.tick).map((s) => s.lineId);
    expect(after.slice(0, 4)).toEqual(["G2.06", "G4.03", "G2.04", "G2.05"]);
    expect(b.talk.takeNotes().filter((n) => n.moment === "G2.m04")).toEqual([]);
    expect(brokenRules(b.said, b.happenings)).toEqual([]);
  });

  test("a line of level 1 that comes due while the answer waits is said first, and the answer after it", () => {
    const { b, line } = duringTheFirstLine("buy.clippers", "G5.01");
    tell(b, "use.clippers.mustache.donnie");
    oneTick(b, 2);
    tell(b, "hand.start", { hand: 1 });
    oneTick(b, 2);
    tell(b, "ante.paid");
    toTheEnd(b);
    const all = voices(b.said);
    const call = all.find((s) => s.moment === "A1.m01") as Said;
    const answer = all.find((s) => s.moment === "G5.m03") as Said;
    expect(call, "Sal's ante call").toBeTruthy();
    expect(call.level).toBe(1);
    expect(answer, "the answer").toBeTruthy();
    // The call was set off after the use, and still goes first, as the line being said ends.
    expect(call.setOffTick).toBeGreaterThan(answer.setOffTick);
    expect(call.tick).toBe(line.endTick);
    expect(answer.tick).toBeGreaterThanOrEqual(call.endTick);
    expect(all.filter((s) => s.tick > line.tick && s.tick < answer.tick).map((s) => s.moment)).toEqual(["A1.m01"]);
    expect(b.said.filter((s) => s.what === "stop" && s.level <= 2)).toEqual([]);
    expect(b.ids()).not.toContain("G5.02");
    expect(brokenRules(b.said, b.happenings)).toEqual([]);
  });

  test("whatever is used or done with the hands, the line being said is said to its last tick: no stop, and no line starts inside it", () => {
    const uses = SHOP_EVENTS.filter((e) => e.moment && answersAUse(e.event));
    expect(uses.length).toBe(72);
    let answered = 0;
    for (const e of uses) {
      const { b, line } = duringTheFirstLine("buy.clippers", "G5.01");
      const useTick = b.tick();
      tell(b, e.event);
      toTheEnd(b);
      const all = voices(b.said);
      expect(b.said.filter((s) => s.what === "stop" && s.level <= 2), e.event).toEqual([]);
      expect(all.filter((s) => s.tick > line.tick && s.tick < line.endTick), e.event).toEqual([]);
      const own = all.filter((s) => s.setOffTick === useTick && s.tick > line.tick);
      if (!own.length) continue; // the man answers this one without a word in this state
      answered++;
      // Where the use is answered with a line, that line is the next one after the line being said, and the
      // second line on the buy is not said.
      const next = all.find((s) => s.tick >= line.endTick) as Said;
      expect(next.setOffTick, `${e.event}: the next line is the answer`).toBe(useTick);
      expect(b.ids(), e.event).not.toContain("G5.02");
    }
    expect(answered).toBeGreaterThan(50);
    console.log(`MEASURED: of the 72 events use.* and hands.* that have a moment, ${answered} are answered with a line during G5.01; in each the answer is the next line and G5.01 is said whole`);
  });

  test("two answers that both go ahead keep the order they were set off in: the exchange of the use, then the man's own", () => {
    const { b, line } = duringTheFirstLine("buy.hairspray", "G4.01");
    tell(b, "use.hairspray.fire");
    oneTick(b, 2);
    tell(b, "use.hairspray.fire.sal");
    toTheEnd(b);
    const all = voices(b.said).filter((s) => s.tick > line.tick);
    const order = all.filter((s) => s.moment === "G4.m04" || s.moment === "G4.m05").map((s) => s.lineId);
    expect(order).toEqual(["G4.05", "G4.06", "G4.07", "G4.08"]);
    expect(b.ids()).not.toContain("G4.02");
    // Set off the other way round. Changed by the lead's ruling B394 (Dec 4, 2026), points 2 (c) and 3 (a): the
    // exchange's first line lands "cuts in" and goes before a waiting answer, and Sal's own answer ("long pause")
    // is written as the closer and waits for the exchange to end. Until then this was G4.08, G4.05, G4.06, G4.07.
    const other = duringTheFirstLine("buy.hairspray", "G4.01");
    tell(other.b, "use.hairspray.fire.sal");
    oneTick(other.b, 2);
    tell(other.b, "use.hairspray.fire");
    toTheEnd(other.b);
    const back = voices(other.b.said).filter((s) => s.moment === "G4.m04" || s.moment === "G4.m05").map((s) => s.lineId);
    expect(back).toEqual(["G4.05", "G4.06", "G4.07", "G4.08"]);
    // The order set off, both ways round, with two answers of which neither's first line cuts in:
    // G3.m17 (the boombox plays: G3.19, G3.20, G3.21) and G4.m05 (Sal's own answer to the fire: G4.08).
    for (const [one, two, lines] of [
      ["use.boombox.play", "use.hairspray.fire.sal", ["G3.19", "G3.20", "G3.21", "G4.08"]],
      ["use.hairspray.fire.sal", "use.boombox.play", ["G4.08", "G3.19", "G3.20", "G3.21"]],
    ] as const) {
      for (const m of ["G3.m17", "G4.m05"]) expect(MOMENT.get(m)?.entries[0].lands, m).not.toBe("cuts in");
      const d = duringTheFirstLine("buy.hairspray", "G4.01");
      tell(d.b, one);
      oneTick(d.b, 2);
      tell(d.b, two);
      toTheEnd(d.b);
      expect(voices(d.b.said).filter((s) => s.moment === "G3.m17" || s.moment === "G4.m05").map((s) => s.lineId), `${one} then ${two}`).toEqual([...lines]);
    }
  });

  test("a row that a happening of the table also sets off is played for that happening as before: a lean toward Vince's cards waits its turn, a hand on them goes ahead", () => {
    // B8.m01 is set off by "lean.cards" (the table's) and by "hands.grab.cards.vince" (the shop's).
    const row = ROWS.find((r) => r.moment === "B8.m01");
    expect(row?.on).toEqual(["lean.cards", "hands.grab.cards.vince"]);
    const lean = duringTheFirstLine("buy.clippers", "G5.01");
    tell(lean.b, "lean.cards", { man: "Vince" });
    toTheEnd(lean.b);
    const leanIds = voices(lean.b.said).filter((s) => s.tick >= lean.line.tick);
    const leanAnswer = leanIds.findIndex((s) => s.moment === "B8.m01");
    expect(leanAnswer, "the lean is answered").toBeGreaterThan(0);
    expect(leanIds[1].lineId, "the second line on the buy is next, as before").toBe("G5.02");
    expect(leanAnswer).toBeGreaterThan(1);

    const grab = duringTheFirstLine("buy.clippers", "G5.01");
    tell(grab.b, "hands.grab.cards.vince");
    toTheEnd(grab.b);
    const grabIds = voices(grab.b.said).filter((s) => s.tick >= grab.line.tick);
    expect(grabIds[1].moment, "the answer to the hand is next").toBe("B8.m01");
    expect(grab.b.ids()).not.toContain("G5.02");
  });

  test("the rows say it: every row an event use.* or hands.* sets off says it goes ahead, and no other row does but B12.m01", () => {
    const names = new Set(SHOP_EVENTS.map((e) => e.event));
    for (const r of ROWS) {
      const uses = r.on.filter((k) => names.has(k) && answersAUse(k)).length;
      // B1427 (2), B1439 (8), B1454 (3): one row more goes ahead by the lead's ruling, named here: B12.m01, the words on
      // a player who cannot pay, so that Sal's offer for the keys is said while the keys can still be put in.
      expect(r.words.includes("goes ahead of the other waiting moments of its level"), r.moment).toBe(uses > 0 || r.moment === "B12.m01");
      const twoLineBuy = r.on.some((k) => names.has(k) && isABuy(k)) && (MOMENT.get(r.moment)?.entries.length ?? 0) > 1;
      expect(r.words.includes("is dropped for the night"), r.moment).toBe(twoLineBuy);
    }
    const use = SHOP_EVENTS.filter((e) => e.moment && answersAUse(e.event));
    for (const e of use) expect(ROWS.some((r) => r.moment === e.moment && r.on.includes(e.event)), e.event).toBe(true);
  });
});

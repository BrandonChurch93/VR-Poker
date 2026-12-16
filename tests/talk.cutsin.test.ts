// A first line that lands "cuts in", and the order of the shop's answers (the lead's ruling B394, Dec 4, 2026).
//
// kit/11-TALK.md, section 4, the last line under Interruption: a line that "cuts in" as the first entry of a
// moment starts at the event that set it off; where a line of its own level or a higher one is being said, it
// starts as that line ends. Before this ruling the engine said the waiting moments of a level oldest first, so
// such a line started after every line of every older moment. What the kit left open is ruled in B394, point 3:
//   (a) it starts as the line being said ends, before the next entry of the exchange being said and before every
//       waiting moment of level 2, whether that moment goes ahead or not; two such moments keep their order;
//   (b) level 1 goes first, the rest of a level 1 exchange too;
//   (c) what is unsaid of the level 2 exchange it cut into is dropped for the night; a story pauses and resumes;
//       and the exchange on a use is not dropped by a man's own answer to the same use (point 2 (c));
//   (d) no line of level 1 or 2 is ever stopped.
// And point 2: (1) the words on a buy that have not started are dropped unsaid only when the answer is to a use of
// the very thing bought; (2a) `buy.short` goes ahead and drops nothing; (2b) `temper.*` goes ahead, after the
// answer to the event that raised it.
import { describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import { createBench, secondNightMemory, type Bench } from "../src/talk/bench";
import { brokenRules } from "../src/talk/check";
import { MOMENT, SHOP_EVENTS } from "../src/talk/data";
import { firstNightMemory, type Happening, type Said } from "../src/talk/facts";
import { shopsOrderOf, thingOf } from "../src/talk/triggers";
import { talkForANight } from "../src/talk/adapter";
import type { GameEvent, TableView as GameView } from "../src/game/events";

const hz = config.clock.tickHz;
const T = config.talk;
const sec = (s: number) => Math.round(s * hz);
const voices = (said: Said[]) => said.filter((s) => s.what === "line" || s.what === "sound" || s.what === "cue");
const lineOf = (b: Bench, id: string) => voices(b.said).find((s) => s.lineId === id);
const tell = (b: Bench, kind: string, fields: Partial<Happening> = {}) => b.tell(kind as Happening["kind"], fields);
const oneTick = (b: Bench, n = 1) => b.run(n / hz);
const toTheEnd = (b: Bench) => {
  b.run(60);
  b.settle();
};
/** Runs until the line is being said, and four ticks into it. */
const into = (b: Bench, id: string): Said => {
  for (let i = 0; i < sec(40) && !lineOf(b, id); i++) oneTick(b);
  const line = lineOf(b, id) as Said;
  expect(line, `${id} is said`).toBeTruthy();
  oneTick(b, 4);
  expect(b.tick(), `${id} is still being said`).toBeLessThan(line.endTick);
  return line;
};
/** The start kit/11 gives a line of another cause that waits for this one: its end, and rule 7 kept. */
const asItEnds = (line: Said) => Math.max(line.endTick, line.tick + sec(T.betweenCausesSeconds));
const noLevel12Stopped = (b: Bench) => expect(b.said.filter((s) => s.what === "stop" && s.level <= 2)).toEqual([]);
/** A night at the table, in the player's turn, with nothing being said. */
const atTheTable = (): Bench => {
  const b = createBench({ seed: 3, memory: secondNightMemory() });
  b.dealHand(1);
  tell(b, "turn.start", { who: "You", toCall: 0 });
  b.settle();
  return b;
};

/** A level 2 exchange being said, and a moment outside the shop whose first line lands "cuts in" set off in its first line. */
const OUTSIDE = [
  { older: "pour.overfill", olderFields: {}, exchange: "C2.m02", first: "C2.03", rest: ["C2.04", "C2.05"], newer: "drink.bottle", newerFields: {}, moment: "C1.m03", line: "C1.07" },
  { older: "pour.overfill", olderFields: {}, exchange: "C2.m02", first: "C2.03", rest: ["C2.04", "C2.05"], newer: "move.out_of_turn", newerFields: {}, moment: "B10.m01", line: "B10.01" },
  { older: "lamp.out", olderFields: {}, exchange: "C8.m01", first: "C8.01", rest: ["C8.03"], newer: "drink.bottle", newerFields: {}, moment: "C1.m03", line: "C1.07" },
] as const;

describe("a first line that lands \"cuts in\" (ruling B394, point 3)", () => {
  test("a catch while Sal's warning is waiting keeps both lines in order (addendum 001 §4)", () => {
    const b = createBench();
    tell(b, "buy.dice");
    const first = into(b, "G2.06");
    tell(b, "buy.darts");
    oneTick(b, 2);
    tell(b, "use.darts.hit.sal");
    toTheEnd(b);
    const darts = voices(b.said).filter(s => s.lineId === "G3.01" || s.lineId === "G3.04");
    expect(darts.map(s => s.lineId)).toEqual(["G3.01", "G3.04"]);
    expect(darts[0]!.tick).toBe(asItEnds(first));
    expect(darts[1]!.tick).toBe(asItEnds(darts[0]!));
    noLevel12Stopped(b);
    expect(brokenRules(b.said, b.happenings)).toEqual([]);
  });

  test("no warning: a catch is silent and does not spend Sal's answer", () => {
    const b = createBench();
    tell(b, "use.darts.hit.sal");
    toTheEnd(b);
    expect(lineOf(b, "G3.04")).toBeUndefined();
    expect(b.said.filter(s => s.what === "act" && s.lineId === "G3.04")).toHaveLength(1);
    // The table can greet the player during the first quiet minute. Count
    // all the lines from this purchase, not the opening of the night.
    const from = b.said.length;
    tell(b, "buy.darts");
    into(b, "G3.01");
    tell(b, "use.darts.hit.sal");
    toTheEnd(b);
    expect(voices(b.said.slice(from)).map(s => s.lineId)).toEqual(["G3.01", "G3.04"]);
    expect(brokenRules(b.said, b.happenings)).toEqual([]);
  });

  for (const c of OUTSIDE)
    test(`${c.newer} during ${c.first}: ${c.line} starts as ${c.first} ends, before the exchange's next entry, and the rest of ${c.exchange} is not said that night`, () => {
      expect(MOMENT.get(c.moment)?.level).toBe(2);
      expect(MOMENT.get(c.exchange)?.level).toBe(2);
      expect(MOMENT.get(c.moment)?.entries.find((e) => e.id === c.line)?.lands).toBe("cuts in");
      const b = atTheTable();
      const from = b.said.length;
      tell(b, c.older, c.olderFields);
      const first = into(b, c.first);
      const eventTick = b.tick();
      tell(b, c.newer, c.newerFields);
      toTheEnd(b);
      const all = voices(b.said.slice(from));
      const cutIn = all.find((s) => s.lineId === c.line) as Said;
      expect(cutIn, `${c.line} is said`).toBeTruthy();
      expect(cutIn.setOffTick).toBe(eventTick);
      // (a) as the line being said ends, and nothing of level 2 between: not the exchange's next entry.
      // (A sound of the exchange that overlaps its own line, C8.02 on C8.01, is part of the line being said.)
      const said = Math.max(first.endTick, ...all.filter((s) => s.moment === c.exchange && s.tick < first.endTick).map((s) => s.endTick));
      expect(cutIn.tick, `${c.line}'s start`).toBe(Math.max(said, first.tick + sec(T.betweenCausesSeconds)));
      expect(all.filter((s) => s.tick >= first.endTick && s.tick < cutIn.tick && s.moment !== c.exchange)).toEqual([]);
      // (c) the rest of the exchange is not said that night, and the note says why.
      for (const id of c.rest) expect(b.ids(), id).not.toContain(id);
      expect(b.talk.takeNotes().filter((n) => n.moment === c.exchange).map((n) => n.note).join(" | ")).toContain(`cut into by ${c.moment}`);
      // Not started again that night: set off again after the lockout, no line of it is said.
      b.run(T.lockoutSeconds + 20);
      const before = b.said.length;
      tell(b, c.older, c.olderFields);
      toTheEnd(b);
      expect(voices(b.said.slice(before)).filter((s) => s.moment === c.exchange)).toEqual([]);
      // (d) nothing of level 1 or 2 was stopped.
      noLevel12Stopped(b);
      expect(brokenRules(b.said, b.happenings), c.newer).toEqual([]);
      console.log(`MEASURED ${c.older} then ${c.newer}: ${c.first} ticks ${first.tick} to ${first.endTick}, event at ${eventTick}, ${c.line} at ${cutIn.tick} (${((cutIn.tick - eventTick) / hz).toFixed(2)} s after the event), ${c.rest.join(", ")} not said`);
    });

  test("with no moment cutting in, the exchange is said whole", () => {
    for (const c of OUTSIDE) {
      const b = atTheTable();
      const from = b.said.length;
      tell(b, c.older, c.olderFields);
      toTheEnd(b);
      const ids = voices(b.said.slice(from)).filter((s) => s.moment === c.exchange).map((s) => s.lineId);
      for (const id of [c.first, ...c.rest]) expect(ids, `${c.older}: ${id}`).toContain(id);
      expect(b.talk.takeNotes().filter((n) => n.moment === c.exchange)).toEqual([]);
    }
  });

  test("it goes before every waiting moment of level 2, whether that moment goes ahead or not, and two that cut in keep their order", () => {
    const b = createBench();
    tell(b, "buy.dice");
    const first = into(b, "G2.06");
    tell(b, "buy.again"); // waits; does not go ahead
    oneTick(b, 2);
    tell(b, "use.hairspray.spray.donnie"); // G4.m02: goes ahead; its line lands "a beat"
    oneTick(b, 2);
    tell(b, "use.clippers.mustache.donnie"); // G5.m03: lands "cuts in"
    oneTick(b, 2);
    tell(b, "hands.slap.donnie"); // H1.m03: lands "cuts in"
    toTheEnd(b);
    const after = voices(b.said).filter((s) => s.tick >= first.tick);
    expect(after.slice(0, 5).map((s) => s.moment)).toEqual(["G2.m05", "G5.m03", "H1.m03", "G4.m02", "G1.m03"]);
    expect(after[1].tick).toBe(asItEnds(first));
    noLevel12Stopped(b);
    expect(brokenRules(b.said, b.happenings)).toEqual([]);
  });

  test("a level 1 line that is due, and the rest of a level 1 exchange, are said first; the line that cuts in starts as the last of them ends", () => {
    // E1.m02, level 1, six lines: the house rules, set off by the first hand of the first night.
    const rules = MOMENT.get("E1.m02");
    expect(rules?.level).toBe(1);
    expect(rules?.play).toBe("sequence");
    const ruleIds = (rules?.entries ?? []).map((e) => e.id);
    expect(ruleIds.length).toBe(6);
    const b = createBench({ memory: firstNightMemory() });
    tell(b, "buy.dice");
    const first = into(b, "G2.06");
    tell(b, "use.clippers.mustache.donnie"); // G5.m03, level 2, lands "cuts in": set off first
    oneTick(b, 2);
    b.dealHand(1); // and then the level 1 exchange
    b.run(90);
    b.settle();
    const all = voices(b.said).filter((s) => s.tick >= first.tick);
    const cutIn = all.find((s) => s.moment === "G5.m03") as Said;
    expect(cutIn, "the answer that cuts in").toBeTruthy();
    const said = all.filter((s) => s.moment === "E1.m02");
    expect(said.map((s) => s.lineId)).toEqual(ruleIds);
    expect(said[0].setOffTick).toBeGreaterThan(cutIn.setOffTick);
    // G2.06 is finished; then only level 1, the whole exchange; then the line that cut in, as the last of them ends.
    const between = all.filter((s) => s.tick > first.tick && s.tick < cutIn.tick);
    expect(between.map((s) => s.level)).toEqual(between.map(() => 1));
    for (const s of said) expect(s.tick, `${s.lineId} before the line that cut in`).toBeLessThan(cutIn.tick);
    const lastOfThem = between[between.length - 1];
    expect(cutIn.tick).toBe(asItEnds(lastOfThem));
    noLevel12Stopped(b);
    expect(brokenRules(b.said, b.happenings)).toEqual([]);
  });

  test("a story that is being told pauses for it between two entries, is not broken in a line, and goes on afterwards", () => {
    const b = createBench({ seed: 1 });
    const tellerOf = (s: Said) => (s.what === "line" ? MOMENT.get(s.moment)?.teller : undefined);
    const storyLine = () => b.said.find((s) => tellerOf(s));
    for (let hand = 1; hand <= 24 && !storyLine(); hand++) {
      b.dealHand(hand);
      tell(b, "turn.start", { who: "You", toCall: 0 });
      for (let i = 0; i < 20 && !storyLine(); i++) b.run(0.5);
      if (!storyLine()) b.endHand({ winners: ["Vince"] });
    }
    const one = storyLine() as Said;
    expect(one, "a story started").toBeTruthy();
    const story = one.moment;
    expect(MOMENT.get(story)?.level).toBeGreaterThanOrEqual(3);
    oneTick(b, 4);
    expect(b.tick()).toBeLessThan(one.endTick);
    const saidBefore = voices(b.said).filter((s) => s.moment === story).length;
    const eventTick = b.tick();
    tell(b, "drink.bottle"); // C1.m03, level 2, lands "cuts in"
    b.run(120);
    b.settle();
    const cutIn = voices(b.said).find((s) => s.lineId === "C1.07") as Said;
    expect(cutIn, "C1.07").toBeTruthy();
    expect(cutIn.setOffTick).toBe(eventTick);
    // The entry being said is finished (no stop of it), and the line that cut in starts then.
    expect(b.said.filter((s) => s.what === "stop" && s.moment === story)).toEqual([]);
    expect(cutIn.tick).toBe(asItEnds(one));
    // The story is not dropped: more of it is said after the line that cut in.
    const afterIt = voices(b.said).filter((s) => s.moment === story && s.tick > cutIn.tick);
    expect(afterIt.length, "entries of the story said after the break").toBeGreaterThan(0);
    expect(voices(b.said).filter((s) => s.moment === story).length).toBeGreaterThan(saidBefore);
    expect(b.talk.takeNotes().filter((n) => n.moment === story && /dropped/.test(n.note))).toEqual([]);
    expect(brokenRules(b.said, b.happenings)).toEqual([]);
  });
});

describe("a man's own answer and the exchange of the same use (ruling B394, point 2 (c))", () => {
  test("Donnie's own answer cuts in: G4.05, G4.10, G4.11, and then the rest of the exchange, G4.06, G4.07, said and not dropped", () => {
    expect(MOMENT.get("G4.m07")?.entries.map((e) => [e.id, e.lands])[0]).toEqual(["G4.10", "cuts in"]);
    const b = createBench();
    tell(b, "use.hairspray.fire");
    const first = into(b, "G4.05");
    tell(b, "use.hairspray.fire.donnie");
    toTheEnd(b);
    const all = voices(b.said).filter((s) => s.tick >= first.tick);
    expect(all.map((s) => s.lineId).slice(0, 5)).toEqual(["G4.05", "G4.10", "G4.11", "G4.06", "G4.07"]);
    expect(all[1].tick).toBe(asItEnds(first));
    expect(b.talk.takeNotes().filter((n) => n.moment === "G4.m04")).toEqual([]);
    noLevel12Stopped(b);
    expect(brokenRules(b.said, b.happenings)).toEqual([]);
  });

  test("Sal's and Vince's own answers land \"long pause\": they wait for the whole exchange, whichever was set off first", () => {
    for (const [event, moment] of [["use.hairspray.fire.sal", "G4.m05"], ["use.hairspray.fire.vince", "G4.m06"]] as const) {
      expect(MOMENT.get(moment)?.entries[0].lands).toBe("long pause");
      for (const ownFirst of [false, true]) {
        const b = createBench();
        tell(b, "buy.dice");
        const first = into(b, "G2.06");
        tell(b, ownFirst ? event : "use.hairspray.fire");
        oneTick(b, 2);
        tell(b, ownFirst ? "use.hairspray.fire" : event);
        toTheEnd(b);
        const order = voices(b.said).filter((s) => s.tick > first.tick && (s.moment === "G4.m04" || s.moment === moment)).map((s) => s.moment);
        expect(order, `${event}, own answer set off ${ownFirst ? "first" : "second"}`).toEqual(["G4.m04", "G4.m04", "G4.m04", moment]);
      }
    }
  });

  test("a line that cuts in from another use does drop the rest of the exchange on the hairspray's fire", () => {
    const b = createBench();
    tell(b, "use.hairspray.fire");
    const first = into(b, "G4.05");
    tell(b, "use.clippers.mustache.donnie");
    toTheEnd(b);
    const all = voices(b.said).filter((s) => s.tick >= first.tick).map((s) => s.lineId);
    expect(all.slice(0, 2)).toEqual(["G4.05", "G5.05"]);
    expect(all).not.toContain("G4.06");
    expect(all).not.toContain("G4.07");
  });
});

describe("the words on a buy that have not started (ruling B394, point 2 (1))", () => {
  test("the thing is used before the words on buying it have started: they are dropped unsaid for the night", () => {
    const b = createBench();
    tell(b, "buy.dice");
    const first = into(b, "G2.06");
    tell(b, "buy.hairspray"); // G4.m01: G4.01, G4.02; waits behind G2.06
    oneTick(b, 2);
    const useTick = b.tick();
    tell(b, "use.hairspray.spray.donnie"); // G4.m02
    toTheEnd(b);
    const all = voices(b.said).filter((s) => s.tick >= first.tick);
    expect(all[1].moment).toBe("G4.m02");
    expect(all[1].setOffTick).toBe(useTick);
    expect(all[1].tick).toBeGreaterThanOrEqual(first.endTick);
    expect(b.ids()).not.toContain("G4.01");
    expect(b.ids()).not.toContain("G4.02");
    expect(b.talk.takeNotes().filter((n) => n.moment === "G4.m01").map((n) => n.note).join(" | ")).toContain("the thing was used before the words on buying it were said");
    // For the night: bought again after the lockout, still not said.
    b.run(T.lockoutSeconds + 20);
    const before = b.said.length;
    tell(b, "buy.hairspray");
    toTheEnd(b);
    expect(voices(b.said.slice(before)).filter((s) => s.moment === "G4.m01")).toEqual([]);
    noLevel12Stopped(b);
    expect(brokenRules(b.said, b.happenings)).toEqual([]);
  });

  test("the words on the boombox, whose first line cuts in, do not go in front of the answer to the boombox being played: the answer starts as the line being said ends and they are dropped unsaid", () => {
    // Where points 2 (1) and 3 (a) of B394 meet: G3.m16 is the one exchange on a buy whose first line lands "cuts in".
    expect(MOMENT.get("G3.m16")?.entries[0].lands).toBe("cuts in");
    const b = createBench();
    tell(b, "buy.dice");
    const first = into(b, "G2.06");
    tell(b, "buy.boombox"); // G3.m16: G3.17, G3.18; waits behind G2.06
    oneTick(b, 2);
    const useTick = b.tick();
    tell(b, "use.boombox.play"); // G3.m17: G3.19 lands "right away"
    toTheEnd(b);
    const all = voices(b.said).filter((s) => s.tick >= first.tick);
    expect(all[1].lineId).toBe("G3.19");
    expect(all[1].setOffTick).toBe(useTick);
    expect(all[1].tick).toBe(asItEnds(first));
    expect(b.ids()).not.toContain("G3.17");
    expect(b.ids()).not.toContain("G3.18");
    noLevel12Stopped(b);
    expect(brokenRules(b.said, b.happenings)).toEqual([]);
    // With no use, the words on the boombox do cut in: they start as the line being said ends.
    const c = createBench();
    tell(c, "buy.dice");
    const line = into(c, "G2.06");
    tell(c, "buy.boombox");
    toTheEnd(c);
    expect(lineOf(c, "G3.17")?.tick).toBe(asItEnds(line));
  });

  test("a use of another thing, or a thing done with the hands, drops no words that have not started; nor are the words on the card, on too little money or on buying again ever dropped unsaid", () => {
    // another thing
    const other = createBench();
    tell(other, "buy.dice");
    const first = into(other, "G2.06");
    tell(other, "buy.hairspray");
    oneTick(other, 2);
    tell(other, "use.clippers.mustache.donnie");
    toTheEnd(other);
    expect(voices(other.said).filter((s) => s.tick >= first.tick).map((s) => s.lineId).slice(0, 4)).toEqual(["G2.06", "G5.05", "G4.01", "G4.02"]);
    // the hands
    const hands = createBench();
    tell(hands, "buy.dice");
    into(hands, "G2.06");
    tell(hands, "buy.hairspray");
    oneTick(hands, 2);
    tell(hands, "hands.slap.donnie");
    toTheEnd(hands);
    expect(hands.ids()).toContain("G4.01");
    expect(hands.ids()).toContain("G4.02");
    // the three events `buy.*` that name no thing
    for (const e of ["buy.card", "buy.short", "buy.again"]) expect(thingOf(e), e).toBeNull();
    for (const e of SHOP_EVENTS.filter((x) => x.event.startsWith("buy.") && !["buy.card", "buy.short", "buy.again"].includes(x.event))) expect(thingOf(e.event), e.event).toBe(e.event.split(".")[1]);
    const again = createBench();
    tell(again, "buy.dice");
    into(again, "G2.06");
    tell(again, "buy.again");
    oneTick(again, 2);
    tell(again, "use.dice.roll");
    toTheEnd(again);
    expect(again.moments().has("G1.m03"), "the words on buying again are said").toBe(true);
  });
});

describe("`buy.short` and `temper.*` go ahead, in order, and drop nothing (ruling B394, points 2 (2a) and (2b))", () => {
  test("the rows: `buy.short` and the six `temper.*` go ahead and do not overtake; the other `buy.*` give way; `use.*` and `hands.*` go ahead and overtake", () => {
    for (const e of SHOP_EVENTS) {
      const how = shopsOrderOf(e.event);
      const kind = e.event.split(".")[0];
      if (e.event === "buy.short" || kind === "temper") expect([how?.ahead, how?.overtakes, how?.givesWay], e.event).toEqual([true, undefined, undefined]);
      else if (kind === "buy") expect([how?.ahead, how?.overtakes, how?.givesWay], e.event).toEqual([undefined, undefined, true]);
      else if (kind === "use" || kind === "hands") expect([how?.ahead, how?.overtakes, how?.givesWay], e.event).toEqual([true, true, undefined]);
      else expect(how, e.event).toBeNull();
    }
    expect(SHOP_EVENTS.filter((e) => e.event.startsWith("temper.")).length).toBe(6);
  });

  test("`buy.short` is answered as the line being said ends, before the waiting words on a buy, and the rest of the exchange being said is still said", () => {
    const b = createBench();
    tell(b, "buy.clippers");
    const first = into(b, "G5.01");
    tell(b, "buy.beer"); // waits
    oneTick(b, 2);
    const pressTick = b.tick();
    tell(b, "buy.short");
    toTheEnd(b);
    const all = voices(b.said).filter((s) => s.tick >= first.tick);
    expect(all.map((s) => s.moment).slice(0, 5)).toEqual(["G5.m01", "G1.m02", "G5.m01", "G2.m04", "G2.m04"]);
    expect(all[1].setOffTick).toBe(pressTick);
    expect(all[1].tick).toBe(asItEnds(first));
    expect(b.ids()).toContain("G5.02");
    expect(b.talk.takeNotes().filter((n) => /dropped/.test(n.note))).toEqual([]);
    noLevel12Stopped(b);
    expect(brokenRules(b.said, b.happenings)).toEqual([]);
  });

  test("a man who has had enough answers after the answer to the event that raised it, and before the waiting words on a buy", () => {
    for (const [event, answer, temper, enough] of [
      ["hands.slap.sal", "H1.m01", "temper.sal.2", "H2.m01"],
      ["hands.slap.vince", "H1.m02", "temper.vince.2", "H2.m03"],
      ["hands.fist.donnie", "H1.m06", "temper.donnie.3", "H2.m06"],
    ] as const) {
      const b = createBench();
      tell(b, "buy.dice");
      const first = into(b, "G2.06");
      tell(b, "buy.beer"); // waits
      oneTick(b, 2);
      tell(b, event);
      tell(b, temper);
      toTheEnd(b);
      const order = voices(b.said).filter((s) => s.tick > first.tick).map((s) => s.moment);
      const at = (m: string) => order.indexOf(m);
      expect(at(answer), `${event} is answered`).toBeGreaterThanOrEqual(0);
      expect(at(enough), `${temper} is answered`).toBeGreaterThan(at(answer));
      expect(order.lastIndexOf(answer), `${temper} after the whole answer`).toBeLessThan(at(enough));
      expect(at("G2.m04"), "the words on the beer, after both").toBeGreaterThan(order.lastIndexOf(enough));
      noLevel12Stopped(b);
      expect(brokenRules(b.said, b.happenings), temper).toEqual([]);
    }
  });
});


describe("the wait before a first line counts from the tick the thing happened on (rulings B421, point 2, and B429, point 2)", () => {
  // The shop gives its event to the game on the tick after the use, and the game says `thing_done` then
  // (src/shop/system.ts, `gives`): the talk hears of a use one tick after it. Counted from the tick it heard,
  // a first line that lands "long pause" was due one tick after the line being said ended, the table started
  // the next hand on that free tick, and the answer came 1.5 s later behind the ante call (three answers).
  // The tick of the use is carried on the game's `thing_done` (`happenedTick`) and passed on by the adapter:
  // nothing here, and nothing in the adapter, takes a tick off.
  const seat = () => ({ stack: 20, bet: 0, folded: false, allIn: false, cards: 5 });
  const gameView = () => ({ turn: null, stillIn: ["Donnie", "You", "Vince", "Sal"], seats: { Sal: seat(), Vince: seat(), Donnie: seat(), You: seat() } }) as unknown as GameView;
  const ev = (tick: number, kind: string, fields: Record<string, unknown> = {}) => ({ tick, hand: 1, kind, ...fields }) as unknown as GameEvent;
  const firstOf = (name: string, moment: string, carried: Record<string, unknown>) => {
    const night = talkForANight({ seed: 7, memory: secondNightMemory() });
    night.tell(ev(0, "night_started", { nightNumber: 2, lastNightBust: false }), gameView());
    for (let tick = 1; tick < 600; tick++) night.step(tick, gameView());
    const lines = [...(night.tell(ev(600, "thing_done", { name, man: null, ...carried }), gameView()) ?? [])];
    for (let tick = 601; tick <= 1500; tick++) lines.push(...(night.step(tick, gameView()) ?? []));
    return lines.find((l) => l.momentId === moment);
  };
  const long = () => sec(T.gapSeconds["long pause"]);
  test("a `thing_done` said on tick 600 that carries the tick of the use: a first line that lands \"long pause\" starts 2.0 s after the carried tick, whatever it is", () => {
    expect(MOMENT.get("H1.m10")?.entries[0].lands).toBe("long pause");
    expect(firstOf("hands.drink.sal", "H1.m10", { happenedTick: 599 })?.startTick).toBe(599 + long());
    expect(firstOf("hands.drink.sal", "H1.m10", { happenedTick: 570 })?.startTick).toBe(570 + long());
  });
  test("a `thing_done` that carries no tick is counted from the tick it is said on: the adapter takes nothing off", () => {
    expect(firstOf("hands.drink.sal", "H1.m10", {})?.startTick).toBe(600 + long());
  });
  test("a carried tick that is still to come is not believed: the wait counts from the tick the talk is told", () => {
    expect(firstOf("hands.drink.sal", "H1.m10", { happenedTick: 900 })?.startTick).toBe(600 + long());
  });
  test("in the engine: told with no earlier tick the wait counts from the tick told, as before; told with one, from it, and `setOffTick` names it", () => {
    const b = atTheTable();
    const told = b.tick();
    tell(b, "hands.drink.sal");
    toTheEnd(b);
    expect(lineOf(b, "H1.10")?.tick).toBe(told + long());
    expect(lineOf(b, "H1.10")?.setOffTick).toBe(told);
    const c = atTheTable();
    const heard = c.tick();
    tell(c, "hands.drink.sal", { happenedTick: heard - 1 });
    toTheEnd(c);
    expect(lineOf(c, "H1.10")?.tick).toBe(heard - 1 + long());
    expect(lineOf(c, "H1.10")?.setOffTick).toBe(heard - 1);
    expect(brokenRules(c.said, c.happenings)).toEqual([]);
  });
});

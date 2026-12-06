// The parts of the talk one at a time: caption timing, the memory between nights, the 29 conditions,
// the nudges and the keys on the tick clock, interruption, the shop rows, and the join with the game.
import { describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import type { GameEvent, TableView as GameView } from "../src/game/events";
import { talkForANight, toHappenings } from "../src/talk/adapter";
import { createBench, secondNightMemory } from "../src/talk/bench";
import { captionParts, endOfWordTick, hasCaption, silentSeconds } from "../src/talk/captions";
import { brokenRules } from "../src/talk/check";
import { CONDITION_NAMES, conditionTrue, type ConditionFacts } from "../src/talk/conditions";
import { LINE, LINES, MOMENT, SHOP_EVENTS } from "../src/talk/data";
import { blankView, firstNightMemory, readMemory, writeMemory, type Happening, type Said, type TableView } from "../src/talk/facts";
import { playPaperNight } from "../src/talk/paper-night";
import { TUNING } from "../src/talk/tuning";
// The drawn width of a caption's row is the words' (src/ui): the talk's rows are broken by it (src/talk/captions.ts).
import { CAPTION_MAX_ROW_CAPS } from "../src/ui/cards";
import { measureText } from "../src/ui/lettering/lettering";

const hz = config.clock.tickHz;
const T = config.talk;
const G = config.game;
const sec = (s: number) => Math.round(s * hz);
const voices = (said: Said[]) => said.filter((s) => s.what === "line" || s.what === "sound" || s.what === "cue");
const first = (said: Said[], moment: string) => voices(said).find((s) => s.moment === moment);

describe("caption timing without sound (kit/11-TALK.md, section 6)", () => {
  test("a spoken line with no voice file lasts its characters over talk.silentCharactersPerSecond, never less than talk.silentMinimumSeconds", () => {
    for (const row of LINES.filter((r) => r.kind === "line")) {
      expect(silentSeconds(row.id)).toBe(Math.max(T.silentMinimumSeconds, row.spoken.length / T.silentCharactersPerSecond));
      expect(hasCaption(row.id)).toBe(true);
    }
  });
  test("wordless sounds and cues have no caption", () => {
    for (const row of LINES.filter((r) => r.kind !== "line")) {
      expect(hasCaption(row.id)).toBe(false);
      expect(captionParts(row.id, 0, 100)).toEqual([]);
      expect(silentSeconds(row.id)).toBe(TUNING.wordlessSeconds);
    }
  });
  test("every line's caption is shown in parts of at most captions.maxLines rows that cover the whole line, in order, over the whole time", () => {
    for (const row of LINES.filter((r) => r.kind === "line")) {
      const end = 1000 + sec(silentSeconds(row.id));
      const parts = captionParts(row.id, 1000, end);
      expect(parts.length, row.id).toBeGreaterThan(0);
      expect(parts[0].from).toBe(0);
      expect(parts[0].startTick).toBe(1000);
      expect(parts[parts.length - 1].to).toBe(row.spoken.length);
      expect(parts[parts.length - 1].endTick).toBe(end);
      for (const [i, p] of parts.entries()) {
        expect(p.rows.length, row.id).toBeLessThanOrEqual(config.captions.maxLines);
        expect(p.endTick, row.id).toBeGreaterThanOrEqual(p.startTick);
        if (i > 0) expect(p.startTick, row.id).toBe(parts[i - 1].endTick);
        for (const [a, b] of p.rows) {
          const words = row.spoken.slice(a, b);
          // A row is no wider than captions.charactersPerLine unless one word alone is wider.
          if (words.includes(" ")) expect(words.length, `${row.id}: ${a} to ${b}`).toBeLessThanOrEqual(config.captions.charactersPerLine);
          expect(words.startsWith(" ") || words.endsWith(" "), row.id).toBe(false);
        }
      }
      // Nothing but the spaces at the row breaks is left out.
      expect(parts.flatMap((p) => p.rows.map(([a, b]) => row.spoken.slice(a, b))).join(" ")).toBe(row.spoken);
    }
  });
  test("no row of any spoken line is drawn wider than the caption's row, CAPTION_MAX_ROW_CAPS capital heights, unless one word alone is wider; no part has more rows than captions.maxLines (the lead's ruling B462)", () => {
    // The width is the drawn one: the words' own measure of the row in the one lettering, in capital heights.
    let widest = { caps: 0, id: "" };
    let rows = 0;
    for (const row of LINES.filter((r) => r.kind === "line")) {
      for (const p of captionParts(row.id, 0, sec(silentSeconds(row.id)))) {
        expect(p.rows.length, row.id).toBeLessThanOrEqual(config.captions.maxLines);
        for (const [a, b] of p.rows) {
          const words = row.spoken.slice(a, b);
          const caps = measureText(words, 100) / 100;
          rows++;
          if (caps > widest.caps) widest = { caps, id: row.id };
          if (words.includes(" ")) expect(caps, `${row.id}: "${words}"`).toBeLessThanOrEqual(CAPTION_MAX_ROW_CAPS);
        }
      }
    }
    // The measure is a real one: some row of the script comes near the limit.
    expect(rows).toBeGreaterThan(LINES.filter((r) => r.kind === "line").length - 1);
    expect(widest.caps, widest.id).toBeGreaterThan(CAPTION_MAX_ROW_CAPS / 2);
    console.log(`MEASURED ${rows} rows of ${LINES.filter((r) => r.kind === "line").length} spoken lines; the widest is ${widest.caps.toFixed(2)} capital heights (${widest.id}), the limit ${CAPTION_MAX_ROW_CAPS}`);
  });
  test("a line that is cut off stops at the end of the word being said, and never after its own end", () => {
    const row = LINES.find((r) => r.kind === "line" && r.spoken.split(" ").length > 6) as (typeof LINES)[number];
    const end = sec(silentSeconds(row.id));
    for (let now = 0; now <= end; now += 7) {
      const stop = endOfWordTick(row.id, 0, end, now);
      expect(stop).toBeGreaterThanOrEqual(now);
      expect(stop).toBeLessThanOrEqual(end);
      const at = Math.round((stop / end) * row.spoken.length);
      // The stop falls on a space or on the end of the line (within one character of rounding).
      const near = [at - 1, at, at + 1].some((i) => i >= row.spoken.length || row.spoken[i] === " ");
      expect(near, `${row.id} at ${now}`).toBe(true);
    }
  });
});

describe("the memory between nights", () => {
  test("what is written is read back the same", () => {
    const m = { nightsPlayed: 3, lastNightBust: true, heard: ["D1.m02", "D2.m01"] };
    expect(readMemory(writeMemory(m))).toEqual(m);
  });
  test("missing or broken storage is a first night and never stops a visitor", () => {
    for (const saved of [null, undefined, "", "{", "[]", "null", '{"version":2,"nightsPlayed":1,"lastNightBust":false,"heard":[]}', '{"version":1,"nightsPlayed":-1,"lastNightBust":false,"heard":[]}', '{"version":1,"nightsPlayed":1,"lastNightBust":"no","heard":[]}', '{"version":1,"nightsPlayed":1,"lastNightBust":false,"heard":[1]}'])
      expect(readMemory(saved)).toEqual(firstNightMemory());
  });
  test("a night adds one to the nights played, keeps how it ended, and remembers the exchanges and stories it heard", () => {
    const bust = playPaperNight({ seed: 4, hands: 14, ending: "bust" });
    expect(bust.memory.nightsPlayed).toBe(1);
    expect(bust.memory.lastNightBust).toBe(!voices(bust.said).some((v) => v.moment === "B12.m03"));
    expect(playPaperNight({ seed: 4, hands: 2, ending: "keeps_keys" }).memory.lastNightBust).toBe(true);
    const heard = new Set(voices(bust.said).filter((s) => ["D1", "D2"].includes(MOMENT.get(s.moment)?.block ?? "")).map((s) => s.moment));
    expect(heard.size).toBeGreaterThan(0);
    for (const id of heard) expect(bust.memory.heard).toContain(id);
    const left = playPaperNight({ seed: 4, hands: 3, ending: "leaves", memory: bust.memory });
    expect(left.memory.nightsPlayed).toBe(2);
    expect(left.memory.lastNightBust).toBe(false);
    for (const id of bust.memory.heard) expect(left.memory.heard).toContain(id);
  });
  test("the first night teaches the house rules, and a later night does not", () => {
    const one = playPaperNight({ seed: 9, hands: 2 });
    const two = playPaperNight({ seed: 9, hands: 2, memory: secondNightMemory() });
    expect(voices(one.said).some((s) => s.lineId === "E1.23")).toBe(true);
    expect(voices(two.said).some((s) => MOMENT.get(s.moment)?.block === "E1" || MOMENT.get(s.moment)?.block === "E2")).toBe(false);
  });
});

describe("the 29 conditions", () => {
  const h = (fields: Partial<Happening> = {}): Happening => ({ tick: 0, kind: "move", ...fields });
  const view = (v: Partial<TableView>): TableView => ({ ...blankView, ...v });
  const base: ConditionFacts = { h: h(), view: blankView, phase: "early", round: "none", drawState: null, vinceHasWon: false, answersTonight: 0, teller: null, storyTold: () => false, sirenPassing: false, callers: [] };
  const cases: Record<string, [Partial<ConditionFacts>, Partial<ConditionFacts>]> = {
    "swap=0": [{ h: h({ count: 0 }) }, { h: h({ count: 1 }) }],
    "swap=1": [{ h: h({ count: 1 }) }, { h: h({ count: 2 }) }],
    "swap=2": [{ h: h({ count: 2 }) }, { h: h({ count: 3 }) }],
    "swap=3": [{ h: h({ count: 3 }) }, { h: h({ count: 0 }) }],
    "draw=opens": [{ drawState: "opens" }, { drawState: "your_turn" }],
    "draw=your_turn": [{ drawState: "your_turn" }, { drawState: "opens" }],
    "round=before_draw": [{ round: "before_draw" }, { round: "after_draw" }],
    "round=after_draw": [{ round: "after_draw" }, { round: "before_draw" }],
    "last_bet_by=Donnie": [{ h: h({ raised: "Donnie" }) }, { h: h({ raised: "Sal" }) }],
    vince_has_won_tonight: [{ vinceHasWon: true }, {}],
    "tie=high_card": [{ h: h({ tie: "high_card" }) }, { h: h({ tie: "exact" }) }],
    "tie=exact": [{ h: h({ tie: "exact" }) }, { h: h({ tie: null }) }],
    "you_hold=less_than_pair": [{ view: view({ handKind: () => "nothing" }) }, { view: view({ handKind: () => "pair" }) }],
    "you_hold=one_pair": [{ view: view({ handKind: () => "pair" }) }, { view: view({ handKind: () => "two_pair" }) }],
    "vince_saw=strong": [{ h: h({ saw: "strong" }) }, { h: h({ saw: "weak" }) }],
    "vince_saw=weak": [{ h: h({ saw: "weak" }) }, {}],
    "caller=Sal": [{ callers: ["Sal", "You"] }, { callers: ["Vince"] }],
    "donnie=bluffing": [{ view: view({ bluffing: (s) => s === "Donnie" }) }, { view: view({ bluffing: (s) => s === "Sal" }) }],
    "donnie=strong": [{ view: view({ strength: (s) => (s === "Donnie" ? "strong" : "weak") }) }, { view: view({ strength: () => "pair" }) }],
    "phase=early": [{ phase: "early" }, { phase: "late" }],
    "phase=middle": [{ phase: "middle" }, { phase: "early" }],
    "phase=late": [{ phase: "late" }, { phase: "middle" }],
    not_first_answer_tonight: [{ answersTonight: 1 }, { answersTonight: 0 }],
    "teller=Donnie": [{ teller: "Donnie" }, { teller: "Sal" }],
    "before_story=D2.m04": [{ storyTold: () => false }, { storyTold: (id) => id === "D2.m04" }],
    siren_passing: [{ sirenPassing: true }, {}],
    donnie_not_bluffing: [{ view: view({ bluffing: () => false }) }, { view: view({ bluffing: (s) => s === "Donnie" }) }],
    "sal=bald": [{ view: view({ salBald: () => true }) }, { view: view({ salBald: () => false }) }],
    "donnie_mustache=whole": [{ view: view({ donnieMustacheWhole: () => true }) }, { view: view({ donnieMustacheWhole: () => false }) }],
  };
  test("each has a case in which it is true and one in which it is not", () => {
    expect(Object.keys(cases).sort()).toEqual([...CONDITION_NAMES].sort());
    for (const [name, [yes, no]] of Object.entries(cases)) {
      expect(conditionTrue(name, { ...base, ...yes }), `${name} true`).toBe(true);
      expect(conditionTrue(name, { ...base, ...no }), `${name} false`).toBe(false);
    }
  });
  test("a condition the engine does not know stops the build and is never guessed", () => {
    expect(() => conditionTrue("moon=full", base)).toThrow();
  });
  test("the phase of the night follows game.phases: a late-only moment is not set off early", () => {
    for (const hand of [1, G.phases.lateFromHand]) {
      const b = createBench({ seed: 2 });
      b.dealHand(hand);
      b.endHand({ winners: ["Vince"], by: "fold" });
      b.dealHand(hand + 1);
      b.run(12);
      // E8.m04 (needs phase=late) goes before any exchange at the shuffle after a hand Vince won without a call.
      expect(b.moments().has("E8.m04"), `hand ${hand}`).toBe(hand >= G.phases.lateFromHand);
    }
  });
});

describe("the nudges and the keys, on the tick clock", () => {
  test("the ante: Sal's call, then his two nudges game.anteNudgeSeconds after the call if the player has not paid", () => {
    const b = createBench();
    b.tell("hand.start", { hand: 1 });
    b.run(40);
    const call = first(b.said, "A1.m01") as Said;
    expect(call.speaker).toBe("Sal");
    expect((first(b.said, "A1.m02") as Said).tick).toBe(call.endTick + sec(G.anteNudgeSeconds[0]));
    expect((first(b.said, "A1.m03") as Said).tick).toBe(call.endTick + sec(G.anteNudgeSeconds[1]));
    expect(voices(b.said).filter((s) => s.moment.startsWith("A1.")).length).toBe(3);
  });
  test("the first hand of the first night: the house rules end in the ante call, the help line follows, and the two nudges count from its end, once each", () => {
    const b = createBench({ memory: firstNightMemory() });
    b.settle();
    b.run(40);
    b.tell("hand.start", { hand: 1 });
    b.run(90);
    const v = voices(b.said);
    const call = v.find((s) => s.lineId === "E1.23") as Said;
    const help = v.find((s) => s.lineId === "E2.01") as Said;
    expect(help.tick).toBeGreaterThanOrEqual(call.endTick);
    expect(v.filter((s) => s.moment === "A1.m01")).toEqual([]);
    expect(v.filter((s) => s.moment === "A1.m02").map((s) => s.tick)).toEqual([help.endTick + sec(G.anteNudgeSeconds[0])]);
    expect(v.filter((s) => s.moment === "A1.m03").map((s) => s.tick)).toEqual([help.endTick + sec(G.anteNudgeSeconds[1])]);
  });
  test("the ante paid in time: no nudge", () => {
    const b = createBench();
    b.tell("hand.start", { hand: 1 });
    b.run(3);
    b.tell("ante.paid");
    b.run(40);
    expect(b.moments().has("A1.m02")).toBe(false);
    expect(b.moments().has("A1.m03")).toBe(false);
  });
  test("the player's turn: three nudges at game.turnNudgeSeconds, never early, and none once he has moved", () => {
    const b = createBench({ seed: 5 });
    b.dealHand(1);
    const turn = b.tick();
    b.tell("turn.start", { who: "You", toCall: 0 });
    b.run(G.turnNudgeSeconds[2] + 8);
    const at = ["B6.m01", "B6.m02", "B6.m03"].map((m) => first(b.said, m)?.tick ?? -1);
    at.forEach((tick, i) => {
      expect(tick).toBeGreaterThanOrEqual(turn + sec(G.turnNudgeSeconds[i]));
      expect(tick).toBeLessThan(turn + sec(G.turnNudgeSeconds[i] + 6));
    });
    const c = createBench({ seed: 5 });
    c.dealHand(1);
    c.tell("turn.start", { who: "You", toCall: 0 });
    c.run(5);
    c.tell("move", { who: "You", move: "check" });
    c.run(60);
    expect([...c.moments()].filter((m) => m.startsWith("B6."))).toEqual([]);
  });
  test("the keys: Sal's offer, and after game.keysHoldSeconds with no keys in, his good night; with the keys in, none", () => {
    const b = createBench();
    b.tell("player.broke");
    const offered = b.tick();
    b.tell("keys.offer");
    b.run(G.keysHoldSeconds + 10);
    expect(b.moments().has("B12.m01")).toBe(true);
    expect((first(b.said, "B12.m05") as Said).tick).toBeGreaterThanOrEqual(offered + sec(G.keysHoldSeconds));
    const c = createBench();
    c.tell("player.broke");
    c.tell("keys.offer");
    c.run(6);
    c.tell("keys.in");
    c.run(G.keysHoldSeconds + 10);
    expect(c.moments().has("B12.m02")).toBe(true);
    expect(c.moments().has("B12.m05")).toBe(false);
  });
  test("the hand for the keys has no ante call, and what was chosen before the night ended is still said after it", () => {
    const b = createBench();
    b.tell("player.broke");
    b.tell("keys.offer");
    b.run(6);
    b.tell("keys.in");
    b.settle();
    b.dealHand(1, { keysHand: true });
    b.endHand({ winners: ["Sal"], by: "showdown" });
    b.tell("keys.lost");
    b.tell("night.end");
    b.run(30);
    expect([...b.moments()].filter((m) => m.startsWith("A1."))).toEqual([]);
    const lost = voices(b.said).filter((s) => s.moment === "B12.m04");
    expect(lost.length).toBe(MOMENT.get("B12.m04")?.entries.length);
    const after = b.said.length;
    b.tell("sip");
    b.run(30);
    expect(b.said.length).toBe(after);
    expect(brokenRules(b.said, b.happenings)).toEqual([]);
  });
});

describe("interruption (kit/11-TALK.md, section 4)", () => {
  // A man is one and a half seconds or more into a line of level 3 or 4, with some of it still to say.
  const midLine = () => {
    for (let seed = 1; seed <= 40; seed++) {
      const b = createBench({ seed });
      b.dealHand(1);
      b.tell("turn.start", { who: "You", toCall: 0 });
      for (let i = 0; i < 400; i++) {
        b.run(0.05);
        const v = b.talk.saying().find((x) => x.level >= 3);
        if (v && b.tick() - v.startTick >= sec(T.betweenCausesSeconds) + 6 && v.endTick - b.tick() >= sec(0.5) && LINE.get(v.lineId)?.kind === "line" && MOMENT.get(b.said[b.said.length - 1].moment)?.block === "D1") return b;
      }
    }
    throw new Error("no seed of forty gave an exchange on the player's first turn");
  };
  test("a line of level 3 or 4 is stopped at the end of the word for the game's own call, which starts as the line stops; the exchange is dropped for the night", () => {
    const b = midLine();
    const low = b.talk.saying().find((v) => v.level >= 3) as { lineId: string; speaker: Said["speaker"]; startTick: number; endTick: number };
    const cutMoment = b.said[b.said.length - 1].moment;
    const now = b.tick();
    b.tell("move", { who: "You", move: "check" });
    b.run(10);
    const stop = b.said.find((s) => s.what === "stop") as Said;
    const call = voices(b.said).find((s) => s.tick >= now && s.level === 1) as Said;
    expect(call.moment.startsWith("B1.")).toBe(true);
    // The call comes due after its own written wait, and the line is stopped at the end of the word being said then.
    const due = now + sec(T.gapSeconds[call.lands as keyof typeof T.gapSeconds] ?? 0);
    expect(stop.lineId).toBe(low.lineId);
    expect(stop.tick).toBe(endOfWordTick(low.lineId, low.startTick, low.endTick, due));
    expect(stop.tick).toBeLessThan(low.endTick);
    expect(call.tick).toBe(stop.tick);
    // The exchange that was cut is not finished and not started again that night.
    expect(voices(b.said).filter((s) => s.moment === cutMoment && s.tick > stop.tick)).toEqual([]);
    for (let hand = 2; hand <= 6; hand++) {
      b.endHand({ winners: ["Sal"], by: "fold" });
      b.dealHand(hand);
      b.tell("turn.start", { who: "You", toCall: 0 });
      b.run(30);
      b.tell("move", { who: "You", move: "check" });
    }
    expect(voices(b.said).filter((s) => s.moment === cutMoment && s.tick > stop.tick)).toEqual([]);
    expect(brokenRules(b.said, b.happenings)).toEqual([]);
  });
  test("a man does not move while he is saying a line, and the table is not calm while a line is said", () => {
    const b = midLine();
    const speaker = b.talk.saying()[0].speaker;
    expect(b.talk.calm()).toBe(false);
    expect(b.talk.mayMove(speaker, true)).toBe(false);
    b.run(30);
    expect(b.talk.mayMove(speaker, true)).toBe(true);
  });
  test("the game waits for a call of level 1 before the next step, and is let through when it has been said", () => {
    const b = createBench();
    b.tell("hand.start", { hand: 1 });
    expect(b.talk.mayMove("Sal", false)).toBe(false);
    b.tell("ante.paid");
    b.settle();
    b.run(0.1);
    expect(b.talk.mayMove("Sal", false)).toBe(true);
  });
  test("nothing is said for fillerAfterSeconds: a filler line comes, and never sooner", () => {
    const b = createBench({ seed: 3 });
    b.dealHand(1);
    b.endHand({ winners: ["Donnie"], by: "fold" });
    const lastEnd = Math.max(...voices(b.said).map((s) => s.endTick));
    b.run(T.fillerAfterSeconds * 4);
    const filler = first(b.said, "D5.m01");
    const next = voices(b.said).find((s) => s.tick > lastEnd && s.level >= 4) ?? filler;
    expect(next).toBeTruthy();
    if (filler) expect(filler.tick).toBeGreaterThanOrEqual(lastEnd + sec(T.fillerAfterSeconds));
  });
});

describe("the shop rows (kit/addenda/001-shop-lines.md)", () => {
  test("every event takes the name in script/shop_events.json and can be told at any time", () => {
    for (const e of SHOP_EVENTS) expect(e.event).toMatch(/^(buy|use|hands|temper)\./);
  });
  test("a once line is said once a night; told again, the man does the act of the row without the word", () => {
    let acts = 0;
    for (const e of SHOP_EVENTS.filter((x) => x.moment)) {
      const b = createBench();
      for (let i = 0; i < 3; i++) {
        b.tell(e.event as Happening["kind"]);
        b.run(T.lockoutSeconds + 20);
      }
      const ids = voices(b.said).filter((s) => s.moment === e.moment && s.what === "line").map((s) => s.lineId as string);
      const m = MOMENT.get(e.moment as string);
      for (const id of new Set(ids)) if (m?.entries.find((x) => x.id === id)?.repeat === "once") expect(ids.filter((x) => x === id).length, `${e.event}: ${id}`).toBe(1);
      for (const a of b.said.filter((s) => s.what === "act" && s.moment === e.moment)) {
        acts++;
        expect(a.act.length, `${e.event}: ${a.lineId}`).toBeGreaterThan(0);
        // The act without the word comes only after the line itself has been said that night.
        // The one exception is the addendum's own: a dart at Sal gets his catch and no line on a night when G3.01 has not been said.
        if (a.lineId && a.lineId !== "G3.04" && LINE.get(a.lineId)?.kind === "line") expect(voices(b.said).some((s) => s.lineId === a.lineId && s.tick <= a.tick), `${e.event}: ${a.lineId}`).toBe(true);
      }
      expect(brokenRules(b.said, b.happenings), e.event).toEqual([]);
    }
    expect(acts).toBeGreaterThan(20);
  });
  test("line G3.04 is never said before line G3.01", () => {
    const m = [...SHOP_EVENTS].filter((e) => e.moment && MOMENT.get(e.moment)?.entries.some((x) => x.id === "G3.04"));
    expect(m.length).toBeGreaterThan(0);
    for (const e of m) {
      const b = createBench();
      for (let i = 0; i < 4; i++) {
        b.tell(e.event as Happening["kind"]);
        b.run(T.lockoutSeconds + 20);
      }
      const ids = b.ids();
      if (ids.includes("G3.04")) expect(ids.indexOf("G3.01")).toBeGreaterThanOrEqual(0);
      if (ids.includes("G3.04")) expect(ids.indexOf("G3.01")).toBeLessThan(ids.indexOf("G3.04"));
    }
  });
});

describe("the join with the game (src/game/events.ts)", () => {
  const seat = (inHand = true) => ({ inHand, strength: null, bluffing: false, handKind: null });
  const gameView = (turn: string | null = null) => ({ turn, stillIn: ["Donnie", "You", "Vince", "Sal"], seats: { Sal: seat(), Vince: seat(), Donnie: seat(), You: seat() } }) as unknown as GameView;
  const ev = (tick: number, kind: string, fields: Record<string, unknown> = {}) => ({ tick, hand: 1, kind, ...fields }) as unknown as GameEvent;
  test("the night's hook answers with the line id, the speaker, the words of lines.json, the tick, the moment and the reason", () => {
    const night = talkForANight({ seed: 7, memory: secondNightMemory() });
    const lines = [...(night.tell(ev(0, "night_started", { nightNumber: 2, lastNightBust: false }), gameView()) ?? [])];
    for (let tick = 1; tick <= 400; tick++) {
      if (tick === 300) lines.push(...(night.tell(ev(tick, "ante_called", { stacks: 1, dollars: 10 }), gameView()) ?? []));
      lines.push(...(night.step(tick, gameView()) ?? []));
    }
    expect(lines.length).toBeGreaterThan(0);
    const call = lines.find((l) => l.momentId === "A1.m01");
    expect(call?.speaker).toBe("Sal");
    for (const l of lines) {
      const row = LINE.get(l.lineId);
      expect(row, l.lineId).toBeTruthy();
      expect(l.words).toBe(row?.kind === "line" ? row.text : `(${row?.text})`);
      expect(l.speaker).toBe(row?.speaker);
      expect(l.why.length).toBeGreaterThan(10);
      expect(MOMENT.has(l.momentId as string)).toBe(true);
      expect(Number.isInteger(l.startTick)).toBe(true);
    }
    expect(night.mayMove("Sal", 401, gameView())).toBe(false);
    expect(night.unknownNames).toEqual([]);
    expect(night.takeSaid().length).toBeGreaterThanOrEqual(lines.length);
  });
  test("thing_done carries the shop event names and the talk's own names exactly; a name the talk does not know is kept and says nothing", () => {
    const night = talkForANight({ seed: 7, memory: secondNightMemory() });
    night.tell(ev(0, "night_started", { nightNumber: 2, lastNightBust: false }), gameView());
    const lines = [...(night.tell(ev(600, "thing_done", { name: "use.bottle_rocket.launch", man: null }), gameView()) ?? [])];
    for (let tick = 601; tick <= 1500; tick++) lines.push(...(night.step(tick, gameView()) ?? []));
    expect(lines.some((l) => l.momentId === "G4.m11")).toBe(true);
    expect(night.tell(ev(1600, "thing_done", { name: "juggle.peanuts", man: null }), gameView()) ?? []).toEqual([]);
    expect(night.unknownNames).toEqual(["juggle.peanuts"]);
    for (const e of SHOP_EVENTS) expect(toHappenings(ev(0, "thing_done", { name: e.event, man: null }), null, { stackValue: 10 })[0].kind).toBe(e.event);
  });
  test("the adapter decides nothing: the same events give the same lines, and the money is turned from stacks to dollars with game.stackValue", () => {
    const run = () => {
      const night = talkForANight({ seed: 11, memory: secondNightMemory() });
      const out = [...(night.tell(ev(0, "night_started", { nightNumber: 2, lastNightBust: false }), gameView()) ?? [])];
      out.push(...(night.tell(ev(200, "ante_called"), gameView()) ?? []));
      out.push(...(night.tell(ev(260, "ante_paid", { seat: "You" }), gameView()) ?? []));
      out.push(...(night.tell(ev(300, "shuffle_started"), gameView()) ?? []));
      for (let tick = 301; tick <= 900; tick++) out.push(...(night.step(tick, gameView()) ?? []));
      return JSON.stringify(out);
    };
    expect(run()).toBe(run());
    const [end] = toHappenings(ev(0, "pot_ended", { winners: ["Sal"], potDollars: 120, endedBy: "showdown", putInStacks: { Sal: 3, Vince: 3, Donnie: 3, You: 3 }, lostAtTheEnd: ["You"], tie: null, lastBetOrRaiseBy: "Sal", lastBetOrRaiseCalled: true, winnerWasBluffing: false }), null, { stackValue: G.stackValue });
    expect(end.kind).toBe("pot.end");
    expect(end.putIn).toEqual({ Sal: 30, Vince: 30, Donnie: 30, You: 30 });
    expect(end.pot).toBe(120);
  });
});

// The night as a program (kit/08-BUILD-ORDER.md, Phase 1): the same seed gives the same night, byte
// for byte; different seeds give different nights; every happening carries its tick, in order; and
// the talk joins through a plain hook without the night knowing anything about it.
// No test here waits on wall time: the night steps its own tick clock.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { GameEvent, HookLine, NightHookObject, SeatName } from "../src/game/events";
import { kindOf, nameOf } from "../src/game/cards";
import { Game } from "../src/game/game";
import { madeUpPlayer, paceSeconds } from "../src/game/gaps";
import { runNight } from "../src/game/night";
import { gameNumbers, ticksOf } from "../src/game/numbers";
import { refereeNight } from "../src/game/referee";
import { nightInWords } from "../src/game/transcript";

const n = gameNumbers();
const words = (seed: number) => {
  const night = runNight({ seed });
  return { night, text: nightInWords(night.events, n, { title: "A night", refereeProblems: night.refereeProblems }) };
};

/** A night's list as it was before the reader's additions: the reader's lines and the reader's reasons taken out. */
const withoutTheReaders = (events: readonly GameEvent[]): GameEvent[] =>
  events
    .filter((e) => e.kind !== "reader_cards")
    .map((e) => {
      const copy = { ...e } as GameEvent & { readerWhy?: unknown };
      delete copy.readerWhy;
      return copy;
    });

describe("the night as a program", () => {
  it("rule: the same seed gives the same night, byte for byte", () => {
    for (const seed of [config.seed, 2, 3]) {
      const first = words(seed);
      const second = words(seed);
      expect(JSON.stringify(second.night.events)).toBe(JSON.stringify(first.night.events));
      expect(second.text).toBe(first.text);
    }
  });

  it("rule: different seeds give different nights", () => {
    const texts = [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => JSON.stringify(runNight({ seed }).events.filter((e) => e.kind !== "night_started")));
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("the seed left out is the config's seed", () => {
    expect(runNight().seed).toBe(config.seed);
    expect(JSON.stringify(runNight().events)).toBe(JSON.stringify(runNight({ seed: config.seed }).events));
  });

  it("gives out everything that happened, in order, each with its tick, from sitting down to the night's end", () => {
    for (const seed of [config.seed, 2, 3, 11]) {
      const { events, ticks } = runNight({ seed });
      expect(events[0].kind).toBe("night_started");
      expect(events[0].tick).toBe(0);
      expect(events[events.length - 1].kind).toBe("night_ended");
      expect(events[events.length - 1].tick).toBe(ticks);
      expect(events.filter((e) => e.kind === "night_ended").length).toBe(1);
      for (let i = 1; i < events.length; i++) {
        expect(Number.isInteger(events[i].tick)).toBe(true);
        expect(events[i].tick).toBeGreaterThanOrEqual(events[i - 1].tick);
      }
    }
  });

  it("the referee finds nothing against the rules in 60 whole nights, and the nights end all three ways", () => {
    const ends = new Set<string>();
    let hands = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const night = runNight({ seed });
      expect(night.refereeProblems, `seed ${seed}`).toEqual([]);
      // The referee is run again over the finished list alone.
      expect(refereeNight(night.events, n).problems, `seed ${seed}`).toEqual([]);
      ends.add(night.endReason);
      hands += night.handsPlayed;
    }
    expect([...ends].sort()).toEqual(["kept_keys", "left", "lost_keys_hand"]);
    expect(hands).toBeGreaterThan(600);
  });

  it("the night in words never prints a hole: no undefined, null, NaN or unnamed thing, in 40 nights", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const { text } = words(seed);
      const holes = text.split("\n").filter((line) => /undefined|\bnull\b|NaN|\[object/.test(line));
      expect(holes, `seed ${seed}`).toEqual([]);
    }
  });

  it("the three kept nights in out/night/ are whole: each file is the one its record names, of its seed, with its ending and a clean referee", () => {
    // The kept nights are made by the lead at a merge, with the talk joined (src/talk/, which is not this
    // test's to play), so this test does not make them again: it checks each file against the record beside it.
    // That a seed gives the same night twice is checked above, and by `npm run night -- --gate` when they are made.
    const record = JSON.parse(readFileSync("out/night/nights.json", "utf8")) as {
      nights: { file: string; seed: number; hands: number; happenings: number; playerDollars: number; refereeProblems: number; sameTwice: boolean; sha256: string }[];
    };
    expect(record.nights.length).toBe(3);
    expect(new Set(record.nights.map((x) => x.seed)).size).toBe(3);
    for (const [i, kept] of record.nights.entries()) {
      const name = config.export.files.nightTranscript.replace("<NN>", String(i + 1).padStart(2, "0"));
      expect(kept.file).toBe(`${name}.txt`);
      const text = readFileSync(`out/night/${kept.file}`, "utf8");
      expect(createHash("sha256").update(text).digest("hex")).toBe(kept.sha256);
      const lines = text.split("\n");
      expect(lines[0]).toBe(name);
      expect(lines[2].startsWith(`Seed ${kept.seed}. `)).toBe(true);
      expect(text).toContain(` hands were started. The player has $${kept.playerDollars}.`);
      expect(text).toContain(`In all: ${kept.happenings} happenings, ${kept.hands} hands, `);
      expect(text).toContain("found nothing against the rules");
      expect({ refereeProblems: kept.refereeProblems, sameTwice: kept.sameTwice }).toEqual({ refereeProblems: 0, sameTwice: true });
      expect(text).not.toMatch(/undefined|NaN|\[object/);
    }
  });
});

// The night on paper is Brandon's proof of Phase 1, so its reader is shown the cards and the made-up
// player's reasons. These are for the reader only: nothing else about a night may change for them.
describe("for the reader of the night on paper: the cards, and why the made-up player moved", () => {
  const nights = new Map<number, ReturnType<typeof runNight>>();
  const nightOf = (seed: number) => {
    if (!nights.has(seed)) nights.set(seed, runNight({ seed }));
    return nights.get(seed)!;
  };
  const SEEDS = [1987, 2, 3];

  it("rule: nothing else about a night changes: with the reader's lines and reasons taken out, seeds 1987, 2 and 3 are the nights of origin/main at 5139c1b", () => {
    // The reference was made from a clean checkout of 5139c1b itself, before any of this was written:
    // runNight({ seed }) with no hook, JSON.stringify of the list of happenings, its count, length and sha256.
    const at5139c1b: Record<number, { happenings: number; chars: number; sha256: string }> = {
      1987: { happenings: 1074, chars: 182114, sha256: "d8ca45265a541951468bf7b9d42c7da33bdf35bf1f69dd822f9aa744f70f93ae" },
      2: { happenings: 611, chars: 104127, sha256: "bc08559271c7e418c19e0ee3c5e76935dd0a59900806f30d066ea7ef1e848b92" },
      3: { happenings: 860, chars: 142276, sha256: "901263130b4bcddc5037481a097223b436ae76bc02c01b20fbdc26f4ed93ce36" },
    };
    for (const seed of SEEDS) {
      // Ruling B162 (Dec 2, 2026): the twenty cards' time (paceSeconds.deal) is waited after `deal_done` and
      // not before it, so every `deal_done` stands that much earlier and nothing else moved, not by a tick. With each
      // `deal_done` put back by that time the nights are the nights of 5139c1b, to the letter: the kept
      // sha256s below are the old ones, unchanged.
      // (Less one tick: `deal_done` comes one tick after `deal_started`, the least the night can wait.)
      const back = ticksOf(gameNumbers(), paceSeconds.deal) - 1;
      expect(back).toBe(paceSeconds.deal * 60 - 1);
      // Ruling B180: a tell of the deal keeps the tick it had before B162 (the tick `deal_done` stood on then,
      // when the cards lie), so `deal_done` alone is put back. The tells that stand on that old tick are counted.
      let dealWas = -1;
      let tellsOnTheOldTick = 0;
      let tellsWithDealDone = 0;
      const stripped = withoutTheReaders(nightOf(seed).events).map((e) => {
        if (e.kind === "deal_done") {
          dealWas = e.tick;
          return { ...e, tick: e.tick + back };
        }
        if (e.kind === "tell_shows" && e.tick === dealWas) tellsWithDealDone++;
        if (e.kind === "tell_shows" && e.tick === dealWas + back) tellsOnTheOldTick++;
        return e;
      });
      expect(tellsWithDealDone, `seed ${seed}: no tell shows on deal_done's own tick`).toBe(0);
      console.log(`The night on paper after B162 and B180, MEASURED (seed ${seed}): ${tellsOnTheOldTick} tells of a deal show ${back} ticks after deal_done (the tick deal_done stood on before B162); ${tellsWithDealDone} show on deal_done's own tick.`);
      const text = JSON.stringify(stripped);
      expect({ happenings: stripped.length, chars: text.length, sha256: createHash("sha256").update(text).digest("hex") }, `seed ${seed}`).toEqual(at5139c1b[seed]);
      // And something was taken out: the additions are there.
      expect(nightOf(seed).events.length).toBeGreaterThan(stripped.length);
    }
  });

  it("once the deal is done, one line for the reader holds all four hands in seat order, the player's included, each with its name", () => {
    for (const seed of SEEDS) {
      const { events } = nightOf(seed);
      let deals = 0;
      for (const [i, e] of events.entries()) {
        if (e.kind !== "deal_done") continue;
        deals++;
        const reader = events[i + 1];
        if (reader.kind !== "reader_cards") throw new Error(`seed ${seed}: no line for the reader after the deal of hand ${e.hand}`);
        expect(reader).toMatchObject({ when: "after_deal", tick: e.tick, hand: e.hand });
        expect(reader.hands.map((h) => h.seat)).toEqual(n.order.filter((s) => e.seatsDealt.includes(s)));
        expect(reader.hands.map((h) => h.seat)).toContain("You");
        const all = reader.hands.flatMap((h) => h.cards.map((c) => `${c.rank}${c.suit}`));
        expect(new Set(all).size).toBe(5 * reader.hands.length);
        for (const h of reader.hands) expect({ name: h.name, handKind: h.handKind }).toEqual({ name: nameOf(h.cards), handKind: kindOf(h.cards) });
      }
      expect(deals).toBeGreaterThan(5);
      expect(events.filter((e) => e.kind === "reader_cards" && e.when === "after_deal")).toHaveLength(deals);
    }
  });

  it("once the draw is over, one line for the reader holds what each seat still in holds now, and it is what is shown at the showdown", () => {
    let checkedAgainstShowdown = 0;
    for (const seed of SEEDS) {
      const { events } = nightOf(seed);
      const hands = new Set(events.filter((e) => e.kind === "draw_started").map((e) => e.hand));
      const lines = events.filter((e): e is Extract<GameEvent, { kind: "reader_cards" }> => e.kind === "reader_cards" && e.when === "after_draw");
      // One line in every hand that had a draw, and in no other.
      expect(lines.map((e) => e.hand)).toEqual([...hands]);
      for (const line of lines) {
        const i = events.indexOf(line);
        // It comes after the last swap of the hand and right before the betting after the draw is opened or skipped.
        const next = events[i + 1];
        expect(["betting_round_started", "betting_round_skipped"]).toContain(next.kind);
        expect(next).toMatchObject({ round: "after_draw", hand: line.hand });
        const swaps = events.filter((e) => e.kind === "cards_swapped" && e.hand === line.hand);
        expect(Math.max(...swaps.map((e) => events.indexOf(e)))).toBeLessThan(i);
        // The seats in it are the seats that swapped: everyone still in at the draw.
        expect(line.hands.map((h) => h.seat)).toEqual(n.order.filter((s) => swaps.some((e) => e.kind === "cards_swapped" && e.seat === s)));
        for (const h of line.hands) expect({ name: h.name, handKind: h.handKind }).toEqual({ name: nameOf(h.cards), handKind: kindOf(h.cards) });
        // Nobody's cards change after the draw: what a seat shows at the showdown is what the line said.
        for (const shown of events.filter((e): e is Extract<GameEvent, { kind: "hand_shown" }> => e.kind === "hand_shown" && e.hand === line.hand)) {
          const said = line.hands.find((h) => h.seat === shown.seat)!;
          const key = (cards: readonly { rank: number; suit: string }[]) => cards.map((c) => `${c.rank}${c.suit}`).sort().join(" ");
          expect(key(said.cards)).toBe(key(shown.cards));
          expect(said.name).toBe(shown.name);
          checkedAgainstShowdown++;
        }
      }
    }
    expect(checkedAgainstShowdown).toBeGreaterThan(20);
  });

  it("every move and every swap of the made-up player carries a reason for the reader: what he holds, and the rule or the chance of madeUpPlayer that decided it", () => {
    const decidedBy = new Set<string>();
    let reasons = 0;
    for (const seed of [...SEEDS, 4, 5, 6, 7, 8]) {
      const { events } = nightOf(seed);
      let holds = "";
      for (const e of events) {
        if (e.kind === "reader_cards") holds = e.hands.find((h) => h.seat === "You")?.name ?? "";
        const his = (e.kind === "move" || e.kind === "cards_swapped") && e.seat === "You";
        if (his || e.kind === "move_refused") {
          const why = (e as { readerWhy?: { code: string; words: string } }).readerWhy;
          // A try out of turn is not a move of a turn of his: it has no reason. Everything else of his has one.
          if (!his && !why) continue;
          if (!why) throw new Error(`seed ${seed}, tick ${e.tick}: the player's ${e.kind} has no reason for the reader`);
          reasons++;
          decidedBy.add(why.code);
          // He holds what the reader's line says he holds.
          expect(why.words.startsWith("he holds ")).toBe(true);
          expect(why.words).toContain(holds);
          // The rule or the chance is named, and a chance is one of src/game/gaps.ts with its number.
          if (why.code === "rule") expect(why.words).toContain("a fixed rule of the made-up player's play");
          else {
            expect(Object.keys(madeUpPlayer)).toContain(why.code);
            expect(why.words).toContain(`the chance madeUpPlayer.${why.code} (${String(madeUpPlayer[why.code as keyof typeof madeUpPlayer])})`);
          }
          // The player's own "why" stays empty: the talk and the game see a player's move as before.
          if (e.kind !== "move_refused") expect(e.why).toBeNull();
        } else {
          // No happening of a man's, and nothing else, carries a reader's reason.
          expect("readerWhy" in e).toBe(false);
        }
      }
    }
    expect(reasons).toBeGreaterThan(300);
    for (const code of ["rule", "bluffChance", "callWeakChance", "betsPairChance", "fumbleChance"]) expect([...decidedBy]).toContain(code);
  });

  it("the reader's lines are for the reader only: the hook is never told one and never sees a reader's reason, and the referee is not shown them", () => {
    const told: GameEvent[] = [];
    const night = runNight({ seed: 3, hook: (e) => void told.push(e) });
    expect(night.events.some((e) => e.kind === "reader_cards")).toBe(true);
    expect(night.events.some((e) => "readerWhy" in e)).toBe(true);
    expect(told.some((e) => e.kind === "reader_cards")).toBe(false);
    expect(told.some((e) => "readerWhy" in e)).toBe(false);
    // What the hook was told is the night with the reader's additions taken out.
    expect(JSON.stringify(told)).toBe(JSON.stringify(withoutTheReaders(night.events)));
    expect(JSON.stringify(told)).toBe(JSON.stringify(withoutTheReaders(nightOf(3).events)));
    // A referee shown the whole list, the reader's lines included, still finds nothing: they are no happening at the table.
    expect(refereeNight(night.events, n).problems).toEqual([]);
  });

  it("the game alone never gives a reader's line: only the night on paper makes them", () => {
    const seen: GameEvent[] = [];
    const game: Game = new Game({ seed: 3, numbers: n, onEvent: (e) => void seen.push(e) });
    game.startNight();
    for (let guard = 0; guard < 3000 && !game.over && game.view().handNumber <= 6; guard++) {
      const step = game.pending();
      if (!step) break;
      game.tick++;
      if (step.actor !== "You") game.advance();
      else if (step.what === "ante") game.player({ do: "push_stacks", stacks: n.anteStacks });
      else if (step.what === "turn") game.player(game.view().toCallStacks > 0 ? { do: "push_stacks", stacks: game.view().toCallStacks } : { do: "knock" });
      else if (step.what === "draw") game.player({ do: "knock" });
      else if (step.what === "show") game.player({ do: "show" });
      else game.player({ do: "stake_keys" });
    }
    expect(seen.filter((e) => e.kind === "deal_done").length).toBeGreaterThan(3);
    expect(seen.some((e) => e.kind === "reader_cards" || "readerWhy" in e)).toBe(false);
  });

  it("the night in words prints them: one line of cards after each deal, one after each draw, and a Why after each move and swap of the player", () => {
    for (const seed of SEEDS) {
      const { events } = nightOf(seed);
      const lines = nightInWords(events, n, { title: "A night", refereeProblems: [] }).split("\n");
      const dealt = lines.filter((l) => l.includes("] For the reader, the cards: "));
      const drawn = lines.filter((l) => l.includes("] For the reader, the cards after the draw: "));
      expect(dealt).toHaveLength(events.filter((e) => e.kind === "deal_done").length);
      expect(drawn).toHaveLength(events.filter((e) => e.kind === "draw_started").length);
      for (const l of dealt) expect(l).toMatch(/: Donnie .+ \(.+\); the player .+ \(.+\); Vince .+ \(.+\); Sal .+ \(.+\)\.$/);
      const his = lines.filter((l) => /\] The player (bets|calls|raises|checks|folds|swaps|keeps all five)/.test(l));
      expect(his.length).toBeGreaterThan(20);
      for (const l of his) expect(l).toMatch(/ Why: he holds .+\.$/);
    }
  });
});

describe("the night's nudges and waits (kit/02-SUBJECT.md, The game and How the player makes a move)", () => {
  it("rule: if the player has not paid the ante, a nudge comes due at game.anteNudgeSeconds, and the game never pays for him", () => {
    let found = 0;
    for (let seed = 1; seed <= 40 && found < 3; seed++) {
      const { events } = runNight({ seed });
      for (const [i, e] of events.entries()) {
        if (e.kind !== "nudge_due" || e.about !== "ante") continue;
        found++;
        const called = [...events.slice(0, i)].reverse().find((x) => x.kind === "ante_called")!;
        const mine = [...events.slice(0, i)].reverse().find((x) => x.kind === "ante_paid" && x.seat === "You");
        // He has not paid in this hand yet, and the men's antes are in.
        expect(!mine || mine.tick < called.tick).toBe(true);
        expect(e.seconds).toBe(n.anteNudgeSeconds[e.which - 1]);
        // The time is counted from the moment the ante became his to pay: the last man's ante.
        const asked = [...events.slice(0, i)].reverse().find((x) => x.kind === "ante_paid")!;
        expect(e.tick - asked.tick).toBe(ticksOf(n, e.seconds));
      }
    }
    expect(found).toBeGreaterThan(0);
  });

  it("rule: a slow turn brings the nudges of game.turnNudgeSeconds, and the game never moves for him", () => {
    let found = 0;
    for (let seed = 1; seed <= 40 && found < 5; seed++) {
      const { events } = runNight({ seed });
      for (const [i, e] of events.entries()) {
        if (e.kind !== "nudge_due" || e.about !== "turn") continue;
        found++;
        const turn = [...events.slice(0, i)].reverse().find((x) => x.kind === "turn_started")!;
        expect(turn.kind === "turn_started" && turn.seat).toBe("You");
        expect(e.seconds).toBe(n.turnNudgeSeconds[e.which - 1]);
        expect(e.tick - turn.tick).toBe(ticksOf(n, e.seconds));
        // Between the start of his turn and the nudge the player made no move that counted.
        const between = events.slice(events.indexOf(turn) + 1, i).filter((x) => x.kind === "move");
        expect(between).toEqual([]);
      }
    }
    expect(found).toBeGreaterThan(0);
  });

  it("rule: if he keeps the keys for game.keysHoldSeconds the night is over", () => {
    let found = 0;
    for (let seed = 1; seed <= 60 && found < 2; seed++) {
      const { events, endReason } = runNight({ seed });
      const kept = events.find((e) => e.kind === "keys_kept");
      if (!kept) continue;
      found++;
      const offered = events.find((e) => e.kind === "keys_offered")!;
      expect(kept.tick - offered.tick).toBe(ticksOf(n, n.keysHoldSeconds));
      expect(endReason).toBe("kept_keys");
    }
    expect(found).toBeGreaterThan(0);
  });
});

describe("the hook: how the talk joins the night", () => {
  const line = (speaker: string, id: string, why: string, startTick?: number): HookLine => ({ speaker, lineId: id, words: `<${id}>`, why, startTick });

  it("is told every happening, in order, right after it happened, with the table as it then is", () => {
    const told: GameEvent[] = [];
    const night = runNight({
      seed: 5,
      hook: (happening, view) => {
        told.push(happening);
        expect(view.tick).toBe(happening.tick);
        expect(view.handNumber).toBe(happening.hand);
      },
    });
    // Every happening of the game, that is: the lines made for the reader of the paper night are not told.
    expect(told).toEqual(withoutTheReaders(night.events));
    expect(told.length).toBeGreaterThan(100);
  });

  it("a night with a hook that says nothing is the same night as one with no hook", () => {
    const bare = runNight({ seed: 6 });
    const hooked = runNight({ seed: 6, hook: { tell: () => [], step: () => undefined, mayMove: () => true } });
    expect(JSON.stringify(hooked.events)).toBe(JSON.stringify(bare.events));
  });

  it("prints the lines the hook answers with, at the tick they start on, and they show in the transcript with their reason", () => {
    const hook: NightHookObject = {
      tell: (happening) => {
        if (happening.kind === "ante_called") return [line("Sal", "test.ante", "the ante was called")];
        if (happening.kind === "pot_pushed") return [line("Vince", "test.later", "the pot was pushed", happening.tick + 30)];
        return undefined;
      },
      step: (tick) => (tick === 600 ? [line("Donnie", "test.step", "tick 600 came")] : undefined),
    };
    const night = runNight({ seed: 7, hook });
    const said = night.events.filter((e) => e.kind === "line_said");
    const antes = night.events.filter((e) => e.kind === "ante_called");
    expect(said.filter((e) => e.kind === "line_said" && e.line.lineId === "test.ante").map((e) => e.tick)).toEqual(antes.map((e) => e.tick));
    const pushes = night.events.filter((e) => e.kind === "pot_pushed");
    const later = said.filter((e) => e.kind === "line_said" && e.line.lineId === "test.later");
    expect(later.length).toBe(pushes.length);
    for (const [i, e] of later.entries()) expect(e.tick).toBe(Math.min(pushes[i].tick + 30, night.ticks));
    expect(said.filter((e) => e.kind === "line_said" && e.line.lineId === "test.step").map((e) => e.tick)).toEqual([600]);
    // The list stays in the order of its ticks with the lines in it, and the lines change nothing else.
    for (let i = 1; i < night.events.length; i++) expect(night.events[i].tick).toBeGreaterThanOrEqual(night.events[i - 1].tick);
    expect(JSON.stringify(night.events.filter((e) => e.kind !== "line_said"))).toBe(JSON.stringify(runNight({ seed: 7 }).events));
    const text = nightInWords(night.events, n);
    expect(text).toContain('Sal says: "<test.ante>" [line test.ante] Why: the ante was called.');
    expect(text).toContain('Donnie says: "<test.step>"');
  });

  it("a man does not move while the hook says he may not, and Sal's steps wait on Sal", () => {
    const asked = new Set<SeatName>();
    // Every man is held for two seconds from the moment he is first asked about a move.
    const held = new Map<string, number>();
    const hold = ticksOf(n, 2);
    const hook: NightHookObject = {
      tell: () => undefined,
      mayMove: (seat, tick, view) => {
        asked.add(seat);
        const key = `${view.handNumber}.${view.stage}.${view.turn}.${seat}.${view.lastMove?.tick ?? 0}.${view.potStacks}`;
        if (!held.has(key)) held.set(key, tick);
        return tick - held.get(key)! >= hold;
      },
    };
    const night = runNight({ seed: 8, hook });
    const bare = runNight({ seed: 8 });
    expect([...asked].sort()).toEqual(["Donnie", "Sal", "Vince"]);
    expect(night.refereeProblems).toEqual([]);
    // Every man's move in a betting round now comes at least the hold later than his thinking time alone.
    const events = night.events;
    let checked = 0;
    for (const [i, e] of events.entries()) {
      if (e.kind !== "move" || e.seat === "You") continue;
      const turn = [...events.slice(0, i)].reverse().find((x) => x.kind === "turn_started")!;
      expect(e.tick - turn.tick).toBeGreaterThanOrEqual(ticksOf(n, paceSeconds.manMove[0]) + hold);
      checked++;
    }
    expect(checked).toBeGreaterThan(20);
    // With no hook the same men move sooner than that at least once: the hold is what made the difference.
    const quick = bare.events.filter((e, i) => e.kind === "move" && e.seat !== "You" && e.tick - [...bare.events.slice(0, i)].reverse().find((x) => x.kind === "turn_started")!.tick < ticksOf(n, paceSeconds.manMove[0]) + hold);
    expect(quick.length).toBeGreaterThan(0);
  });

  it("a hook that never lets anyone move stops the night at its tick limit in plain words, not in an endless loop", () => {
    expect(() => runNight({ seed: 9, hook: { tell: () => undefined, mayMove: () => false }, maxTicks: 5000 })).toThrow(/did not end in 5000 ticks/);
  });
});

describe("the player's script can carry the buy menu's happenings (addendum 001)", () => {
  it("a thing in the script shows in the night's list under its own name, at its point of its hand", () => {
    // A name taken from script/shop_events.json as it stands: the game carries it exactly.
    const shop = JSON.parse(readFileSync("script/shop_events.json", "utf8")) as { events: { event: string }[] };
    const name = shop.events[shop.events.length - 1].event;
    expect(typeof name).toBe("string");
    const night = runNight({
      seed: 4,
      things: [
        { hand: 2, at: "before_draw", input: { do: "thing", name, man: "Vince" } },
        { hand: 3, at: "ante", input: { do: "spend", stacks: 1, to: "house", what: "a thing from the menu" } },
      ],
    });
    const thing = night.events.find((e) => e.kind === "thing_done");
    expect(thing).toMatchObject({ kind: "thing_done", name, man: "Vince", hand: 2 });
    const spent = night.events.find((e) => e.kind === "money_spent");
    expect(spent).toMatchObject({ kind: "money_spent", stacks: 1, to: "house", hand: 3 });
    expect(night.refereeProblems).toEqual([]);
  });
});

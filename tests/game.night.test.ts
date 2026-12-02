// The night as a program (kit/08-BUILD-ORDER.md, Phase 1): the same seed gives the same night, byte
// for byte; different seeds give different nights; every happening carries its tick, in order; and
// the talk joins through a plain hook without the night knowing anything about it.
// No test here waits on wall time: the night steps its own tick clock.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { GameEvent, HookLine, NightHookObject, SeatName } from "../src/game/events";
import { paceSeconds } from "../src/game/gaps";
import { runNight } from "../src/game/night";
import { gameNumbers, ticksOf } from "../src/game/numbers";
import { refereeNight } from "../src/game/referee";
import { nightInWords } from "../src/game/transcript";

const n = gameNumbers();
const words = (seed: number) => {
  const night = runNight({ seed });
  return { night, text: nightInWords(night.events, n, { title: "A night", refereeProblems: night.refereeProblems }) };
};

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

  it("the three kept nights in out/night/ are what their seeds give today", () => {
    const record = JSON.parse(readFileSync("out/night/nights.json", "utf8")) as { nights: { file: string; seed: number }[] };
    expect(record.nights.length).toBe(3);
    expect(new Set(record.nights.map((x) => x.seed)).size).toBe(3);
    for (const [i, kept] of record.nights.entries()) {
      const name = config.export.files.nightTranscript.replace("<NN>", String(i + 1).padStart(2, "0"));
      expect(kept.file).toBe(`${name}.txt`);
      const night = runNight({ seed: kept.seed });
      const text = nightInWords(night.events, n, { title: name, refereeProblems: night.refereeProblems, talkNote: readFileSync(`out/night/${kept.file}`, "utf8").split("\n")[5] });
      expect(text).toBe(readFileSync(`out/night/${kept.file}`, "utf8"));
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
    expect(told).toEqual(night.events);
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

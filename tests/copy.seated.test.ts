// The words of the note under the picture are the same, letter for letter, after their move from
// src/capture/pagewords.ts to src/copy.ts (kit/05-ARCHITECTURE.md: every word the page shows lives in
// src/copy.ts; the lead, Dec 2, 2026, 6:59 AM MT).
// B643 (2) (Dec 5, 2026): No longer pins bare wall ticks 600..9000 (which break when a hand pose shifts
// reach timing without losing any line). Instead pins:
//   - tick 1 verbatim,
//   - the complete ordered sequence of spoken lines through Hand 2's Vince fold (lineId, speaker, duration),
//   - that at every spoken line's startTick + 5 the page's tableLine ends with that exact spoken text, and
//   - the exact tableLine copy at chosen spoken lines' startTick + 5 and game-phase transitions.
// Fails if any line is lost, added, changed, reordered, or changes duration, or if the page shows other words.
import { describe, expect, it } from "vitest";
import { tableLine } from "../src/capture/pagewords";
import { startNight } from "../src/capture/worldtake";
import { copy } from "../src/copy";
import { config } from "../src/core/config";
import { LINE } from "../src/talk/data";

const BEFORE = {
  gameNote: "VR Poker: Phase 2. The whole game on plain stand-in shapes.",
  // B9239: X folds on a betting turn only. hands.shortcuts.test.ts checks the move and its limits.
  keys: "Mouse: aim, hold to take, release to put down. On your turn: A ante or call, Space check, B bet or raise, X fold. At the draw, 1 to 5 mark cards, D draws or keeps all five. S shows at showdown or after everyone folds. Y stakes the keys when offered.",
  noSession: "The headset session did not start; the game plays on the page.",
  autopilot: "A made-up player is playing.",
  stub: "mode=film is not built yet (it comes in a later phase). Showing the game instead.",
  over: "The night is over.",
  tick1: "Hand 1, ante | pot $0 | you $200 | Donnie: ante",
  dealOpen: "Hand 1, deal | pot $40 | you $190 | Sal: open round",
  drawMarked: "Hand 1, draw | pot $40 | you $190 | [7h] 4h 2s [3h] 5h | You: draw",
  atLinePlus5: {
    "E1.20": "Hand 1, ante | pot $0 | you $200 | Donnie: ante | Donnie: Yeah, the last guy touched the pot.",
    "A7.01": "Hand 1, showdown | pot $80 | you $190 | 7h 4h 10d 3h 5h | Donnie: show | Sal: Show 'em.",
    "A6.73": "Hand 2, before draw | pot $60 | you $170 | 4h Jh 10d 2c 7h | Sal: turn | Vince: Not this one.",
  } as Record<string, string>,
};

/** Exact ordered spoken lines of hand.whole (config.seed) through Hand 2's Vince fold (A6.73): [lineId, speaker, durationTicks]. */
const EXPECTED_SPOKEN_SEQUENCE: readonly (readonly [string, string, number])[] = [
  ["E1.14", "Sal", 308],
  ["E1.19", "Vince", 96],
  ["E1.20", "Donnie", 140],
  ["E1.21", "Sal", 132],
  ["E1.22", "Sal", 312],
  ["E1.23", "Sal", 72],
  ["E2.01", "Sal", 268],
  ["D4.05", "Donnie", 148],
  ["D4.03", "Vince", 84],
  ["A2.01", "Sal", 116],
  ["A6.08", "Donnie", 72],
  ["E2.02", "Sal", 284],
  ["B1.03", "Sal", 100],
  ["A6.01", "Sal", 72],
  ["A5.01", "Sal", 72],
  ["A5.13", "Donnie", 72],
  ["E2.04", "Sal", 368],
  ["A5.26", "Sal", 80],
  ["A5.09", "Vince", 72],
  ["A5.22", "Sal", 76],
  ["E2.05", "Sal", 236],
  ["A6.23", "Donnie", 72],
  ["A3.10", "Sal", 72],
  ["B1.15", "Sal", 160],
  ["A6.70", "Vince", 72],
  ["A6.33", "Sal", 228],
  ["A7.01", "Sal", 72],
  ["A9.11", "Donnie", 72],
  ["A9.07", "Sal", 72],
  ["A7.13", "Sal", 136],
  ["A1.06", "Sal", 168],
  // The second ante is paid before its reminder. The unpaid control below pins A1.10.
  ["A2.07", "Sal", 156],
  ["A6.27", "Donnie", 116],
  ["E2.03", "Sal", 312],
  ["B6.01", "Sal", 72],
  ["B1.07", "Sal", 72],
  ["A6.73", "Vince", 72],
];

describe("the note's words after their move to src/copy.ts", () => {
  it("the fixed sentences are the same letter for letter", () => {
    const s = copy.seated;
    expect({ gameNote: s.gameNote, keys: s.keys, noSession: s.noSession, autopilot: s.autopilot, stub: s.stub("film"), over: s.over }).toEqual({
      gameNote: BEFORE.gameNote,
      keys: BEFORE.keys,
      noSession: BEFORE.noSession,
      autopilot: BEFORE.autopilot,
      stub: BEFORE.stub,
      over: BEFORE.over,
    });
  });

  it("the line that says where the game stands keeps every spoken line in order and exact copy at line starts (B643)", () => {
    const night = startNight({ preset: "hand.whole", seed: config.seed });
    const world = night.engine.world;
    const seen = new Set<string>();
    const sequence: [string, string, number][] = [];
    const gotAtLinePlus5: Record<string, string> = {};
    const pageWordMismatches: string[] = [];
    let tick1 = "";
    let dealOpen = "";
    let drawMarked = "";
    let stopTick = Infinity;
    let deadline = -1;
    const payments: number[] = [];
    const reminders: number[] = [];

    for (let t = 1; t <= 10500 && t <= stopTick; t++) {
      night.engine.step(1);
      const game = world.game;
      if (game.view?.handNumber === 2) {
        if (deadline < 0 && game.pending?.actor === "You" && game.pending.what === "ante") {
          deadline = game.waitingSince + Math.round(config.game.anteNudgeSeconds[0] * config.clock.tickHz);
          expect(game.nextNudgeTick).toBe(deadline);
        }
        for (const e of game.happenings) {
          if (e.kind === "ante_paid" && e.seat === "You") payments.push(e.tick);
          if (e.kind === "nudge_due" && e.about === "ante") reminders.push(e.tick);
        }
      }
      const tl = tableLine(world, config.game.stackValue);
      if (t === 1) tick1 = tl;
      if (!dealOpen && tl === BEFORE.dealOpen) dealOpen = tl;
      if (!drawMarked && tl.startsWith("Hand 1, draw | pot $40 | you $190 | ") && tl.includes("| You: draw")) {
        drawMarked = tableLine(world, config.game.stackValue, [0, 3]);
      }
      for (const s of world.talk.speaking) {
        if (s.what !== "line") continue;
        const key = `${s.lineId}@${s.startTick}`;
        if (!seen.has(key)) {
          seen.add(key);
          sequence.push([s.lineId, s.speaker, s.endTick - s.startTick]);
          if (s.lineId === "A6.73" && stopTick === Infinity) {
            // Stop right after A6.73's +5 tick sample so later lines do not depend on wall-clock cap.
            stopTick = t + 10;
          }
        }
        if (world.tick === s.startTick + 5) {
          const spoken = LINE.get(s.lineId)?.spoken ?? "";
          const cap = world.ui.captions.find((c) => c.lineId === s.lineId);
          const expectedShown = cap ? cap.text.replace(/\s+/g, " ").trim() : spoken;
          const suffix = `| ${s.speaker}: ${expectedShown}`;
          if (!spoken.startsWith(expectedShown) || !tl.endsWith(suffix)) {
            pageWordMismatches.push(`${s.lineId}@${world.tick}: expected suffix "${suffix}", got "${tl}"`);
          }
          if (s.lineId in BEFORE.atLinePlus5 && !(s.lineId in gotAtLinePlus5)) {
            gotAtLinePlus5[s.lineId] = tl;
          }
        }
      }
    }

    expect(tick1).toBe(BEFORE.tick1);
    expect(dealOpen).toBe(BEFORE.dealOpen);
    expect(drawMarked).toBe(BEFORE.drawMarked);
    expect(pageWordMismatches).toEqual([]);
    expect(payments).toHaveLength(1);
    expect(payments[0]).toBeLessThan(deadline);
    expect(reminders).toEqual([]);
    expect(sequence).toEqual(EXPECTED_SPOKEN_SEQUENCE);
    expect(gotAtLinePlus5).toEqual(BEFORE.atLinePlus5);
  }, 120000);

  it("keeps Sal's exact first reminder when the same player waits on the second ante", () => {
    const { engine } = startNight({ preset: "hand.whole", seed: config.seed });
    const world = engine.world;
    let deadline = -1;
    const reminders: number[] = [];
    while (world.tick < 10500) {
      engine.step(1);
      if (world.game.view?.handNumber !== 2) continue;
      // Leave the opening hand untouched; do not push the second ante.
      world.hands.autoplay = false;
      const { pending, waitingSince, happenings } = world.game;
      if (deadline < 0 && pending?.actor === "You" && pending.what === "ante") {
        deadline = waitingSince + Math.round(config.game.anteNudgeSeconds[0] * config.clock.tickHz);
      }
      for (const e of happenings) {
        if (e.kind === "ante_paid" && e.seat === "You") throw Error("Idle player paid an ante");
        if (e.kind === "nudge_due" && e.about === "ante") reminders.push(e.tick);
      }
      const line = world.talk.speaking.find((s) => s.lineId === "A1.10" && s.what === "line");
      if (!line || world.tick !== line.startTick + 5) continue;
      expect(deadline).toBeGreaterThan(0);
      expect(reminders).toEqual([deadline]);
      expect([line.speaker, line.startTick, line.endTick - line.startTick]).toEqual(["Sal", deadline, 132]);
      expect(tableLine(world, config.game.stackValue)).toBe("Hand 2, ante | pot $30 | you $190 | You: ante | Sal: One stack past the line, new guy.");
      return;
    }
    throw Error("No spoken reminder for the unpaid second ante");
  }, 120000);

  it("the line names the player's cards only from the tick his fifth card has come to rest (B163)", () => {
    for (const seed of [config.seed, 2, 27]) {
      const night = startNight({ preset: seed === 27 ? "review.hand" : "hand.whole", seed });
      const world = night.engine.world;
      let named = -1; // the first tick the game's view holds his five cards
      let rest = -1; // the first tick after it with all five lying still in his row
      let opened = -1;
      const names = (line: string) => / (\[?(10|[2-9JQKA])[cdhs]\]? ?){5}/.test(line);
      for (let t = 1; t <= 9000 && opened < 0; t++) {
        night.engine.step(1);
        const mine = world.things.list.filter((x) => x.kind === "card" && x.data.spot === "row" && x.data.seat === "You");
        if (named < 0 && world.game.view?.seats.You.cards.length === 5) named = t;
        if (named < 0) continue;
        if (rest < 0 && mine.length === 5 && mine.every((x) => x.data.path !== true)) rest = t;
        const line = tableLine(world, config.game.stackValue);
        if (rest < 0) {
          expect(line, `seed ${seed}, tick ${t}`).toContain(", deal | ");
          expect(names(line), `seed ${seed}, tick ${t}: ${line}`).toBe(false);
        } else {
          expect(line, `seed ${seed}, tick ${t}`).toContain(", before draw | ");
          expect(names(line), `seed ${seed}, tick ${t}: ${line}`).toBe(true);
        }
        if (world.game.happenings.some((e) => e.kind === "betting_round_started")) opened = t;
      }
      expect(named, `seed ${seed}`).toBeGreaterThan(0);
      // The cards are named by the game well before they lie still, and they lie still before the round opens.
      expect(rest - named, `seed ${seed}`).toBeGreaterThan(60);
      expect(opened, `seed ${seed}`).toBeGreaterThan(rest);
      console.log(`The note, MEASURED (seed ${seed}): the game names his cards at step ${named}, his fifth card lies still at step ${rest}, the round opens at step ${opened}; the line reads as the deal for ${rest - named} steps.`);
    }
  }, 120000);
});

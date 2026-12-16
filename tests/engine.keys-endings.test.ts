import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { scriptedSource } from "../src/core/inputs";
import { makeSystems } from "../src/core/systems";
import { freshDeck } from "../src/game/cards";
import type { Card } from "../src/game/events";
import { readTheList } from "../src/sound/testing/listread";

const RANKS: Record<string, Card["rank"]> = {
  "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8,
  "9": 9, T: 10, J: 11, Q: 12, K: 13, A: 14,
};

const parseCards = (text: string): Card[] =>
  text.trim().split(/\s+/).map((token) => ({
    rank: RANKS[token[0]],
    suit: token[1].toLowerCase() as Card["suit"],
  }));

const fullDeck = (prefix: Card[]): Card[] => {
  const used = new Set(prefix.map((c) => `${c.rank}${c.suit}`));
  const rest = freshDeck().filter((c) => !used.has(`${c.rank}${c.suit}`));
  return [...prefix, ...rest];
};

const dealDeck = (hands: Record<"Donnie" | "You" | "Vince" | "Sal", string>): Card[] => {
  const bySeat = {
    Donnie: parseCards(hands.Donnie),
    You: parseCards(hands.You),
    Vince: parseCards(hands.Vince),
    Sal: parseCards(hands.Sal),
  };
  const out: Card[] = [];
  for (let i = 0; i < 5; i++) {
    for (const seat of ["Donnie", "You", "Vince", "Sal"] as const) {
      out.push(bySeat[seat][i]);
    }
  }
  return fullDeck(out);
};

const LOSE_H1 = dealDeck({
  Donnie: "AS KS QS JS TS",
  You: "2C 4D 6H 8S 9C",
  Vince: "3C 5D 7H 9S TC",
  Sal: "2D 4H 6S 8C TD",
});

const TIE_KEYS = dealDeck({
  Donnie: "AS KD QC JH TD",
  You: "AH KC QD JS TC",
  Vince: "2C 4D 6H 8S 9C",
  Sal: "2D 4H 6S 8C 9D",
});

const WIN_KEYS = dealDeck({
  Donnie: "2C 4D 6H 8S 9C",
  You: "AS KS QS JS TS",
  Vince: "3C 5D 7H 9S TC",
  Sal: "2D 4H 6S 8C TD",
});

const shortBrokeConfig = () => {
  const cfg = structuredClone(config);
  cfg.game.startMoney = 10;
  cfg.game.startRolls = 0;
  cfg.game.startStacks = 1;
  return cfg;
};

describe("keys and game endings end-to-end (GAUNTLET rows 7 and 8)", () => {
  it("kept keys plays B12.19 uncut, flips ui.screen only on game.over, dims lamp, and marks lastNightBust", async () => {
    await readTheList();
    const cfg = shortBrokeConfig();
    const set = makeSystems({
      config: cfg,
      playerByHands: false,
      stackedDeck: (hand) => (hand === 1 ? LOSE_H1 : null),
    });
    const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems: set.systems, autoplay: true });
    const w = engine.world;
    const events: string[] = [];
    const started: { tick: number; speaker: string; lineId: string }[] = [];
    let nightOverTick = -1;
    let overScreenTick = -1;
    let gameOverTick = -1;

    for (let i = 0; i < 20000 && !w.game.over; i++) {
      engine.step(1);
      if (nightOverTick < 0 && w.game.view?.nightOver) nightOverTick = w.tick;
      if (overScreenTick < 0 && w.ui.screen === "over") overScreenTick = w.tick;
      if (gameOverTick < 0 && w.game.over) gameOverTick = w.tick;
      for (const s of w.talk.started) started.push({ tick: w.tick, speaker: s.speaker, lineId: s.lineId });
      for (const h of w.game.happenings) {
        if (["keys_offered", "keys_kept", "night_ended"].includes(h.kind)) events.push(h.kind);
      }
    }

    expect(events).toEqual(["keys_offered", "keys_kept", "night_ended"]);
    expect(started.some((s) => s.speaker === "Sal" && s.lineId === "B12.19")).toBe(true);
    expect(nightOverTick).toBeGreaterThan(0);
    expect(gameOverTick).toBeGreaterThan(nightOverTick);
    expect(overScreenTick).toBe(gameOverTick);
    expect(w.talk.memory.nightsPlayed).toBe(1);
    expect(w.talk.memory.lastNightBust).toBe(true);
    expect(w.room.lamp.on).toBe(false);

    // Lamp smoothly dims over ticks after night_ended.
    const levelAtEnd = w.room.lamp.level;
    engine.step(60);
    expect(w.room.lamp.level).toBeLessThan(levelAtEnd);
  });

  it("keys tie re-deals without ending night, winning keys continues to hand 3, and later clean leave clears lastNightBust", async () => {
    await readTheList();
    const cfg = shortBrokeConfig();
    let keysDeals = 0;
    const set = makeSystems({
      config: cfg,
      playerByHands: false,
      stackedDeck: (hand, deal) => {
        if (hand === 1) return LOSE_H1;
        if (hand === 2) {
          keysDeals++;
          return deal === 1 ? TIE_KEYS : WIN_KEYS;
        }
        return null;
      },
    });
    const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems: set.systems, autoplay: true });
    const w = engine.world;
    const events: string[] = [];
    const started: string[] = [];
    let staked = false;
    let left = false;
    let nightOverTick = -1;
    let overScreenTick = -1;
    let gameOverTick = -1;

    for (let i = 0; i < 40000 && !w.game.over; i++) {
      engine.step(1);
      if (nightOverTick < 0 && w.game.view?.nightOver) nightOverTick = w.tick;
      if (overScreenTick < 0 && w.ui.screen === "over") overScreenTick = w.tick;
      if (gameOverTick < 0 && w.game.over) gameOverTick = w.tick;
      for (const s of w.talk.started) started.push(`${s.speaker}:${s.lineId}`);
      for (const h of w.game.happenings) {
        if (["keys_offered", "keys_staked", "keys_hand_tied", "keys_won", "player_left", "night_ended"].includes(h.kind)) {
          events.push(h.kind);
        }
        if (h.kind === "keys_offered" && !staked) {
          staked = true;
          w.hands.autoplay = false;
          engine.setSource(scriptedSource([{ tick: w.tick + 10, presses: ['move:{"do":"stake_keys"}'] }], cfg));
        }
        if (h.kind === "keys_staked") {
          w.hands.autoplay = true;
        }
        if (h.kind === "keys_hand_tied") {
          expect(w.game.view?.nightOver).toBe(false);
          expect(w.game.over).toBe(false);
          expect(w.ui.screen).toBe("seated");
        }
        if (h.kind === "hand_started" && h.hand === 3 && !left) {
          left = true;
          w.hands.autoplay = false;
          engine.setSource(
            scriptedSource(
              [
                { tick: w.tick + 1, presses: ["watch.leave"] },
                // Duplicate leave + knock mid-farewell must be ignored cleanly.
                { tick: w.tick + 40, presses: ["watch.leave", 'move:{"do":"knock"}'] },
              ],
              cfg,
            ),
          );
        }
      }
    }

    expect(keysDeals).toBe(2);
    expect(events).toEqual(["keys_offered", "keys_staked", "keys_hand_tied", "keys_won", "player_left", "night_ended"]);
    expect(started).toContain("Sal:B12.12");
    expect(started).toContain("Sal:E9.03");
    expect(started).toContain("Donnie:E9.04");
    expect(started).toContain("Vince:E9.05");
    expect(nightOverTick).toBeGreaterThan(0);
    expect(gameOverTick).toBeGreaterThan(nightOverTick);
    expect(overScreenTick).toBe(gameOverTick);
    expect(w.talk.memory.nightsPlayed).toBe(1);
    expect(w.talk.memory.lastNightBust).toBe(false);
    expect(w.room.lamp.on).toBe(false);
  });

  it("watch.leave during keys_offer ends cleanly without keys_kept, plays farewell uncut, and marks lastNightBust", async () => {
    await readTheList();
    const cfg = shortBrokeConfig();
    const set = makeSystems({
      config: cfg,
      playerByHands: false,
      stackedDeck: (hand) => (hand === 1 ? LOSE_H1 : null),
    });
    const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems: set.systems, autoplay: true });
    const w = engine.world;
    const events: string[] = [];
    let pressedLeave = false;
    let nightOverTick = -1;
    let overScreenTick = -1;
    let gameOverTick = -1;

    for (let i = 0; i < 20000 && !w.game.over; i++) {
      engine.step(1);
      if (nightOverTick < 0 && w.game.view?.nightOver) nightOverTick = w.tick;
      if (overScreenTick < 0 && w.ui.screen === "over") overScreenTick = w.tick;
      if (gameOverTick < 0 && w.game.over) gameOverTick = w.tick;
      for (const h of w.game.happenings) {
        if (["keys_offered", "keys_kept", "player_left", "night_ended"].includes(h.kind)) events.push(h.kind);
        if (h.kind === "keys_offered" && !pressedLeave) {
          pressedLeave = true;
          w.hands.autoplay = false;
          engine.setSource(scriptedSource([{ tick: w.tick + 10, presses: ["watch.leave"] }], cfg));
        }
      }
    }

    expect(events).toEqual(["keys_offered", "player_left", "night_ended"]);
    expect(nightOverTick).toBeGreaterThan(0);
    expect(gameOverTick).toBeGreaterThan(nightOverTick);
    expect(overScreenTick).toBe(gameOverTick);
    expect(w.talk.memory.nightsPlayed).toBe(1);
    expect(w.talk.memory.lastNightBust).toBe(true);
    expect(w.room.lamp.on).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { scriptedSource } from "../src/core/inputs";
import { makeSystems } from "../src/core/systems";
import { freshDeck } from "../src/game/cards";
import type { Card } from "../src/game/events";
import { marksOf } from "../src/scenes/sal/puppet/api";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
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
  it("the last lighter at the ante: the three original stacks stay on the felt, and the winner gets all fifteen", async () => {
    await readTheList();
    const cfg = shortBrokeConfig();
    const set = makeSystems({ config: cfg, playerByHands: false, stackedDeck: () => LOSE_H1 });
    const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems: set.systems, autoplay: false });
    const w = engine.world;
    const men = ["Donnie", "Vince", "Sal"] as const;
    const stake = cfg.game.keysMatchStacks;
    const start = cfg.game.menStartMoney / cfg.game.stackValue;
    const full = stake * men.length;
    const matches: string[] = [];
    const antes = new Set<string>();
    const atDeal = new Set<string>();
    let purchases = 0, pushes = 0;
    for (let i = 0; i < 20000 && !w.game.over; i++) {
      engine.step(1);
      if (antes.size === 0 && w.game.pending?.actor === "You" && w.game.pending.what === "ante") {
        for (const t of potOf(w.things)) antes.add(t.id);
        expect(antes.size).toBe(men.length);
        engine.setSource(scriptedSource([{ tick: w.tick + 1, presses: ["shop.buy:lighter"] }], cfg));
      }
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent") {
          expect(e).toMatchObject({ what: "lighter", to: "house", stacks: 1 });
          purchases++;
        }
        if (e.kind === "keys_offered") {
          expect(purchases).toBe(1);
          engine.setSource(scriptedSource([{ tick: w.tick + 10, moves: [{ do: "stake_keys" }] }], cfg));
        }
        if (e.kind === "keys_staked") w.hands.autoplay = true;
        if (e.kind === "keys_matched") {
          expect(e.stacks).toBe(stake - cfg.game.anteStacks);
          matches.push(e.man);
          expect(worthOf(moneyOf(w.things, e.man))).toBe(start - stake);
          expect(worthOf(potOf(w.things))).toBe(antes.size + matches.length * (stake - cfg.game.anteStacks));
        }
        if (e.kind === "deal_done") {
          expect(matches).toEqual(men);
          for (const t of potOf(w.things)) atDeal.add(t.id);
          expect(atDeal.size).toBe(full);
          for (const id of antes) expect(atDeal.has(id)).toBe(true);
        }
        if (e.kind === "pot_pushed") {
          expect(e.to).toEqual(["Donnie"]);
          expect(potOf(w.things)).toHaveLength(0);
          pushes++;
        }
      }
    }
    expect(w.game.over).toBe(true);
    expect({ purchases, pushes, inPot: atDeal.size }).toEqual({ purchases: 1, pushes: 1, inPot: full });
    const won = moneyOf(w.things, "Donnie");
    expect(won.filter(t => atDeal.has(t.id))).toHaveLength(full);
    for (const seat of men) expect(worthOf(moneyOf(w.things, seat))).toBe(start - stake + (seat === "Donnie" ? full : 0));
    expect(worthOf(moneyOf(w.things, "You"))).toBe(0);
  });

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
    const ring = w.things.list.find(t => t.kind === "keys")!;
    const home = [...ring.p];
    let tiedAt: number[] | undefined;
    let wonAt = -1;
    let returnedAt = -1;
    let staked = false;
    let left = false;
    let nightOverTick = -1;
    let overScreenTick = -1;
    let gameOverTick = -1;

    for (let i = 0; i < 40000 && !w.game.over; i++) {
      engine.step(1);
      if (tiedAt && wonAt < 0 && !w.game.happenings.some(h => h.kind === "keys_won")) {
        if (ring.owner !== null || ring.data.spot !== "pot" || ring.p.some((n, j) => n !== tiedAt![j])) {
          throw Error("A tied hand moved or returned the stake at " + w.tick);
        }
      }
      if (wonAt >= 0 && returnedAt < 0 && ring.owner === "You" && !ring.data.path && ring.asleep) {
        returnedAt = w.tick;
        expect(ring.p).toEqual(home);
        expect(ring.data.spot).toBeUndefined();
      }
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
          expect(ring).toMatchObject({ owner: null, where: "table", heldBy: null, data: { spot: "pot" } });
          tiedAt = [...ring.p];
          expect(w.game.view?.nightOver).toBe(false);
          expect(w.game.over).toBe(false);
          expect(w.ui.screen).toBe("seated");
        }
        if (h.kind === "keys_won") wonAt = w.tick;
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
    expect(wonAt).toBeGreaterThan(0);
    expect(returnedAt).toBeGreaterThan(wonAt);
    expect(returnedAt - wonAt).toBeLessThanOrEqual(config.clock.tickHz);
    expect(w.things.list.filter(t => t.kind === "keys")).toEqual([ring]);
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

  it("losing pays the cash winner but Sal takes the single staked ring on his grab before the light goes down", async () => {
    await readTheList();
    const cfg = shortBrokeConfig();
    const set = makeSystems({ config: cfg, playerByHands: false, stackedDeck: () => LOSE_H1 });
    const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems: set.systems, autoplay: true });
    const w = engine.world;
    const ring = w.things.list.find(t => t.kind === "keys")!;
    const events: string[] = [];
    let lostAt = -1, grab = -1, moved = -1, down = -1;
    let from: number[] = [];
    for (let i = 0; i < 30000 && !w.game.over; i++) {
      engine.step(1);
      for (const e of w.game.happenings) {
        if (e.kind.startsWith("keys_") || e.kind === "night_ended") events.push(e.kind);
        if (e.kind === "keys_offered") {
          w.hands.autoplay = false;
          engine.setSource(scriptedSource([{ tick: w.tick + 10, presses: ['move:{"do":"stake_keys"}'] }], cfg));
        }
        if (e.kind === "keys_staked") w.hands.autoplay = true;
        if (e.kind === "keys_lost") {
          lostAt = w.tick;
          from = [...ring.p];
          expect(w.game.happenings).toContainEqual(expect.objectContaining({ kind: "pot_pushed", to: ["Donnie"] }));
        }
      }
      if (lostAt < 0) continue;
      if (w.men.Sal.action === "take the keys" && grab < 0) {
        grab = marksOf(w.men.Sal, "Sal").find(m => m.mark === "grab")!.tick;
      }
      if (moved < 0 && ring.p.some((n, j) => Math.abs(n - from[j]!) > 1e-6)) moved = w.tick;
      if (moved >= 0 && down < 0 && ring.asleep && !ring.data.path && ring.where === "table") down = w.tick;
    }
    console.log("keys loss", { lostAt, grab, moved, down, end: w.tick, from, to: ring.p, owner: ring.owner,
      cues: w.sound.events.filter(e => e.action === "play" && e.id === "keys.handle").map(e => e.tick) });
    expect(events.filter(e => e !== "keys_matched")).toEqual(["keys_offered", "keys_staked", "keys_lost", "night_ended"]);
    expect(grab).toBeGreaterThan(lostAt);
    expect(moved).toBe(grab);
    expect(down).toBeGreaterThan(moved);
    expect(down).toBeLessThan(w.tick);
    expect(w.things.list.filter(t => t.kind === "keys")).toEqual([ring]);
    expect(ring).toMatchObject({ owner: "Sal", where: "table", heldBy: null, asleep: true });
    expect(ring.data.spot).toBeUndefined();
    expect(ring.p[2]).toBeLessThan(-0.2);
    expect(w.game.view?.player.hasKeys).toBe(false);
    expect(w.game.over).toBe(true);
    expect(w.talk.memory.nightsPlayed).toBe(1);
    expect(w.talk.memory.lastNightBust).toBe(true);
    expect(w.sound.events.filter(e => e.action === "play" && e.id === "keys.handle" && e.tick >= lostAt)
      .map(e => e.tick)).toEqual([grab]);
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

// A whole hand played to its end by scripted hands against the REAL game (src/game/system.ts), on the
// fake table of src/hands/fake-table.ts: the made-up player's decisions become a script, the hands pick
// the things up, and every move reaches the game through the move reader only. Then the same hand by
// emulated tracked hands (joints only, through the tracked-hand reader), and the rows of kit/02 that
// need the game's judgement: too few, too many, all in, out of turn.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import type { PlayerInput } from "../src/game/game";
import type { GameSetup } from "../src/game/system";
import { clearances, handsBench, underFelt, type Bench } from "../src/hands/bench";
import { playerHands, type PlayerHands, type PlayerHandsOptions } from "../src/hands/player-script";
import { trackedHands } from "../src/hands/sources/tracked";

const LONG = 60_000;
interface Played {
  bench: Bench;
  hands: PlayerHands;
  world: World;
  /** The game's happenings for the player's seat and the end of the hand, with their ticks. */
  events: { tick: number; e: GameEvent }[];
  read: { tick: number; move: PlayerInput }[];
  ended: number;
  minHands: number;
  minHead: number;
  maxUnder: number;
  poses: string[];
}
const playHand = (seed: number, o: { tracked?: boolean; game?: GameSetup; hands?: PlayerHandsOptions; each?: (w: World, p: Played) => void; until?: (p: Played) => boolean } = {}): Played => {
  const bench = handsBench({ seed, game: o.game ?? true });
  const hands = playerHands(config, bench.table.port, bench.engine.ctx.random, { ...o.hands, fingersOnly: o.tracked === true });
  const source: InputSource = o.tracked
    ? trackedHands((tick, world) => {
        const i = hands.at(tick, world);
        return { head: i.head, left: i.hands.left.joints, right: i.hands.right.joints };
      }, stillInputs(0, config))
    : hands;
  bench.engine.setSource(source);
  const p: Played = { bench, hands, world: bench.world, events: [], read: [], ended: -1, minHands: Infinity, minHead: Infinity, maxUnder: -Infinity, poses: [] };
  for (let t = 0; t < 60 * 300 && p.ended < 0 && !o.until?.(p); t++) {
    const world = bench.tick();
    for (const e of world.game.happenings) {
      p.events.push({ tick: world.tick - 1, e });
      if (e.kind === "hand_ended") p.ended = world.tick - 1;
    }
    for (const move of world.hands.moves) p.read.push({ tick: world.tick - 1, move });
    const c = clearances(world);
    p.minHands = Math.min(p.minHands, c.hands);
    p.minHead = Math.min(p.minHead, c.head);
    p.maxUnder = Math.max(p.maxUnder, underFelt(world, bench.table));
    p.poses.push(JSON.stringify([world.hands.left.wrist, world.hands.right.wrist]));
    o.each?.(world, p);
  }
  return p;
};
const sane = (p: Played) => {
  expect(p.hands.skipped).toEqual([]);
  expect(p.hands.notScripted).toEqual([]);
  expect(p.minHands).toBeGreaterThan(0);
  expect(p.minHead).toBeGreaterThan(0);
  expect(p.maxUnder * 1000).toBeLessThanOrEqual(0.001);
};
const mine = (p: Played) => p.events.filter((x) => (x.e.kind === "move" || x.e.kind === "move_refused" || x.e.kind === "ante_paid" || x.e.kind === "cards_swapped") && (x.e as { seat?: string }).seat !== "Donnie" && (x.e as { seat?: string }).seat !== "Vince" && (x.e as { seat?: string }).seat !== "Sal");
const kinds = (p: Played) => mine(p).map((x) => (x.e.kind === "move" ? `move:${x.e.move}` : x.e.kind === "move_refused" ? `refused:${x.e.reason}` : x.e.kind));

describe("a whole hand by scripted hands, against the real game", () => {
  it(
    "is played to its end: ante, bets, the draw, the showdown or a fold, each read from what the hands did",
    () => {
      const seen = new Set<string>();
      for (const seed of [2, 4, 5, 7]) {
        const p = playHand(seed);
        expect(p.ended).toBeGreaterThan(0);
        sane(p);
        // every move the game took from the player came through the reader, on that tick
        for (const x of mine(p)) if (x.e.kind === "move" || x.e.kind === "move_refused") expect(p.read.some((r) => r.tick === x.tick)).toBe(true);
        expect(kinds(p)[0]).toBe("ante_paid");
        for (const k of kinds(p)) seen.add(k);
        for (const r of p.read) seen.add(`read:${r.move.do}`);
      }
      // between them the four hands hold every kind of move
      for (const k of ["ante_paid", "move:check", "move:bet", "move:call", "move:raise", "move:fold", "cards_swapped", "refused:too_many_cards", "read:show", "read:knock", "read:push_stacks", "read:cards_past_line"]) expect([...seen]).toContain(k);
    },
    LONG,
  );

  it(
    "the same seed gives the same hand: the same happenings on the same ticks and the same poses at every tick",
    () => {
      const a = playHand(2);
      const b = playHand(2);
      expect(a.ended).toBeGreaterThan(0);
      expect(b.ended).toBe(a.ended);
      expect(b.events.map((x) => `${x.tick}:${x.e.kind}`)).toEqual(a.events.map((x) => `${x.tick}:${x.e.kind}`));
      expect(b.poses).toEqual(a.poses);
    },
    LONG,
  );

  it(
    "the same hand by emulated tracked hands (25 joints a hand, through the tracked-hand reader) ends the same way",
    () => {
      const scripted = playHand(2);
      const tracked = playHand(2, { tracked: true });
      expect(tracked.ended).toBeGreaterThan(0);
      sane(tracked);
      expect(kinds(tracked)).toEqual(kinds(scripted));
      expect(kinds(tracked)).toContain("cards_swapped");
    },
    LONG,
  );
});

describe("the rows of kit/02 the game judges, made with scripted hands", () => {
  it(
    "too few: the stacks stay past the line and it stays his turn; the rest then makes the call",
    () => {
      let after: { past: number; actor: string } | null = null;
      const p = playHand(3, {
        hands: { override: (step, view, tries) => (step.what === "turn" && view.toCallStacks >= 2 && tries === 0 ? { do: "push_stacks", stacks: 1 } : undefined) },
        each: (w) => {
          if (w.game.happenings.some((e) => e.kind === "move_refused" && e.reason === "too_few")) after = { past: w.game.view!.player.stacksPastTheLine, actor: w.game.pending!.actor };
        },
      });
      sane(p);
      expect(kinds(p)).toContain("refused:too_few");
      expect(after).toEqual({ past: 1, actor: "You" });
      const at = kinds(p).indexOf("refused:too_few");
      expect(kinds(p)[at + 1]).toBe("move:call");
      expect(p.ended).toBeGreaterThan(0);
    },
    LONG,
  );

  it(
    "too many: stacks beyond what the round allows are slid back to him",
    () => {
      let done = false;
      const p = playHand(3, {
        hands: {
          override: (step, view, tries) => {
            if (done || step.what !== "turn" || view.toCallStacks < 1 || tries > 0) return undefined;
            done = true;
            return { do: "push_stacks", stacks: view.toCallStacks + view.betStacks + 2 };
          },
        },
      });
      sane(p);
      const move = mine(p).find((x) => x.e.kind === "move" && x.e.stacksSlidBack > 0);
      expect(move && move.e.kind === "move" ? move.e.stacksSlidBack : 0).toBe(2);
      expect(p.ended).toBeGreaterThan(0);
    },
    LONG,
  );

  it(
    "all in: with less than the bet costs he pushes all he has, and it is not too few",
    () => {
      const p = playHand(5, {
        game: { numbers: (b) => ({ ...b, startTotalStacks: 2, startStacks: 2, startRolls: 0 }) },
        hands: { override: (step, view) => (step.what === "turn" && view.seats.You.stacks > 0 ? { do: "push_stacks", stacks: view.seats.You.stacks } : undefined) },
      });
      sane(p);
      expect(p.events.some((x) => x.e.kind === "player_all_in")).toBe(true);
      expect(kinds(p)).not.toContain("refused:too_few");
      expect(p.ended).toBeGreaterThan(0);
    },
    LONG,
  );

  it(
    "out of turn: a knock while a man is to act does not count",
    () => {
      let knocked = false;
      const p = playHand(4, {
        each: (w, played) => {
          const step = w.game.pending;
          if (!knocked && step && step.what === "turn" && step.actor !== "You" && played.hands.idle()) {
            knocked = true;
            played.hands.add([{ do: "knock", hand: "left" }, { do: "rest", hand: "left" }]);
          }
        },
        until: (played) => kinds(played).includes("refused:out_of_turn"),
      });
      expect(knocked).toBe(true);
      expect(kinds(p)).toContain("refused:out_of_turn");
      sane(p);
    },
    LONG,
  );
  it(
    "out of turn: a stack pushed while a man is to act does not count, and the stack goes back",
    () => {
      let pushed = false;
      let before = -1;
      let refusedAt = -1;
      const p = playHand(8, {
        each: (w, played) => {
          const step = w.game.pending;
          if (!pushed && step && step.what === "turn" && step.actor !== "You" && played.hands.idle()) {
            pushed = true;
            before = w.game.view!.seats.You.stacks;
            const stack = played.bench.table.port.playerMoney(w).filter((m) => !m.pastLine && m.units === 1)[0];
            played.hands.add([{ do: "take", hand: "left", thing: stack.id }, { do: "put", hand: "left", at: [0, 0.08] }, { do: "rest", hand: "left" }]);
          }
          if (refusedAt < 0 && w.game.happenings.some((e) => e.kind === "move_refused" && e.reason === "out_of_turn")) refusedAt = w.tick;
        },
        until: (played) => refusedAt >= 0 && played.world.tick > refusedAt + 3,
      });
      expect(pushed).toBe(true);
      expect(refusedAt).toBeGreaterThan(0);
      sane(p);
      expect(p.world.game.view!.seats.You.stacks).toBe(before);
      expect(p.bench.table.port.playerMoney(p.world).filter((m) => m.pastLine)).toEqual([]);
      expect(p.bench.table.port.playerMoney(p.world).reduce((s, m) => s + m.units, 0)).toBe(before);
    },
    LONG,
  );
});

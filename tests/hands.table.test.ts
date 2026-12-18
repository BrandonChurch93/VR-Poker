// A whole hand played to its end by scripted hands on the REAL table (src/scenes/table) against the REAL
// game (src/game/system.ts): handsSystem and movesSystem over the table's own tablePort
// (src/scenes/table/port.ts), the table's system carrying what a hand holds where the hand's grip has it. The made-up player's
// decisions become a script, the hands pick the table's own stacks and cards up, and every move reaches
// the game through the move reader only. Every tick is checked, never a sample.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import type { PlayerInput } from "../src/game/game";
import { gameNumbers } from "../src/game/numbers";
import { madeUpNightPlayer } from "../src/game/player";
import { clearances, handsBench, underFelt } from "../src/hands/bench";
import { autoplayHands, playerHands, type PlayerHands } from "../src/hands/player-script";
import { trackedHands } from "../src/hands/sources/tracked";
import { tablePort } from "../src/hands/table-port";
import { FAN_ID, FAN_PLATE_BELOW_MIDDLES_M, KNOCK, LINE, TABLE, halfOf, isPastLineOf, moneyOf, stacksWorth } from "../src/scenes/table";

const LONG = 90_000;
interface Played {
  hands: PlayerHands;
  world: World;
  events: { tick: number; e: GameEvent }[];
  read: { tick: number; move: PlayerInput }[];
  held: string[];
  ended: number;
  minHands: number;
  minHead: number;
  maxUnder: number;
  poses: string[];
}
const playHand = (seed: number, o: { tracked?: boolean; autoplay?: boolean } = {}): Played => {
  const bench = handsBench({ seed, game: true, real: true });
  const hands = playerHands(config, bench.table.port, bench.engine.ctx.random, { fingersOnly: o.tracked === true });
  const still: InputSource = { name: "still", at: (tick) => stillInputs(tick, config) };
  const source: InputSource = o.autoplay
    ? autoplayHands(hands, still)
    : o.tracked
      ? trackedHands((tick, world) => {
          const i = hands.at(tick, world);
          return { head: i.head, left: i.hands.left.joints, right: i.hands.right.joints };
        }, stillInputs(0, config))
      : hands;
  if (o.autoplay) bench.world.hands.autoplay = true;
  bench.engine.setSource(source);
  const p: Played = { hands, world: bench.world, events: [], read: [], held: [], ended: -1, minHands: Infinity, minHead: Infinity, maxUnder: -Infinity, poses: [] };
  for (let t = 0; t < 60 * 300 && p.ended < 0; t++) {
    const world = bench.tick();
    for (const e of world.game.happenings) {
      p.events.push({ tick: world.tick - 1, e });
      if (e.kind === "hand_ended") p.ended = world.tick - 1;
    }
    for (const move of world.hands.moves) p.read.push({ tick: world.tick - 1, move });
    for (const side of ["left", "right"] as const) {
      const holds = world.hands[side].holds;
      if (holds !== null && !p.held.includes(holds)) p.held.push(holds);
    }
    const c = clearances(world);
    p.minHands = Math.min(p.minHands, c.hands);
    p.minHead = Math.min(p.minHead, c.head);
    p.maxUnder = Math.max(p.maxUnder, underFelt(world, bench.table));
    p.poses.push(JSON.stringify([world.hands.left.wrist, world.hands.right.wrist]));
  }
  return p;
};
const kinds = (p: Played) =>
  p.events
    .filter(({ e }) => e.kind === "hand_ended" || e.kind === "move_refused" || ((e.kind === "move" || e.kind === "ante_paid" || e.kind === "cards_swapped" || e.kind === "hand_shown") && e.seat === "You"))
    .map(({ e }) => (e.kind === "move" ? `move:${e.move}` : e.kind === "move_refused" ? `refused:${e.reason}` : e.kind));
const sane = (p: Played) => {
  expect(p.ended, "the hand ended").toBeGreaterThan(0);
  expect(p.hands.skipped).toEqual([]);
  expect(p.hands.notScripted).toEqual([]);
  expect(p.minHands).toBeGreaterThan(0);
  expect(p.minHead).toBeGreaterThan(0);
  expect(p.maxUnder).toBeLessThanOrEqual(1e-6);
  expect(kinds(p)[0]).toBe("ante_paid");
  expect(kinds(p)[kinds(p).length - 1]).toBe("hand_ended");
  // every move the game took was read off the things: the table's own stacks and cards were in his hands
  expect(p.held.some((id) => id.startsWith("stack.You."))).toBe(true);
};

describe("the port over the real table", () => {
  it("describes the table's knock on both ports without exposing the shared physics object", () => {
    for (const real of [true, false]) {
      const bench = handsBench({ seed: 2, real });
      const rule = bench.table.port.layout(bench.world).knock;
      expect(rule).toEqual({ nearM: KNOCK.nearM, minSpeed: KNOCK.minSpeed });
      expect(rule).not.toBe(KNOCK);
      if (real) expect(Object.isFrozen(rule)).toBe(true);
    }
  });

  it("takes the line from the table's layout data, never a number of its own", () => {
    const bench = handsBench({ seed: 2, real: true });
    expect(bench.table.port.layout(bench.world).lineRadius).toBe(LINE.radius);
    expect(bench.table.port).toBe(tablePort); // the table's own port (src/scenes/table/port.ts), no fake table
    expect(bench.table.port.playerMoney(bench.world).length).toBeGreaterThan(0);
    expect(bench.table.port.playerMoney(bench.world).every((m) => !m.pastLine)).toBe(true);
  });
});

describe("what the table's owner's port answered, now answered here", () => {
  const settle = (bench: ReturnType<typeof handsBench>, n = 4) => { for (let t = 0; t < n; t++) bench.tick(); };
  it("the player's line: inside the ring, or beyond the table's centre seen from his seat (isPastLineOf of the table)", () => {
    const bench = handsBench({ seed: 2, real: true });
    settle(bench);
    const port = bench.table.port;
    const stack = moneyOf(bench.world.things, "You").filter((t) => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0];
    const lay = (x: number, z: number) => { stack.p = [x, TABLE.feltY + halfOf(stack), z]; stack.asleep = true; stack.where = "table"; };
    const mine = () => port.playerMoney(bench.world).find((m) => m.id === stack.id)!;
    lay(0, LINE.radius + 0.1); // on his side, outside the ring
    expect(mine().pastLine).toBe(false);
    expect(port.pastTheLine(bench.world).money).toEqual([]);
    lay(0, LINE.radius - 0.05); // inside the ring
    expect(mine().pastLine).toBe(true);
    lay(0.05, -(LINE.radius + 0.1)); // over the middle, on the far side of the ring: it has crossed his line too
    expect(isPastLineOf("You", [0.05, -(LINE.radius + 0.1)])).toBe(true);
    expect(mine().pastLine).toBe(true);
    expect(port.pastTheLine(bench.world).money).toEqual([{ id: stack.id, units: stacksWorth(stack) }]);
  });
  it("a thing of his still sliding on the felt, or on a path, is busy: nothing is counted until it lies still", () => {
    const bench = handsBench({ seed: 2, real: true });
    settle(bench);
    const port = bench.table.port;
    expect(port.playerThingsBusy(bench.world, "money")).toBe(false);
    const stack = moneyOf(bench.world.things, "You")[0];
    stack.asleep = false;
    expect(port.playerThingsBusy(bench.world, "money")).toBe(true);
    expect(port.playerThingsBusy(bench.world, "cards")).toBe(false);
    stack.asleep = true;
    stack.data.path = true;
    expect(port.playerThingsBusy(bench.world, "money")).toBe(true);
    stack.data.path = false;
    expect(port.playerThingsBusy(bench.world, "money")).toBe(false);
  });
  it("the fan's plate lies below the cards' middles by the table's own number", () => {
    expect(FAN_PLATE_BELOW_MIDDLES_M).toBeGreaterThan(0);
    const bench = handsBench({ seed: 4, game: true, real: true });
    bench.engine.setSource(playerHands(config, bench.table.port, bench.engine.ctx.random));
    // until the five lie dealt in his row, at rest, before a hand takes them
    const row = () => tablePort.playerCards(bench.world).filter((k) => k.inFan && k.onFelt && k.atRest && k.heldBy === null);
    for (let t = 0; t < 3000 && row().length < 5; t++) bench.tick();
    const cards = row();
    expect(cards.length).toBe(5);
    const fan = tablePort.shape(bench.world, FAN_ID)!;
    const mid = cards.map((k) => tablePort.shape(bench.world, k.id)!.p).reduce((s, p) => [s[0] + p[0] / 5, s[1] + p[1] / 5, s[2] + p[2] / 5], [0, 0, 0]);
    expect(Math.hypot(fan.p[0] - mid[0], fan.p[1] - mid[1], fan.p[2] - mid[2])).toBeCloseTo(FAN_PLATE_BELOW_MIDDLES_M, 6);
  });
  it("both ports give a fan pull the card's half length, not its half width", () => {
    const real = handsBench({ seed: 4, game: true, real: true });
    real.engine.setSource(playerHands(config, real.table.port, real.engine.ctx.random));
    const row = () => real.table.port.playerCards(real.world).filter(k => k.inFan && k.onFelt && k.atRest);
    for (let t = 0; t < 3000 && row().length < 5; t++) real.tick();
    expect(row()).toHaveLength(5);
    const fake = handsBench({ seed: 4 });
    fake.table.dealRow(fake.world);
    const cards = fake.table.port.playerCards(fake.world);
    expect(cards).toHaveLength(5);
    for (const card of row()) {
      const actual = real.table.port.shape(real.world, card.id)!;
      const mate = cards.find(k => k.place === card.place)!;
      const fixture = fake.table.port.shape(fake.world, mate.id)!;
      expect(actual.halfLength).toBeGreaterThan(actual.radius);
      expect(fixture.halfLength).toBe(actual.halfLength);
    }
  });
});

describe("a whole hand by scripted hands on the real table, against the real game", () => {
  it("seed 2: ante, bet, three cards swapped (the new ones picked up off his row), check by a knock, show: to hand_ended", () => {
    const p = playHand(2);
    sane(p);
    expect(kinds(p)).toEqual(["ante_paid", "move:bet", "cards_swapped", "move:check", "hand_shown", "hand_ended"]);
    expect(p.held).toContain("fan.You");
    expect(p.held.filter((id) => id.startsWith("card.")).length).toBe(3);
    expect(p.read.map((r) => r.move.do)).toContain("knock");
    expect(p.read.map((r) => r.move.do)).toContain("show");
  }, LONG);
  it("seed 4: check, then a fold (the whole fan laid past the line): to hand_ended", () => {
    const p = playHand(4);
    sane(p);
    expect(kinds(p)).toContain("move:check");
    expect(kinds(p)).toContain("move:fold");
  }, LONG);
  it("seed 5: calls and a raise: to hand_ended", () => {
    const p = playHand(5);
    sane(p);
    expect(kinds(p)).toContain("move:call");
    expect(kinds(p)).toContain("move:raise");
    expect(kinds(p)).toContain("cards_swapped");
  }, LONG);
  it("seed 7: four cards slid over are refused and stay where they lie; he takes one back and the three count: to hand_ended", () => {
    const p = playHand(7);
    sane(p);
    const k = kinds(p);
    expect(k).toContain("refused:too_many_cards");
    expect(k.indexOf("cards_swapped")).toBeGreaterThan(k.indexOf("refused:too_many_cards"));
    const told = p.read.filter((r) => r.move.do === "cards_past_line").map((r) => (r.move.do === "cards_past_line" ? r.move.cards.length : 0));
    expect(told).toEqual([4, 3]);
  }, LONG);
  it("the same seed gives the same poses at every tick and the same hand", () => {
    const a = playHand(4);
    const b = playHand(4);
    expect(b.ended).toBe(a.ended);
    expect(b.poses).toEqual(a.poses);
    expect(b.read).toEqual(a.read);
  }, LONG);
  it("the same hand by emulated tracked hands (25 joints a hand, through the tracked-hand reader) ends the same way", () => {
    const scripted = playHand(2);
    const tracked = playHand(2, { tracked: true });
    sane(tracked);
    expect(kinds(tracked)).toEqual(kinds(scripted));
  }, LONG);
  it("with world.hands.autoplay on, autoplayHands plays the hand over any other source; off, the other source is passed through", () => {
    const p = playHand(4, { autoplay: true });
    sane(p);
    expect(kinds(p)).toEqual(kinds(playHand(4)));
    // off: tick for tick what the other source alone gives
    const other: InputSource = { name: "still", at: (tick) => stillInputs(tick, config) };
    const withOff = handsBench({ seed: 4, game: true, real: true });
    withOff.engine.setSource(autoplayHands(playerHands(config, withOff.table.port, withOff.engine.ctx.random), other));
    const alone = handsBench({ seed: 4, game: true, real: true });
    alone.engine.setSource(other);
    for (let t = 0; t < 900; t++) {
      const a = withOff.tick();
      const b = alone.tick();
      expect(JSON.stringify([a.hands.left, a.hands.right, a.hands.moves])).toBe(JSON.stringify([b.hands.left, b.hands.right, b.hands.moves]));
    }
    expect(withOff.world.hands.left.holds).toBeNull();
  }, LONG);
});

describe("moves named by a script beside the reader (a press \"move:...\"), the hands at rest", () => {
  // The made-up player's moves handed on by name, as the page's keys and a script of move: rows do. The
  // table turns his cards face up for the game at the show; no hand of his did.
  const playByName = (seed: number) => {
    const bench = handsBench({ seed, game: true, real: true });
    const n = gameNumbers(config);
    const player = madeUpNightPlayer(bench.engine.ctx.random, n);
    let step = -1;
    let sayAt = -1;
    let say: PlayerInput | null = null;
    const named: { tick: number; move: PlayerInput }[] = [];
    bench.engine.setSource({
      name: "still",
      at: (tick, world) => {
        const inputs = stillInputs(tick, config);
        const game = world.game;
        if (game.pending && game.view && !game.view.nightOver && game.pending.actor === "You" && game.stepNumber !== step) {
          step = game.stepNumber;
          const made = player.plan(game.pending, game.view, 0);
          say = made.input === "keep_keys" ? null : made.input;
          sayAt = tick + Math.max(1, Math.round(made.waitSeconds * config.clock.tickHz));
        }
        if (say !== null && tick >= sayAt) {
          named.push({ tick, move: say });
          const presses = [`move:${JSON.stringify(say)}`];
          say = null;
          return { ...inputs, presses };
        }
        return inputs;
      },
    });
    const told: { tick: number; move: PlayerInput }[] = [];
    const refused: { tick: number; reason: string }[] = [];
    let ended = -1;
    let shown = -1;
    // on past the end of the hand, for the commit time and more: a second telling would come then
    for (let t = 0; t < 60 * 300 && (ended < 0 || bench.world.tick < Math.max(ended, shown) + 4 * 72); t++) {
      const world = bench.tick();
      for (const move of world.hands.moves) told.push({ tick: world.tick - 1, move });
      for (const e of world.game.happenings) {
        if (e.kind === "move_refused") refused.push({ tick: world.tick - 1, reason: e.reason });
        if (e.kind === "hand_shown" && e.seat === "You") shown = world.tick - 1;
        if (e.kind === "hand_ended" && ended < 0) ended = world.tick - 1;
      }
    }
    return { named, told, refused, ended, shown };
  };
  it("seed 2: the reader hands each named move on once and tells no show of its own from the cards the table turned", () => {
    const p = playByName(2);
    expect(p.ended).toBeGreaterThan(0);
    expect(p.shown).toBeGreaterThan(0);
    expect(p.named.filter((m) => m.move.do === "show")).toHaveLength(1);
    // told: exactly what was named, on the ticks it was named
    expect(p.told).toEqual(p.named);
    expect(p.refused).toEqual([]);
  }, LONG);
});

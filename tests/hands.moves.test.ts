// Every move of kit/02 "How the player makes a move", made by scripted hands and by emulated tracked
// hands (the same script, but only the 25 joints reach the hands system, through the tracked-hand reader).
// Read at every tick from what the things and the hands did. The mouse hands have tests/hands.mouse.test.ts;
// the rows that need the game's judgement (too few, too many, all in, out of turn) are in tests/hands.player.test.ts.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { stillInputs, type InputSource, type World } from "../src/core/world";
import type { PlayerInput } from "../src/game/game";
import { clearances, handsBench, underFelt, type Bench } from "../src/hands/bench";
import { dot, norm, sub } from "../src/hands/math";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { trackedHands } from "../src/hands/sources/tracked";
import { HAND, handPoints } from "../src/hands/skeleton";
import { moreOf } from "../src/hands/system";
import { handsTuning } from "../src/hands/tuning";

const hz = config.clock.tickHz;
const commitTicks = Math.round(config.game.commitSeconds * hz);
type Kind = "scripted" | "emulated tracked";
interface Run {
  bench: Bench;
  moves: { tick: number; move: PlayerInput }[];
  presses: { tick: number; name: string }[];
  /** The tick each hand last let go of anything. */
  letGo: number;
  minHands: number;
  minHead: number;
  maxUnder: number;
  skipped: string[];
  world: World;
}
const play = (kind: Kind, setup: (b: Bench) => void, script: ScriptStep[], seed = 5, each?: (w: World, b: Bench) => void): Run => {
  const bench = handsBench({ seed });
  setup(bench);
  const scripted = scriptedHands(config, bench.table.port, createRandom(seed), script, { fingersOnly: kind === "emulated tracked" });
  const source: InputSource =
    kind === "scripted"
      ? scripted
      : trackedHands((tick, world) => {
          const i = scripted.at(tick, world);
          return { head: i.head, left: i.hands.left.joints, right: i.hands.right.joints };
        }, stillInputs(0, config));
  bench.engine.setSource(source);
  const run: Run = { bench, moves: [], presses: [], letGo: -1, minHands: Infinity, minHead: Infinity, maxUnder: -Infinity, skipped: scripted.skipped, world: bench.world };
  let after = 0;
  let held = false;
  for (let t = 0; t < 6000 && after < commitTicks + 30; t++) {
    const world = bench.tick();
    if (scripted.idle()) after++;
    for (const move of world.hands.moves) run.moves.push({ tick: world.tick - 1, move });
    for (const name of world.hands.presses) run.presses.push({ tick: world.tick - 1, name });
    const holding = world.hands.left.holds !== null || world.hands.right.holds !== null;
    if (held && !holding) run.letGo = world.tick - 1;
    held = holding;
    const c = clearances(world);
    run.minHands = Math.min(run.minHands, c.hands);
    run.minHead = Math.min(run.minHead, c.head);
    run.maxUnder = Math.max(run.maxUnder, underFelt(world, bench.table));
    each?.(world, bench);
  }
  return run;
};
const sane = (run: Run) => {
  expect(run.skipped).toEqual([]);
  expect(run.minHands).toBeGreaterThan(0);
  expect(run.minHead).toBeGreaterThan(0);
  expect(run.maxUnder * 1000).toBeLessThanOrEqual(0.001);
};
const money = (b: Bench) => b.table.setMoney(b.world, 8);
const cards = (b: Bench) => b.table.dealRow(b.world);
const stage = (b: Bench, s: string) => void (b.world.game.view = { stage: s } as unknown as World["game"]["view"]);
const stackId = (n: number) => `stack.You.${n}`;
const pushes = (run: Run) => run.moves.filter((m) => m.move.do === "push_stacks");

for (const kind of ["scripted", "emulated tracked"] as Kind[]) {
  describe(`the moves of kit/02, by ${kind} hands`, () => {
    it("ante: one stack past the line is push_stacks 1, once, after the commit wait", () => {
      const run = play(kind, money, [{ do: "take", hand: "left", thing: stackId(1) }, { do: "put", hand: "left", at: [-0.03, 0.08] }, { do: "rest", hand: "left" }]);
      sane(run);
      expect(run.moves.map((m) => m.move)).toEqual([{ do: "push_stacks", stacks: 1 }]);
      expect(run.moves[0].tick - run.letGo).toBeGreaterThanOrEqual(commitTicks);
      expect(run.moves[0].tick - run.letGo).toBeLessThanOrEqual(commitTicks + 3);
    });

    it("bet, call, raise: stacks pushed one after another are counted together at the commit", () => {
      const run = play(kind, money, [
        { do: "take", hand: "left", thing: stackId(1) },
        { do: "put", hand: "left", at: [-0.03, 0.08] },
        { do: "take", hand: "left", thing: stackId(2) },
        { do: "put", hand: "left", at: [0.03, 0.08] },
        { do: "take", hand: "left", thing: stackId(3) },
        { do: "put", hand: "left", at: [0, 0.03] },
        { do: "rest", hand: "left" },
      ]);
      sane(run);
      expect(run.moves.map((m) => m.move)).toEqual([{ do: "push_stacks", stacks: 3 }]);
      expect(run.moves[0].tick - run.letGo).toBeGreaterThanOrEqual(commitTicks);
    });

    it("a roll counts as game.rollValue / game.stackValue stacks", () => {
      const run = play(kind, (b) => b.table.put(b.world, "roll", -0.3, 0.3, { units: 5 }, "You"), [{ do: "take", hand: "left", thing: "roll.You.1" }, { do: "put", hand: "left", at: [0, 0.06] }, { do: "rest", hand: "left" }]);
      sane(run);
      expect(run.moves.map((m) => m.move)).toEqual([{ do: "push_stacks", stacks: config.game.rollValue / config.game.stackValue }]);
    });

    it("a fumble is not a bet: let go past the line and taken back inside game.commitSeconds", () => {
      const run = play(kind, money, [
        { do: "take", hand: "left", thing: stackId(1) },
        { do: "put", hand: "left", at: [-0.03, 0.08] },
        { do: "take", hand: "left", thing: stackId(1) },
        { do: "put", hand: "left", at: [-0.3, 0.42] },
        { do: "rest", hand: "left" },
      ]);
      sane(run);
      expect(run.moves).toEqual([]);
    });

    it("a fumble then the real thing: dropped, taken again, put down: one bet, counted from the last let-go", () => {
      const run = play(kind, money, [
        { do: "take", hand: "left", thing: stackId(1) },
        { do: "put", hand: "left", at: [-0.03, 0.08] },
        { do: "take", hand: "left", thing: stackId(1) },
        { do: "put", hand: "left", at: [0.04, 0.05] },
        { do: "rest", hand: "left" },
      ]);
      sane(run);
      expect(run.moves.map((m) => m.move)).toEqual([{ do: "push_stacks", stacks: 1 }]);
      expect(run.moves[0].tick - run.letGo).toBeGreaterThanOrEqual(commitTicks);
    });

    it("check: a knock on the felt commits on the tick the hand has come up again (ruling B376), not on the strike", () => {
      let struck = -1;
      let lifted = -1;
      const run = play(kind, money, [{ do: "knock", hand: "left" }, { do: "rest", hand: "left" }], 5, (w) => {
        if (moreOf(w).knocks.length && struck < 0) struck = w.tick - 1;
        else if (struck >= 0 && lifted < 0) {
          // the tracked hand itself, not the clay hand that stopped on the felt: its lowest knuckle or fingertip 2 cm up
          const pts = handPoints("left", moreOf(w).left.real, w.hands.left.pinch, w.hands.left.curl);
          const low = Math.min(...[...pts.tips.slice(1), ...pts.knuckles].map((p) => p[1])) - HAND.tipRadius - config.seat.tableHeightM;
          if (low >= handsTuning.tapLiftM) lifted = w.tick - 1;
        }
      });
      sane(run);
      expect(run.moves.map((m) => m.move)).toEqual([{ do: "knock" }]);
      expect(struck).toBeGreaterThanOrEqual(0);
      expect(lifted, "the hand came up after the strike").toBeGreaterThan(struck);
      expect(lifted - struck, "within the time a tap has to come up").toBeLessThanOrEqual(Math.round(handsTuning.tapLiftSeconds * config.clock.tickHz));
      expect(run.moves[0].tick).toBe(lifted);
    });

    it("look: the row of five comes up as one fan, faces to the player, and that is no move", () => {
      let facing = -Infinity;
      const run = play(kind, cards, [{ do: "take", hand: "right", thing: "fan.You" }, { do: "look", hand: "right" }, { do: "wait", seconds: 1.5 }], 5, (w, b) => {
        const mine = b.table.port.playerCards(w);
        if (w.hands.right.holds === "fan.You" && mine.length === 5) facing = Math.min(...mine.map((c) => dot(c.faceNormal, norm(sub(w.hands.head.p, b.table.port.shape(w, c.id)!.p)))));
      });
      sane(run);
      expect(run.world.hands.right.holds).toBe("fan.You");
      expect(run.world.hands.right.grip).toBe("pinch");
      expect(facing).toBeGreaterThan(0.7);
      expect(run.moves).toEqual([]);
    });

    it("fold: the cards laid face down past the line are cards_past_line with all five", () => {
      const run = play(kind, cards, [{ do: "take", hand: "right", thing: "fan.You" }, { do: "look", hand: "right" }, { do: "put", hand: "right", at: [0, 0.08] }, { do: "rest", hand: "right" }]);
      sane(run);
      expect(run.moves.map((m) => m.move)).toEqual([{ do: "cards_past_line", cards: [0, 1, 2, 3, 4] }]);
      expect(run.moves[0].tick - run.letGo).toBeGreaterThanOrEqual(commitTicks);
    });

    it("fold: the cards tossed past the line count the same", () => {
      const run = play(kind, cards, [{ do: "take", hand: "right", thing: "fan.You" }, { do: "look", hand: "right" }, { do: "toss", hand: "right", toward: [0, 0.02] }, { do: "rest", hand: "right" }]);
      sane(run);
      expect(run.moves.map((m) => m.move)).toEqual([{ do: "cards_past_line", cards: [0, 1, 2, 3, 4] }]);
    });

    it("draw: single cards pinched out of the fan and slid face down past the line are cards_past_line with their places", () => {
      const run = play(kind, cards, [
        { do: "take", hand: "right", thing: "fan.You" },
        { do: "look", hand: "right" },
        { do: "pull", hand: "left", card: 1 },
        { do: "put", hand: "left", at: [-0.05, 0.08] },
        { do: "pull", hand: "left", card: 3 },
        { do: "put", hand: "left", at: [0.04, 0.08] },
        { do: "rest", hand: "left" },
      ]);
      sane(run);
      expect(run.moves.map((m) => m.move)).toEqual([{ do: "cards_past_line", cards: [1, 3] }]);
      expect(run.bench.table.port.playerCards(run.world).filter((c) => c.inFan).map((c) => c.place)).toEqual([0, 2, 4]);
      expect(run.world.hands.right.holds).toBe("fan.You");
    });

    it("draw, keeping all five: a knock with the free hand while the other holds the fan", () => {
      const run = play(kind, cards, [{ do: "take", hand: "right", thing: "fan.You" }, { do: "look", hand: "right" }, { do: "knock", hand: "left" }, { do: "rest", hand: "left" }]);
      sane(run);
      expect(run.moves.map((m) => m.move)).toEqual([{ do: "knock" }]);
    });

    it("show down: the fan turned to face the men is show (and the men saw his cards)", () => {
      const run = play(kind, (b) => (cards(b), stage(b, "showdown")), [{ do: "take", hand: "right", thing: "fan.You" }, { do: "look", hand: "right" }, { do: "show", hand: "right", seconds: config.game.commitSeconds + 0.5 }, { do: "look", hand: "right" }]);
      sane(run);
      expect(run.moves.filter((m) => m.move.do === "show")).toHaveLength(1);
      expect(run.moves.some((m) => m.move.do === "show_cards_to" && m.move.men.includes("Sal"))).toBe(true);
    });

    it("in a betting round the same turn of the fan is only show_cards_to, never show", () => {
      const run = play(kind, (b) => (cards(b), stage(b, "before_draw")), [{ do: "take", hand: "right", thing: "fan.You" }, { do: "look", hand: "right" }, { do: "show", hand: "right", seconds: config.game.commitSeconds + 0.5 }, { do: "look", hand: "right" }]);
      sane(run);
      expect(run.moves.map((m) => m.move.do)).toEqual(["show_cards_to"]);
    });

    it("show down: the cards laid face up on the felt are show", () => {
      const run = play(kind, cards, [{ do: "take", hand: "right", thing: "fan.You" }, { do: "look", hand: "right" }, { do: "put", hand: "right", at: [0, 0.3], face: "up" }, { do: "rest", hand: "right" }]);
      sane(run);
      expect(run.moves.map((m) => m.move)).toEqual([{ do: "show" }]);
      expect(run.bench.table.port.playerCards(run.world).every((c) => c.faceUp && c.onFelt)).toBe(true);
    });

    it("the keys put past the line are stake_keys", () => {
      const run = play(kind, (b) => b.table.put(b.world, "keys", 0.28, 0.42, {}, "You"), [{ do: "take", hand: "right", thing: "keys.You.1" }, { do: "put", hand: "right", at: [0.02, 0.05] }, { do: "rest", hand: "right" }]);
      sane(run);
      expect(run.moves.map((m) => m.move)).toEqual([{ do: "stake_keys" }]);
    });

    it("takes too long: hands at rest make no move, however long", () => {
      const run = play(kind, (b) => (money(b), cards(b)), [{ do: "wait", seconds: config.game.turnNudgeSeconds[2] + 2 }]);
      sane(run);
      expect(run.moves).toEqual([]);
      expect(run.presses).toEqual([]);
    });

    it("the watch: raising it shows it; a fingertip opens the help; the two items want a press held for a second", () => {
      let up = 0;
      const run = play(
        kind,
        money,
        [
          { do: "watch", up: true },
          { do: "press", item: "watch", seconds: 0.2 },
          { do: "press", item: "seat", seconds: 0.5 },
          { do: "press", item: "seat", seconds: 1.2 },
          { do: "press", item: "leave", seconds: 1.2 },
          { do: "rest", hand: "right" },
          { do: "watch", up: false },
        ],
        5,
        (w) => {
          if (moreOf(w).watch.up) up++;
          // the help is the ui's: this test opens it the tick after the watch is pressed, as src/ui will
          if (w.hands.presses.includes("watch.help")) w.ui.helpOpen = !w.ui.helpOpen;
        },
      );
      sane(run);
      expect(up).toBeGreaterThan(60);
      expect(moreOf(run.world).watch.up).toBe(false);
      expect(run.presses.map((p) => p.name)).toEqual(["watch.help", "watch.seat", "watch.leave"]);
      expect(run.moves.map((m) => m.move)).toEqual([{ do: "leave" }]);
      expect(pushes(run)).toEqual([]);
    });
  });
}

describe("determinism of the scripted hands", () => {
  const script: ScriptStep[] = [
    { do: "take", hand: "left", thing: "stack.You.1" },
    { do: "put", hand: "left", at: [-0.03, 0.08] },
    { do: "take", hand: "right", thing: "fan.You" },
    { do: "look", hand: "right" },
    { do: "knock", hand: "left" },
    { do: "rest", hand: "left" },
  ];
  const poses = (seed: number) => {
    const out: string[] = [];
    play("scripted", (b) => (money(b), cards(b)), script, seed, (w) => out.push(JSON.stringify([w.hands.left, w.hands.right, w.hands.head])));
    return out;
  };
  it("the same seed and script give the same poses at every tick", () => {
    const a = poses(21);
    const b = poses(21);
    expect(a.length).toBeGreaterThan(200);
    expect(b).toEqual(a);
  });
  it("another seed gives another reach: no two reaches alike", () => {
    const a = poses(21);
    const b = poses(22);
    expect(a.some((line, i) => line !== b[i])).toBe(true);
  });
});

// THE SEVEN STORY LINES WHOSE `act` IS A PHYSICAL THING OF THE POKER (the lead's B8146, B8152, B8172): A9.13 the
// laydown, A12.04 the jacket, B5.01 the extra returned, B8.01 face down, B9.07 the hand, C10.05 the catching,
// E5.04 the covering (script/moments.json). Each is read on the path that sets it off, on past the line's first
// word to what the hands and the things on the table do. Every reading is in ticks or in the order of the
// night's own list; nothing waits on wall time. A row marked todo names what no code of this tree does yet.
//
// B5.01 ("he slides the extra back"), on the real engine and the real systems (the game, the table, the men, the
// talk), the night played by the scripted hands:
//   THE STACKS: at one turn before the draw with no bet to call the hands push three stacks more than the bet.
//   THE ROLL: no move of the test's; the made-up player's own hands push a roll where the round takes less.
// MEASURED before the mend (stage 4e787c8223): the table took the bet where it lay, left his other three past
// his line and sent three MORE from the pot to his pile: his money on the table 15 stacks against the game's 12,
// the pot three short; with the roll (seed 3) the table's You 4 stacks against the game's 2, the pot 24 for 26.
// Sal started no action. After: the money on the table is the game's count, and his hand goes with the stacks.
import { beforeAll, describe, expect, test } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { playerHands } from "../src/hands/player-script";
import { tablePort } from "../src/hands/table-port";
import { isPastTheLine, moneyOf, potOf, stacksWorth } from "../src/scenes/table/money";

const clock = clockNumbers(config);
/** Ticks between two steps of a man's body. */
const K = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz));
const EXTRA = 3;
/** Ticks read after the move. MEASURED: the line B5.01 starts 160 ticks after it here (84 to 326 in nights of the game and the talk alone, seeds 1 to 6). */
const AFTER = 420;
/** Ticks after the move by which what is slid back lies at rest. MEASURED 37 to 43. */
const REST_BY = 120;

type Of<T extends GameEvent["kind"]> = Extract<GameEvent, { kind: T }>;
interface SalAt { action: string; args: (string | number)[]; since: number; until: number }
interface Money { you: number; pot: number; all: number; gameYou: number; gamePot: number; pastLine: number }
interface OverBet {
  seed: number;
  move: Of<"move">;
  tick: number;
  rollBroken: boolean;
  /** The game's other happenings from the move's tick on, by ticks after it. */
  heard: { at: number; kind: string }[];
  /** Sal's actions from the one he was in at the move on. */
  sal: SalAt[];
  /** What went back under the dealer's name, on each tick after the move: where it is and whose. */
  back: Map<number, { id: string; owner: string | null; p: readonly number[]; seat: unknown; pastLine: boolean }[]>;
  lines: { at: number; id: string; speaker: string }[];
  /** The money on the table against the game's count: the tick before the push was read, and REST_BY ticks after. */
  before: Money;
  after: Money;
  /** The player's moves before it in the same night that pushed no more than the round takes: what went back and whether Sal slid, in the CALM ticks after each. */
  calm: Calm[];
}
interface Calm { tick: number; move: string; back: number; salSlide: boolean }
/** Ticks read after a move that pushed nothing too many. */
const CALM = 60;

const overBet = (seed: number, round: "before_draw" | "after_draw" | null): OverBet | null => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed, systems });
  const world = engine.world as World;
  let done = false;
  engine.setSource(
    playerHands(config, tablePort, engine.ctx.random, {
      override: (step, view, tries) => {
        if (round === null || done || tries > 0 || step.what !== "turn" || view.round !== round || view.handNumber < 2 || view.toCallStacks !== 0) return undefined;
        done = true;
        return { do: "push_stacks", stacks: view.betStacks + EXTRA };
      },
    }),
  );
  const things = () => world.things.list as Thing[];
  const sum = (list: Thing[]) => list.reduce((a, t) => a + stacksWorth(t), 0);
  const money = (): Money => {
    const view = world.game.view!;
    const everyone = (["You", "Sal", "Vince", "Donnie"] as const).reduce((a, s) => a + sum(moneyOf(world.things, s)), 0);
    return { you: sum(moneyOf(world.things, "You")), pot: sum(potOf(world.things)), all: everyone + sum(potOf(world.things)), gameYou: view.seats.You.stacks, gamePot: view.potStacks, pastLine: moneyOf(world.things, "You").filter((t) => isPastTheLine([t.p[0], t.p[2]])).length };
  };
  const salNow = (): SalAt => ({ action: world.men.Sal.action, args: [...world.men.Sal.args], since: world.men.Sal.actionSince, until: world.men.Sal.actionUntil });
  let out: OverBet | null = null;
  let was: Money | null = null;
  const calm: Calm[] = [];
  for (let i = 0; i < 60_000 && !world.game.over; i++) {
    if (!out && world.game.view) was = money();
    engine.step(1);
    const tick = world.tick;
    for (const e of world.game.happenings as GameEvent[]) {
      if (!out && e.kind === "move" && e.seat === "You" && e.stacksSlidBack > 0) {
        out = { seed, move: e, tick, rollBroken: (world.game.happenings as GameEvent[]).some((x) => x.kind === "roll_broken"), heard: [], sal: [], back: new Map(), lines: [], before: was!, after: was!, calm };
      } else if (out && e.kind !== "line_said") out.heard.push({ at: tick - out.tick, kind: e.kind });
      else if (!out && e.kind === "move" && e.seat === "You" && e.stacksSlidBack === 0) calm.push({ tick, move: e.move, back: 0, salSlide: false });
    }
    for (const c of calm) {
      if (tick - c.tick > CALM) continue;
      c.back = Math.max(c.back, things().filter((t) => t.data.mvKind === "take_back" && Number(t.data.mvFirst) === c.tick && t.owner === "You").length);
      if (world.men.Sal.action === "slide stacks back" && world.men.Sal.actionSince >= c.tick) c.salSlide = true;
    }
    if (!out) continue;
    const at = tick - out.tick;
    const last = out.sal[out.sal.length - 1];
    if (!last || last.since !== world.men.Sal.actionSince || last.action !== world.men.Sal.action) out.sal.push(salNow());
    for (const l of world.talk.started) out.lines.push({ at, id: l.lineId, speaker: l.speaker });
    const moveTick = out.tick;
    out.back.set(at, things().filter((t) => (t.kind === "stack" || t.kind === "roll") && t.data.mvKind === "take_back" && Number(t.data.mvFirst) === moveTick).map((t) => ({ id: t.id, owner: t.owner, p: [...t.p], seat: t.data.mvSeat, pastLine: isPastTheLine([t.p[0], t.p[2]]) })));
    if (at === REST_BY) out.after = money();
    if (at === AFTER) break;
  }
  return out;
};

const STACKS = [1, 2, 4];
const ROLL = [5, 3];
/** The same push of the hands at a turn AFTER the draw. */
const LATE = [1];
const got = new Map<string, OverBet | null>();
beforeAll(() => {
  for (const seed of STACKS) got.set(`stacks ${seed}`, overBet(seed, "before_draw"));
  for (const seed of ROLL) got.set(`roll ${seed}`, overBet(seed, null));
  for (const seed of LATE) got.set(`late ${seed}`, overBet(seed, "after_draw"));
}, 420_000);
const stacks = () => STACKS.map((seed) => ({ seed, o: got.get(`stacks ${seed}`)! }));
const rolls = () => ROLL.map((seed) => ({ seed, o: got.get(`roll ${seed}`)! }));
const lates = () => LATE.map((seed) => ({ seed, o: got.get(`late ${seed}`)! }));
const all = () => [...stacks().map((x) => ({ ...x, how: "stacks" })), ...rolls().map((x) => ({ ...x, how: "roll" }))];

describe("B5.01 (Sal, B5.m01): the player pushes more than the round allows", () => {
  test("the game: the move is the round's amount, the rest is named slid back on the move itself; no stacks_returned and no refusal follows", () => {
    for (const { seed, o, how } of all()) {
      expect(o, `${how}, seed ${seed}: the over bet was made`).not.toBeNull();
      expect(o.move.stacksSlidBack, `${how}, seed ${seed}`).toBeGreaterThan(0);
      const near = o.heard.filter((h) => h.at <= 60).map((h) => h.kind);
      expect(near, `${how}, seed ${seed}`).not.toContain("stacks_returned");
      expect(near, `${how}, seed ${seed}`).not.toContain("move_refused");
      console.log(`MEASURED ${how}, seed ${seed}: hand ${o.move.hand}, tick ${o.tick}, ${o.move.round}: ${o.move.move} ${o.move.stacks}, slid back ${o.move.stacksSlidBack}${o.rollBroken ? ", a roll broken on the same tick" : ""}`);
    }
    for (const { seed, o } of stacks()) expect([o.move.move, o.move.round, o.move.stacksSlidBack, o.rollBroken], `seed ${seed}`).toEqual(["bet", "before_draw", EXTRA, false]);
    for (const { seed, o } of rolls()) expect(o.rollBroken, `seed ${seed}: the roll was broken on the move's tick`).toBe(true);
  });

  test("the money is kept: on the table the player has what the game says he has, the pot what the game says is in it, and none is made or lost", () => {
    for (const { seed, o, how } of all()) {
      console.log(`MEASURED ${how}, seed ${seed}: before the move the table's You ${o.before.you} / pot ${o.before.pot} / all ${o.before.all} (the game's You ${o.before.gameYou}, pot ${o.before.gamePot}); ${REST_BY} ticks after: You ${o.after.you} / pot ${o.after.pot} / all ${o.after.all} (the game's You ${o.after.gameYou}, pot ${o.after.gamePot}); his money past the line ${o.after.pastLine}`);
      expect(o.after.all, `${how}, seed ${seed}: all the money on the table`).toBe(o.before.all);
      expect(o.after.you, `${how}, seed ${seed}: the player's money on the table against the game's count`).toBe(o.after.gameYou);
      expect(o.after.pastLine, `${how}, seed ${seed}: money of his left lying past the line`).toBe(0);
    }
    // The pot against the game's: read where no man has moved in the ticks between (his stacks are on their way then).
    for (const { seed, o, how } of all()) {
      const menMoved = o.heard.some((h) => h.at <= REST_BY && (h.kind === "move" || h.kind === "keys_matched" || h.kind === "man_tops_up"));
      if (!menMoved) expect(o.after.pot, `${how}, seed ${seed}: the pot on the table against the game's`).toBe(o.after.gamePot);
    }
  });

  test("the stacks: the three he pushed too many go back from where they lie to his pile, under the dealer's name, from the move's tick; none of the pot's goes", () => {
    for (const { seed, o } of stacks()) {
      const first = o.back.get(1)!;
      expect(first.length, `seed ${seed}: pieces stamped take_back on the move`).toBe(EXTRA);
      for (const s of first) {
        expect(s.seat, `seed ${seed} ${s.id}: whose hand`).toBe(config.game.dealer);
        expect(s.owner, `seed ${seed} ${s.id}: whose money`).toBe("You");
        expect(s.id.startsWith("stack.You."), `seed ${seed} ${s.id}: one of his own`).toBe(true);
        expect(s.pastLine, `seed ${seed} ${s.id}: it starts past the line`).toBe(true);
      }
      const end = o.back.get(AFTER)!;
      let rest = 0;
      for (const s of end) {
        expect(s.pastLine, `seed ${seed} ${s.id}: past the line at the end`).toBe(false);
        let at = AFTER;
        while (at > 1 && (o.back.get(at - 1) ?? []).some((b) => b.id === s.id && Math.hypot(b.p[0] - s.p[0], b.p[1] - s.p[1], b.p[2] - s.p[2]) < 1e-6)) at--;
        rest = Math.max(rest, at);
      }
      console.log(`MEASURED stacks, seed ${seed}: ${first.map((s) => s.id).join(", ")} at rest ${rest} ticks after the move`);
      expect(rest, `seed ${seed}: ticks to rest`).toBeLessThanOrEqual(REST_BY);
    }
  });

  test("the roll: its change is in his pile by the dealer's breaking it; nothing is slid back a second time", () => {
    for (const { seed, o } of rolls()) {
      const sent = o.back.get(1)!;
      console.log(`MEASURED roll, seed ${seed}: pieces stamped take_back on the move ${sent.length}; Sal: ${o.sal.slice(0, 3).map((s) => `+${s.since - o.tick} ${s.action}`).join(", ")}`);
      expect(sent.filter((s) => !s.id.startsWith("stack.You.") && !s.id.startsWith("roll.You.")).length, `seed ${seed}: pieces of the pot's sent to him`).toBe(0);
      expect(o.sal.some((s) => s.action === "break a roll" && s.since > o.tick - K && s.since - o.tick <= K), `seed ${seed}: Sal breaks the roll`).toBe(true);
    }
  });

  test("Sal: with no roll to break, his action \"slide stacks back\" to the player begins on his body's next step after the move, while the stacks are on their way", () => {
    for (const { seed, o } of stacks()) {
      const slide = o.sal.find((s) => s.action === "slide stacks back");
      console.log(`MEASURED stacks, seed ${seed}: Sal: ${o.sal.slice(0, 4).map((s) => `+${s.since - o.tick} ${s.action}${s.args.length ? ` [${s.args}]` : ""} (${s.until - s.since} ticks)`).join(", ")}`);
      expect(slide, `seed ${seed}: the action`).toBeDefined();
      expect(slide!.args, `seed ${seed}`).toEqual(["You", "extra"]);
      expect(slide!.since - o.tick, `seed ${seed}: ticks from the move to its start`).toBeGreaterThanOrEqual(0);
      expect(slide!.since - o.tick, `seed ${seed}: ticks from the move to its start`).toBeLessThanOrEqual(K);
    }
  });

  test("the talk: before the draw Sal says B5.01 once after the move", () => {
    for (const { seed, o } of stacks()) {
      const said = o.lines.filter((l) => l.id === "B5.01");
      console.log(`MEASURED stacks, seed ${seed}: lines after the move: ${o.lines.slice(0, 4).map((l) => `+${l.at} ${l.id} ${l.speaker}`).join(", ")}`);
      expect(said.length, `seed ${seed}`).toBe(1);
      expect(said[0].speaker, `seed ${seed}`).toBe("Sal");
    }
    for (const { seed, o } of rolls()) console.log(`MEASURED roll, seed ${seed} (${o.move.round}): lines after the move: ${o.lines.slice(0, 4).map((l) => `+${l.at} ${l.id} ${l.speaker}`).join(", ")}`);
  });

  test("after the draw, where the hands push a roll worth more than the extra and the game breaks none: the roll goes back whole to its place, Sal's hand goes with it, and the money is the game's count", () => {
    // MEASURED before the mend (seed 1, hand 2, tick 13258): the bet is 2, the hands push roll.You.0 (5), the game
    // takes 2 from his loose stacks and names 3 slid back, breaks no roll; the roll lay past his line 300 ticks on.
    for (const { seed, o } of lates()) {
      expect(o, `seed ${seed}: the over bet was made`).not.toBeNull();
      const first = o.back.get(1)!;
      const rest = o.back.get(REST_BY)!;
      console.log(`MEASURED after the draw, seed ${seed}: hand ${o.move.hand}, tick ${o.tick}, ${o.move.round}: ${o.move.move} ${o.move.stacks}, slid back ${o.move.stacksSlidBack}; went back: ${first.map((x) => x.id).join(", ")}; ${REST_BY} ticks after: the table's You ${o.after.you} / pot ${o.after.pot} / all ${o.after.all} (the game's You ${o.after.gameYou}, pot ${o.after.gamePot}; all before ${o.before.all}); past the line ${o.after.pastLine}; Sal: ${o.sal.slice(0, 4).map((s) => `+${s.since - o.tick} ${s.action}${s.args.length ? ` [${s.args}]` : ""}`).join(", ")}; lines: ${o.lines.slice(0, 4).map((l) => `+${l.at} ${l.id} ${l.speaker}`).join(", ")}`);
      expect([o.move.round, o.move.stacksSlidBack, o.rollBroken], `seed ${seed}`).toEqual(["after_draw", EXTRA, false]);
      expect(o.after.all, `seed ${seed}: all the money on the table`).toBe(o.before.all);
      expect(o.after.you, `seed ${seed}: the player's money on the table against the game's count`).toBe(o.after.gameYou);
      expect(o.after.pastLine, `seed ${seed}: money of his left lying past the line`).toBe(0);
      expect(first.length, `seed ${seed}: pieces stamped take_back on the move`).toBeGreaterThan(0);
      for (const s of first) expect([s.seat, s.owner, /^(stack|roll)\.You\./.test(s.id), s.pastLine], `seed ${seed} ${s.id}`).toEqual([config.game.dealer, "You", true, true]);
      for (const s of rest) expect(s.pastLine, `seed ${seed} ${s.id}: past the line ${REST_BY} ticks after`).toBe(false);
      const slide = o.sal.find((s) => s.action === "slide stacks back");
      expect(slide, `seed ${seed}: Sal's action`).toBeDefined();
      expect(slide!.args, `seed ${seed}`).toEqual(["You", "extra"]);
      expect(slide!.since - o.tick, `seed ${seed}: ticks from the move to its start`).toBeGreaterThanOrEqual(0);
      expect(slide!.since - o.tick, `seed ${seed}: ticks from the move to its start`).toBeLessThanOrEqual(K);
      // After the draw the line is not B5.01 (its moment is before the draw).
      expect(o.lines.filter((l) => l.id === "B5.01").length, `seed ${seed}: B5.01 after the draw`).toBe(0);
    }
  });

  test("the control: a move of the player's that pushes no more than the round takes sends nothing back and starts no slide of Sal's", () => {
    let read = 0;
    for (const { seed, o, how } of [...all(), ...lates().map((x) => ({ ...x, how: "late" }))]) {
      for (const c of o.calm) {
        expect(c.back, `${how}, seed ${seed}, the ${c.move} on tick ${c.tick}: pieces of his sent back`).toBe(0);
        expect(c.salSlide, `${how}, seed ${seed}, the ${c.move} on tick ${c.tick}: Sal's slide`).toBe(false);
        read++;
      }
    }
    console.log(`MEASURED the control: ${read} moves of the player's with nothing too many, in ${STACKS.length + ROLL.length + LATE.length} nights: 0 pieces sent back, 0 slides of Sal's`);
    expect(read).toBeGreaterThan(0);
  });

  // His right hand on the extra the player pushed too many is tests/men.salslideback.test.ts (./slideback.ts).
  test.todo("B5.01: Sal's own clip sal.act.B5.01.1 (28 steps, in his body file) is started by nothing; on the extra his right hand is laid from where the stacks lie, his left still goes by the made keys of \"slide stacks back\"; the pot's return to the player's pile goes by those keys alone");
});

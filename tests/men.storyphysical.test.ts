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
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { playerHands } from "../src/hands/player-script";
import { tablePort } from "../src/hands/table-port";
import { isPastTheLine, moneyOf, potOf, stacksWorth } from "../src/scenes/table/money";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { STEPS } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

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

  // His right hand's plan on the extra is read part by part in tests/men.salslideback.test.ts (./slideback.ts);
  // the event through his hand, in the whole game with the three men seated, is the next block.
});

// B5.01, THE EVENT THROUGH HIS HAND (the lead's B8671: "a strict event-through-hand test"). The whole game by the
// player's own hands, as above, and the three men seated as built (rough and film), Sal's giver on the table. One
// chain is read tick by tick, each link asked: the game's move names three stacks slid back; the table stamps
// those three to the dealer; Sal's "slide stacks back" [You, "extra"] starts within a step of his body; each of
// the three is drawn standing until his hand is on it, then riding his hand (a bone of his right hand within the
// table's 60 mm of its middle on every such tick, and it no further than 15 mm off its place against his drawn
// hold), MOVING while it rides and still moving on the last tick of it (the lead's B8625: "the pile must start
// moving during a real touch, on or before release"), the let go no later than his action's end; then going
// alone, no step over the table's 60 mm; then at rest in the player's money, his side of the line.
// What it does not read: the look of his hand or of the stacks; the skin (bones are read); a roll broken (the
// dealer's "break a roll" has no part of his built body). His own clip sal.act.B5.01.1 is started by nothing:
// the move is played by sal.action.push-the-pot.1 with his right arm laid by sal/built/slideback.ts. The pot's
// return to a player goes by sal/built/back.ts and is read in tests/men.salback.test.ts.
// Ticks are counted; nothing waits on wall time. MEASURED in Node; a headset: UNKNOWN.
const BONE_MOST_MM = 60;
const SLIP_MOST_MM = 15;
const CARRIED_LEAST_MM = 3;
interface Seen { at: number; part: string; p: number[]; boneMm: number; holdMm: number; hold: number[] }
interface Through {
  seed: number;
  tier: string;
  tick: number;
  slidBack: number;
  sal: SalAt[];
  /** By the thing's id: what the table stamped, and what was drawn on every tick after the move. */
  things: Map<string, { seat: unknown; kind: unknown; action: unknown; args: unknown; seen: Seen[]; owner: string | null; pastLine: boolean; inHisMoney: boolean }>;
  youAfter: number;
  gameYouAfter: number;
}
const throughHand = async (seed: number, tier: "rough" | "film"): Promise<Through | null> => {
  const seated: SeatedMen = await seatThree(tier);
  const off = registerSalHandSteps(seated.men.Sal as never, config);
  try {
    const engine = createEngine({ seed, systems: makeSystems({ playerByHands: true }).systems });
    const world = engine.world as World;
    let done = false;
    engine.setSource(
      playerHands(config, tablePort, engine.ctx.random, {
        override: (step, view, tries) => {
          if (done || tries > 0 || step.what !== "turn" || view.round !== "before_draw" || view.handNumber < 2 || view.toCallStacks !== 0) return undefined;
          done = true;
          return { do: "push_stacks", stacks: view.betStacks + EXTRA };
        },
      }),
    );
    const bones: THREE.Object3D[] = [];
    seated.bones.Sal.R.traverse((o) => { if ((o as THREE.Bone).isBone) bones.push(o); });
    const hold = (seated.men.Sal as unknown as { body: { holds: { R: THREE.Object3D } } }).body.holds.R;
    const v = new THREE.Vector3();
    const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) * 1000;
    let out: Through | null = null;
    for (let i = 0; i < 60_000 && !world.game.over; i++) {
      engine.step(1);
      const tick = world.tick;
      const list = world.things.list as Thing[];
      if (!out) {
        const move = (world.game.happenings as GameEvent[]).find((e) => e.kind === "move" && e.seat === "You" && e.stacksSlidBack > 0) as Of<"move"> | undefined;
        if (move) out = { seed, tier, tick, slidBack: move.stacksSlidBack, sal: [], things: new Map(), youAfter: NaN, gameYouAfter: NaN };
        continue;
      }
      const at = tick - out.tick;
      const s = world.men.Sal;
      const last = out.sal[out.sal.length - 1];
      if (!last || last.since !== s.actionSince || last.action !== s.action) out.sal.push({ action: s.action, args: [...s.args], since: s.actionSince, until: s.actionUntil });
      seated.men.Sal.drawAt(world, tick);
      seated.men.Sal.root.updateMatrixWorld(true);
      const h = hold.getWorldPosition(v).toArray();
      for (const t of list) {
        if (!t || (t.kind !== "stack" && t.kind !== "roll") || t.data.mvKind !== "take_back" || Number(t.data.mvFirst) !== out.tick) continue;
        let row = out.things.get(t.id);
        if (!row) out.things.set(t.id, (row = { seat: t.data.mvSeat, kind: t.data.mvKind, action: t.data.mvAction, args: t.data.mvArgs, seen: [], owner: t.owner, pastLine: true, inHisMoney: false }));
        const d = drawnOnMove(world, t, tick);
        const p = d ? [...d.p] : [...t.p];
        let boneMm = Infinity;
        for (const b of bones) boneMm = Math.min(boneMm, far(b.getWorldPosition(v).toArray(), p));
        row.seen.push({ at, part: d?.part ?? "rest", p, boneMm, holdMm: far(h, p), hold: [...h] });
        // His action is written on the stamp when it starts (a tick or more after the move): read as it is while it rides.
        if (d?.part === "rides") { row.action = t.data.mvAction; row.args = t.data.mvArgs; }
        row.owner = t.owner;
        row.pastLine = isPastTheLine([t.p[0], t.p[2]]);
        row.inHisMoney = moneyOf(world.things, "You").some((m) => m.id === t.id);
      }
      if (at === REST_BY) {
        out.youAfter = moneyOf(world.things, "You").reduce((a, t) => a + stacksWorth(t), 0);
        out.gameYouAfter = world.game.view!.seats.You.stacks;
        break;
      }
    }
    return out;
  } finally {
    off();
    seated.leave();
  }
};

const THROUGH: [number, "rough" | "film"][] = [[1, "rough"], [2, "rough"], [1, "film"]];
const went = new Map<string, Through | null>();
describe("B5.01, the event through his hand: the game's move, his action, his hand on the stacks, the stacks in the player's money", () => {
  beforeAll(async () => {
    await readTheList();
    for (const [seed, tier] of THROUGH) went.set(`${seed} ${tier}`, await throughHand(seed, tier));
  }, 600_000);
  afterAll(() => went.clear());

  test.each(THROUGH)("seed %i, %s: each of the three stacks stands, rides his right hand and moves in it, goes alone and rests his", (seed, tier) => {
    const o = went.get(`${seed} ${tier}`)!;
    expect(o, "the over bet was made").not.toBeNull();
    // THE GAME, THE STAMP, HIS ACTION.
    expect(o.slidBack, "the game's move: stacks slid back").toBe(EXTRA);
    expect(o.things.size, "things the table stamped take_back on the move").toBe(EXTRA);
    const slide = o.sal.find((x) => x.action === "slide stacks back");
    expect(slide, "Sal's action").toBeDefined();
    expect(slide!.args, "its args").toEqual(["You", "extra"]);
    expect(slide!.since - o.tick, "ticks from the move to its start").toBeGreaterThanOrEqual(0);
    expect(slide!.since - o.tick, "ticks from the move to its start").toBeLessThanOrEqual(K);
    const said: string[] = [];
    for (const [id, t] of o.things) {
      expect([t.seat, t.kind, t.action, t.args], `${id}: the stamp`).toEqual([config.game.dealer, "take_back", "slide stacks back", '["You","extra"]']);
      // THE ORDER OF ITS PARTS: it stands, rides, goes, rests; none twice, none missing.
      const parts = t.seen.map((x) => (x.part === "stands" ? "s" : x.part === "rides" ? "r" : x.part === "goes" ? "g" : x.part === "rest" ? "." : "?")).join("");
      expect(parts, `${id}: the parts it is drawn in, tick by tick`).toMatch(/^s+r{2,}g+\.+$/);
      const stands = t.seen.filter((x) => x.part === "stands");
      const rides = t.seen.filter((x) => x.part === "rides");
      const goes = t.seen.filter((x) => x.part === "goes");
      const rest = t.seen.find((x) => x.part === "rest")!;
      const step = (a: Seen, b: Seen) => Math.hypot(b.p[0]! - a.p[0]!, b.p[1]! - a.p[1]!, b.p[2]! - a.p[2]!) * 1000;
      // STANDING: where it lay, to the hundredth of a millimetre.
      for (const x of stands) expect(step(stands[0]!, x), `${id} +${x.at}: off its place before his hand is on it, mm`).toBeLessThan(0.01);
      // IN HIS HAND: inside his action, a bone at it, with his drawn hold, and moving.
      const touch = rides[0]!.at + o.tick;
      const letGo = rides.at(-1)!.at + o.tick;
      expect(touch, `${id}: the touch against his action's start`).toBeGreaterThan(slide!.since);
      expect(letGo, `${id}: the let go against his action's end`).toBeLessThanOrEqual(slide!.until);
      expect(step(stands.at(-1)!, rides[0]!), `${id}: its step onto his hand, mm`).toBeLessThan(0.01);
      const inHold = (x: Seen) => [x.p[0]! - x.hold[0]!, x.p[1]! - x.hold[1]!, x.p[2]! - x.hold[2]!];
      const first = inHold(rides[0]!);
      let boneMost = 0, slipMost = 0;
      const steps: number[] = [];
      for (let k = 0; k < rides.length; k++) {
        const x = rides[k]!;
        boneMost = Math.max(boneMost, x.boneMm);
        const now = inHold(x);
        slipMost = Math.max(slipMost, Math.hypot(now[0]! - first[0]!, now[1]! - first[1]!, now[2]! - first[2]!) * 1000);
        expect(x.boneMm, `${id} +${x.at}: his nearest right hand bone from its middle while it rides, mm`).toBeLessThanOrEqual(BONE_MOST_MM);
        if (k > 0) steps.push(step(rides[k - 1]!, x));
      }
      expect(slipMost, `${id}: off its place against his drawn hold while it rides, mm`).toBeLessThan(SLIP_MOST_MM);
      expect(step(rides[0]!, rides.at(-1)!), `${id}: carried in his hand, mm`).toBeGreaterThan(CARRIED_LEAST_MM);
      expect(steps.at(-1)!, `${id}: its step on the last tick in his hand (it is moving at the let go), mm`).toBeGreaterThan(1);
      for (const st of steps) expect(st, `${id}: a step in his hand, mm`).toBeLessThanOrEqual(STEPS.stepMostM * 1000);
      // ALONE: no step over the table's most; then at rest, his, his side of the line, by REST_BY.
      let freeMost = 0;
      const after = [rides.at(-1)!, ...goes, rest];
      for (let k = 1; k < after.length; k++) freeMost = Math.max(freeMost, step(after[k - 1]!, after[k]!));
      expect(freeMost, `${id}: its longest step after the let go, mm`).toBeLessThanOrEqual(STEPS.stepMostM * 1000 + 1e-6);
      expect(rest.at, `${id}: ticks from the move to its rest`).toBeLessThanOrEqual(REST_BY);
      for (const x of t.seen.filter((y) => y.part === "rest")) expect(step(rest, x), `${id} +${x.at}: moved after its rest, mm`).toBeLessThan(0.01);
      expect([t.owner, t.pastLine, t.inHisMoney], `${id}: whose it is at the end, past the line, among the player's money`).toEqual(["You", false, true]);
      said.push(`${id} stands to +${stands.at(-1)!.at}, rides +${rides[0]!.at} to +${rides.at(-1)!.at} (bone ${Math.min(...rides.map((x) => x.boneMm)).toFixed(1)} to ${boneMost.toFixed(1)} mm, against his hold ${slipMost.toFixed(1)} mm, steps ${steps.map((x) => x.toFixed(1)).join(" ")}), goes +${goes[0]!.at} (longest step ${freeMost.toFixed(1)} mm), rests +${rest.at}`);
    }
    // THE MONEY: on the table the player has what the game says.
    expect(o.youAfter, `the player's money on the table ${REST_BY} ticks after, against the game's`).toBe(o.gameYouAfter);
    console.log(`MEASURED B5.01 through his hand, seed ${seed}, ${tier}: the move on tick ${o.tick}, slid back ${o.slidBack}; Sal "slide stacks back" [${slide!.args}] +${slide!.since - o.tick} to +${slide!.until - o.tick}; ${said.join("; ")}; the player's money ${o.youAfter} for the game's ${o.gameYouAfter}`);
  });
});

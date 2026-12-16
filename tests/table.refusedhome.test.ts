// THE ROLL AND THE KEYS THE GAME DID NOT TAKE GO HOME (the lead's B1370, 1, Dec 6, 2026): "The roll and the keys
// at rest past the player's line: left there as his bet when the game takes them as a bet, as you built it.
// When the game does not take the thing as a bet (not his turn, or a thing that cannot be bet then), it goes
// home by the slide once game.commitSeconds have passed."
//
// How the table hears of it: the hands' reader tells the game of what lies past the line when it has lain
// game.commitSeconds (src/hands/moves.ts), the game answers `move_refused` (src/game/game.ts, refuse), and the
// table reads the game's happenings on its next step (index.ts, show; letgo.ts, sendRefusedHome). This file
// gives the table that happening by hand, on a night with every seat's five cards lying in its row, and reads
// every tick of the thing's way home: its step, what it comes over, where it ends, what else moved.
// Nothing is drawn. The numbers printed are read from the run (MEASURED), in Node, not in a headset.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import type { Card, GameEvent, SeatName } from "../src/game/events";
import {
  HAND, LET_GO, SEAT_NAMES, TABLE, cardOfThing, dealHands, deckCards, footprintOf, gapBetween, halfOf, hasKind, homeOf, isFlat, isPastLineOf, kindOf, layAt, moneyOf, qLying, returnRefusedStacks, system,
} from "../src/scenes/table";

const clock = clockNumbers();
const BAR_MM = 60;
const COMMIT_TICKS = Math.round(config.game.commitSeconds * clock.tickHz);
const handsOf = (deck: readonly Card[]): Record<SeatName, Card[]> =>
  Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((n) => deck[n * SEAT_NAMES.length + s])])) as Record<SeatName, Card[]>;
/** A night with the five cards dealt and lying in every row. */
const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  const end = dealHands(world.things, handsOf(deckCards(world.things).reverse().map(cardOfThing)), SEAT_NAMES, 0, clock, 1 / clock.tickHz);
  step(end + 2);
  return { world, step, tick: () => tick };
};
type Night = ReturnType<typeof night>;
const turn = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const LEVEL: Quat = [0, 0, 0, 1];
const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null) => {
  const turned = turn(LEVEL, HAND.gripOffset);
  world.hands[side].wrist = { p: [grip[0] - turned[0], grip[1] - turned[1], grip[2] - turned[2]], q: LEVEL };
  world.hands[side].holds = holds;
};
/** The hand takes the thing, holds it still over a place and lets it go; stepped until it lies. */
const letGoOver = (n: Night, t: Thing, at: [number, number], over = 0.16) => {
  const grip: Vec3 = [at[0], TABLE.feltY + over, at[1]];
  setHand(n.world, "right", grip, t.id);
  n.step(12);
  expect(t.heldBy, `${t.id}: it is in his hand`).toBe("right");
  setHand(n.world, "right", grip, null);
  n.step();
  // The hand goes away from over the felt, so that it pushes nothing.
  setHand(n.world, "right", [0.6, TABLE.feltY + 0.5, 0.9], null);
  for (let i = 0; i < 900 && !(t.asleep && t.where === "table" && !t.data.path && !("goN" in t.data)); i++) n.step();
  expect([t.asleep, t.where, t.heldBy], `${t.id} let go over [${at}]: it lies`).toEqual([true, "table", null]);
};
/** The game's word, as the table reads it on its next step: there for one tick, as the game's happenings are. */
const refuse = (n: Night, tried: string, reason: string) => {
  n.world.game.happenings = [{ kind: "move_refused", tick: n.tick(), hand: 1, tried, reason, words: "" } as GameEvent];
  n.step();
  n.world.game.happenings = [];
};
const flatOf = (t: Thing): [number, number] => [t.p[0], t.p[2]];
const placeOf = (t: Thing): string => JSON.stringify([t.p, t.q, t.where]);

interface Way { ticks: number; longestMm: number; wayMm: number; lifted: boolean; mostOverFeltMm: number }
/** Every tick from now until the thing lies again: its step, what stands that it comes over, and its height. */
const readWay = (n: Night, t: Thing, what: string, most = 900): Way => {
  const things = n.world.things;
  const standing = things.list.filter((g) => g !== t && hasKind(g.kind) && !isFlat(g) && g.where === "table");
  const rest = TABLE.feltY + halfOf(t);
  let was: Vec3 = [t.p[0], t.p[1], t.p[2]];
  let ticks = 0;
  let longestMm = 0;
  let wayMm = 0;
  let moved = false;
  let mostOver = 0;
  for (; ticks < most; ) {
    n.step();
    ticks++;
    const stepMm = Math.hypot(t.p[0] - was[0], t.p[1] - was[1], t.p[2] - was[2]) * 1000;
    expect(stepMm, `${what}: its step in tick ${ticks}, mm`).toBeLessThanOrEqual(BAR_MM);
    longestMm = Math.max(longestMm, stepMm);
    wayMm += stepMm;
    if (stepMm > 1e-6) moved = true;
    mostOver = Math.max(mostOver, (t.p[1] - rest) * 1000);
    was = [t.p[0], t.p[1], t.p[2]];
    expect(t.heldBy, `${what}: in no hand, tick ${ticks}`).toBe(null);
    // Passed through nothing: its outline is over no standing thing's while it is lower than that thing's top.
    const mine = footprintOf(t);
    const half = halfOf(t);
    for (const g of standing) {
      if (Math.hypot(g.p[0] - t.p[0], g.p[2] - t.p[2]) > 0.3) continue;
      if (t.p[1] - half < g.p[1] + halfOf(g) - 1e-9 && g.p[1] - halfOf(g) < t.p[1] + half - 1e-9 && gapBetween(mine, footprintOf(g)) <= 0) expect(g.id, `${what}: over this standing thing, beside it, in tick ${ticks}`).toBe("");
    }
    if (moved && t.asleep && !t.data.path && !("goN" in t.data) && t.data.letGo !== true) break;
  }
  return { ticks, longestMm, wayMm, lifted: Number(t.data.letGoLifted ?? 0) > 0, mostOverFeltMm: mostOver };
};

/** Where the hand lets it go, all past the player's line. */
const PAST: { at: [number, number]; what: string }[] = [
  { at: [-0.05, 0.1], what: "just inside his line, before him" },
  { at: [0.1, -0.02], what: "inside his line, right of the pot's middle" },
  { at: [-0.12, -0.22], what: "over the far half of the felt" },
];

describe("the roll and the keys the game refused go home by the slide (letgo.ts, B1370 1)", () => {
  it("is built on the config's number", () => {
    expect(config.game.commitSeconds).toBe(1.2);
    expect(COMMIT_TICKS).toBe(72);
    expect(LET_GO.restTicks).toBe(6);
  });

  for (const row of [
    { id: "keys", tried: "stake_keys", reason: "not_out_of_money", name: "the keys, staked while he has money" },
    { id: "keys", tried: "stake_keys", reason: "not_now", name: "the keys, staked when no stake is asked" },
    { id: "roll.You.0", tried: "push_stacks", reason: "out_of_turn", name: "the roll, pushed out of his turn" },
    { id: "roll.You.0", tried: "push_stacks", reason: "not_now", name: "the roll, pushed when no bet is asked" },
  ]) {
    it(`${row.name}: left past the line until the game refuses it, then home, no step over ${BAR_MM} mm, through no standing thing, nothing else moved`, () => {
      const lines: string[] = [];
      for (const place of PAST) {
        const n = night();
        const things = n.world.things;
        const t = things.list.find((g) => g.id === row.id)!;
        const home = homeOf(things, t)!;
        const what = `${row.name}, let go ${place.what} [${place.at}]`;
        letGoOver(n, t, place.at);
        const lay = flatOf(t);
        expect(isPastLineOf("You", lay), `${what}: it lies past his line`).toBe(true);
        // Not refused, it is his move and stays (as before): the commit time and as long again.
        n.step(2 * COMMIT_TICKS);
        expect(flatOf(t), `${what}: left where it lies while the game has not answered`).toEqual(lay);
        const others = things.list.filter((g) => g !== t && hasKind(g.kind));
        const before = others.map(placeOf);
        refuse(n, row.tried, row.reason);
        const way = readWay(n, t, what);
        expect(flatOf(t).map((v) => +v.toFixed(6)), `${what}: at its home`).toEqual(home.at.map((v) => +v.toFixed(6)));
        expect([t.asleep, t.where, t.heldBy, "letGo" in t.data, "letGoRefused" in t.data], `${what}: at rest, and no longer a thing let go`).toEqual([true, "table", null, false, false]);
        expect(isPastLineOf("You", flatOf(t)), `${what}: on his side of his line`).toBe(false);
        expect(t.p[1], `${what}: on the felt`).toBeCloseTo(TABLE.feltY + halfOf(t), 6);
        const after = others.map(placeOf);
        expect(others.filter((_, i) => after[i] !== before[i]).map((g) => g.id), `${what}: other things moved`).toEqual([]);
        lines.push(`${place.what}: from (${lay[0].toFixed(3)}, ${lay[1].toFixed(3)}), ${way.ticks} ticks from the refusal to its rest, way ${way.wayMm.toFixed(0)} mm, longest step ${way.longestMm.toFixed(1)} mm, ${way.lifted ? `LIFTED over what stands, ${way.mostOverFeltMm.toFixed(0)} mm over the felt at the most` : "slid on the felt"}`);
      }
      console.log(`MEASURED ${row.name} (${row.tried}, ${row.reason}):\n  ${lines.join("\n  ")}`);
    });
  }

  it("the roll refused as too few stays past the line: the game counts it there and it is still his turn", () => {
    const n = night();
    const t = n.world.things.list.find((g) => g.id === "roll.You.0")!;
    letGoOver(n, t, PAST[0].at);
    const lay = placeOf(t);
    refuse(n, "push_stacks", "too_few");
    n.step(4 * COMMIT_TICKS);
    expect(placeOf(t)).toBe(lay);
    expect("letGoRefused" in t.data).toBe(false);
  });

  it("a refusal of the one is not the other's: the keys stay when stacks are refused, the roll when the stake is", () => {
    const n = night();
    const things = n.world.things;
    const keys = things.list.find((g) => g.id === "keys")!;
    const roll = things.list.find((g) => g.id === "roll.You.0")!;
    letGoOver(n, keys, PAST[2].at);
    letGoOver(n, roll, PAST[0].at);
    const [k, r] = [placeOf(keys), placeOf(roll)];
    refuse(n, "push_stacks", "out_of_turn");
    n.step(LET_GO.restTicks + 2);
    expect(placeOf(keys), "the keys, with stacks refused").toBe(k);
    expect(placeOf(roll), "the roll has left").not.toBe(r);
    const n2 = night();
    const keys2 = n2.world.things.list.find((g) => g.id === "keys")!;
    const roll2 = n2.world.things.list.find((g) => g.id === "roll.You.0")!;
    letGoOver(n2, keys2, PAST[2].at);
    letGoOver(n2, roll2, PAST[0].at);
    const r2 = placeOf(roll2);
    refuse(n2, "stake_keys", "not_out_of_money");
    n2.step(4 * COMMIT_TICKS);
    expect(placeOf(roll2), "the roll, with the stake refused").toBe(r2);
    expect(isPastLineOf("You", flatOf(keys2)), "the keys have gone home").toBe(false);
    // A knock or cards refused move neither.
    const n3 = night();
    const keys3 = n3.world.things.list.find((g) => g.id === "keys")!;
    letGoOver(n3, keys3, PAST[2].at);
    const k3 = placeOf(keys3);
    refuse(n3, "knock", "knock_facing_a_bet");
    refuse(n3, "cards_past_line", "out_of_turn");
    n3.step(4 * COMMIT_TICKS);
    expect(placeOf(keys3), "the keys, with a knock and cards refused").toBe(k3);
  });

  it("goes home however it came past the line: a roll and the keys laid there, never in a hand", () => {
    for (const [id, tried] of [["roll.You.0", "push_stacks"], ["keys", "stake_keys"]] as const) {
      const n = night();
      const things = n.world.things;
      const t = things.list.find((g) => g.id === id)!;
      const home = homeOf(things, t)!;
      layAt(things, t, PAST[1].at[0], PAST[1].at[1], qLying(0));
      n.step(COMMIT_TICKS);
      expect([t.asleep, "letGo" in t.data, isPastLineOf("You", flatOf(t))], `${id} laid past the line`).toEqual([true, false, true]);
      refuse(n, tried, "not_now");
      const way = readWay(n, t, `${id} laid past the line and refused`);
      expect(flatOf(t).map((v) => +v.toFixed(6)), `${id}: at its home`).toEqual(home.at.map((v) => +v.toFixed(6)));
      expect(way.ticks, `${id}: ticks`).toBeGreaterThan(LET_GO.restTicks);
    }
  });

  it("leaves the game's keys and pot money alone, and sends only the player's refused stacks home", () => {
    const n = night();
    const things = n.world.things;
    const keys = things.list.find((g) => g.id === "keys")!;
    const roll = things.list.find((g) => g.id === "roll.You.0")!;
    // The keys in the middle are the game's (staked and taken, or lost): the view says he has them no longer.
    layAt(things, keys, 0.1, -0.02, qLying(0));
    n.world.game.view = { player: { hasKeys: false } } as never;
    refuse(n, "stake_keys", "not_now");
    n.world.game.view = null as never;
    // A roll the game has taken into the pot.
    layAt(things, roll, -0.05, 0.1, qLying(0));
    roll.data.spot = "pot";
    roll.owner = null;
    // The move reader counts both the ring and the far half, even outside the ring.
    const stacks = moneyOf(things, "You").filter((g) => g.kind === "stack").sort((a, b) => b.p[1] - a.p[1]).slice(0, 2);
    layAt(things, stacks[0], -0.08, -0.12, qLying(0));
    layAt(things, stacks[1], 0.06, -0.21, qLying(0));
    n.step(COMMIT_TICKS);
    for (const t of stacks) expect([t.asleep, isPastLineOf("You", flatOf(t))]).toEqual([true, true]);
    const before = [keys, roll].map(placeOf);
    const ids = moneyOf(things, "You").map(t => t.id);
    refuse(n, "push_stacks", "out_of_turn");
    for (const t of stacks) {
      expect(t.data.path, t.id).toBe(true);
      expect(t.data.mvKind, "no extra bet or dealer take-back").toBeUndefined();
    }
    n.step(4 * COMMIT_TICKS);
    expect([keys, roll].map(placeOf)).toEqual(before);
    expect(moneyOf(things, "You").map(t => t.id)).toEqual(ids);
    for (const t of stacks) {
      expect([t.asleep, t.where, t.heldBy, isPastLineOf("You", flatOf(t))], t.id).toEqual([true, "table", null, false]);
      expect(Number(t.data.pile)).toBeGreaterThanOrEqual(0);
    }
    for (const t of [keys, roll, ...stacks]) expect("letGoRefused" in t.data, t.id).toBe(false);
    // A roll on his own side of the line when the refusal comes is not touched.
    const m = night();
    const mine = m.world.things.list.find((g) => g.id === "roll.You.0")!;
    const at = placeOf(mine);
    refuse(m, "push_stacks", "out_of_turn");
    m.step(2 * COMMIT_TICKS);
    expect(placeOf(mine)).toBe(at);
    expect("letGo" in mine.data).toBe(false);
    expect(kindOf("roll").size[0]).toBeGreaterThan(0);
  });

  it("leaves a short bet to top up and does not treat a refused knock or stake as a refused bet", () => {
    const n = night();
    const things = n.world.things;
    const t = moneyOf(things, "You").filter(g => g.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0]!;
    letGoOver(n, t, PAST[0].at);
    const at = placeOf(t);
    refuse(n, "push_stacks", "too_few");
    refuse(n, "knock", "not_now");
    refuse(n, "stake_keys", "not_now");
    n.step(2 * COMMIT_TICKS);
    expect(placeOf(t)).toBe(at);
    expect(isPastLineOf("You", flatOf(t))).toBe(true);
    refuse(n, "push_stacks", "not_now");
    const start = t.data.pathT0;
    expect(t.data.path).toBe(true);
    refuse(n, "push_stacks", "not_now");
    expect(t.data.pathT0).toBe(start);
    n.step(2 * COMMIT_TICKS);
    expect(isPastLineOf("You", flatOf(t))).toBe(false);
    expect(t.owner).toBe("You");
    expect(t.data.spot).toBe("pile");
  });

  it("does not take a held, moving, reserved, returning, near-side, pot or other seat's stack", () => {
    const n = night();
    const things = n.world.things;
    const mine = moneyOf(things, "You").find(t => t.kind === "stack")!;
    layAt(things, mine, -0.09, -0.08, qLying(0));
    n.step(COMMIT_TICKS);
    expect(mine.asleep).toBe(true);
    // Check selection in isolation. In a full step the table would necessarily
    // update e.g. the airborne and held controls, regardless of the refusal.
    const controls = [
      { heldBy: "left" }, { where: "hand" }, { where: "air" }, { asleep: false },
      { data: { path: true, pathT0: n.tick() - 1 } }, { data: { goN: 0 } },
      { data: { homeN: 0 } }, { data: { takeSince: 0 } },
      { p: [0, TABLE.feltY + halfOf(mine), 0.38] }, { data: { spot: "pot" } }, { owner: "Donnie" },
    ].map((change, i) => {
      const t = structuredClone(mine);
      const data = { ...t.data, ...change.data };
      Object.assign(t, change, { id: "control." + i, data });
      return t;
    });
    things.list.push(...controls);
    const before = structuredClone(controls);
    expect(returnRefusedStacks(things, n.tick(), clock)).toBe(1);
    expect(mine.data.path).toBe(true);
    expect(returnRefusedStacks(things, n.tick() + 1, clock)).toBe(0);
    expect(controls).toEqual(before);
  });
});

// A ROLL LAID ON A PILE OF HIS STACKS LIES ON THE PILE'S TOP AND IS NOT TAKEN ALONG BY THE HAND THAT COMES AWAY
// (the lead's B8739, B8746, Dec 16, 2026; the joiner's trace of tests/game.endsbyhands).
//
// MEASURED before the mend, CALL night of tests/game.endsbyhands, seed 1987, hand 3: the script put his roll `on`
// his bet's pile of three stacks at (-0.115, 0.040) at the height of a roll on bare felt, 12 mm into the pile; the
// table set it on the pile's top in the tick of the let-go (y 0.773 to 0.785) and the hand that drew back 13 ticks
// later took it 47.6 mm toward him and off the pile. The money and the move were not changed by it.
//
// HELD HERE, night.later, seed 1987, by ticks and the table's own places:
//   SCRIPTED  three of his stacks laid as one pile past his line where that night laid it, the next `on` the
//             first as the player's script does, then the roll taken and put `on` it (src/hands/sources/scripted.ts):
//             the roll ends asleep on the pile's top.
//   MOUSE     the roll taken by a press, carried with the pointer on the top stack of the tallest of his own piles,
//             the button's up, and the pointer then taken away (src/hands/sources/mouse.ts): the roll ends asleep
//             on the pile's top or on the felt at its own height there (MEASURED: the mouse lays it on the felt
//             beside the pile; it has no put into a pile).
// The scripted hand is read until it has been at rest AT_REST_TICKS (a roll no bet asked for is then sent home by the
// table: not the hands'), the mouse for TICKS.
// In both: from the tick before the let-go to the end the roll is never more than MOVED_M across the table, nor
// LET_GO_M up or down, from where the hand had it, and no stack of the pile is moved more than MOVED_M.
// Metres are printed as measures. Headset: UNKNOWN (no tracked hand is read here).
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Thing, Vec3, World } from "../src/core/world";
import { dist } from "../src/hands/math";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { KINDS } from "../src/scenes/table/kinds";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 1987;
const ROLL = "roll.You.0";
/** The most ticks stepped after the let-go. */
const TICKS = 420;
/** The scripted hand is read until it has been at rest this many ticks (after that the table sends home a roll no bet asked for: MEASURED, 257 mm, the hand at rest). */
const AT_REST_TICKS = 10;
/** The most the roll, or a stack of the pile, may be moved, metres (the lead's B1382, 6: a bet moves no other thing over 5 mm). */
const MOVED_M = 0.005;
/** The most the roll may go up or down from where the hand had it, metres (MEASURED: let go 6 mm over where it lies on bare felt, by both sources, before and after the mend). */
const LET_GO_M = 0.008;
/** Where that night's script laid his bet past the line (tests/hands.take-from-past.test.ts, BET). */
const BET: [number, number] = [-0.115, 0.04];
const flat = (a: Readonly<Vec3>, b: Readonly<Vec3>) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const v3 = (p: Readonly<Vec3>): Vec3 => [p[0], p[1], p[2]];
const f = (v: Readonly<Vec3>) => v.map((x) => x.toFixed(4)).join(", ");

/** The tallest pile of the player's own stacks: its stacks from the felt up. */
const tallest = (world: Readonly<World>): Thing[] => {
  const all = world.things.list.filter((t) => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile");
  const piles = all.map((s) => all.filter((o) => flat(o.p, s.p) < 0.02).sort((a, b) => a.p[1] - b.p[1]));
  return piles.sort((a, b) => b.length - a.length || a[0]!.id.localeCompare(b[0]!.id))[0]!;
};

interface Read {
  /** The roll's place in the hand on the tick before the let-go, and the tick of the let-go from the start of the read. */
  inHand: Vec3;
  /** How far the roll went from there in the tick of the let-go; at its most to the end across the table, and up or down, metres. */
  step: number;
  most: number;
  rise: number;
  /** The most a stack of the pile was moved, metres. */
  pileMost: number;
  end: Vec3;
  where: string;
  asleep: boolean;
  /** The roll's middle over the top stack's at the end, and off it on the felt's plane, metres. */
  over: number;
  off: number;
  stacks: number;
  /** The pile's height over the felt, by its own stacks' places, metres. */
  high: number;
  /** The ticks read after the let-go. */
  ticks: number;
}
/** Steps `one` tick by tick from when a hand holds the roll: the read of the let-go and of TICKS after it. `away` is called once the roll is let go. */
const read = (world: Readonly<World>, pile: Thing[], one: () => void, away: (i: number) => void, done: () => boolean = () => false): Read => {
  const roll = () => world.things.list.find((t) => t.id === ROLL)!;
  const was = pile.map((s) => v3(s.p));
  const held = (): boolean => world.hands.left.holds === ROLL || world.hands.right.holds === ROLL;
  let inHand = v3(roll().p);
  let n = 0;
  while (held() && n++ < 4000) {
    inHand = v3(roll().p);
    one();
  }
  const out: Read = { inHand, step: dist(roll().p, inHand), most: 0, rise: Math.abs(roll().p[1] - inHand[1]), pileMost: 0, end: inHand, where: "", asleep: false, over: 0, off: 0, stacks: pile.length, high: ((pile[pile.length - 1]!.p[1] - pile[0]!.p[1]) * pile.length) / Math.max(1, pile.length - 1), ticks: 0 };
  let rest = 0;
  for (let i = 0; i < TICKS && rest < AT_REST_TICKS; i++) {
    rest = done() ? rest + 1 : 0;
    out.ticks = i + 1;
    out.most = Math.max(out.most, flat(roll().p, inHand));
    out.rise = Math.max(out.rise, Math.abs(roll().p[1] - inHand[1]));
    pile.forEach((s, k) => (out.pileMost = Math.max(out.pileMost, dist(s.p, was[k]!))));
    away(i);
    one();
  }
  const r = roll();
  const top = pile[pile.length - 1]!;
  return { ...out, most: Math.max(out.most, flat(r.p, inHand)), rise: Math.max(out.rise, Math.abs(r.p[1] - inHand[1])), end: v3(r.p), where: r.where, asleep: r.asleep === true, over: r.p[1] - top.p[1], off: flat(r.p, top.p) };
};
const say = (name: string, r: Read) =>
  console.log(
    `MEASURED [roll-on-pile] ${name}: a pile of ${r.stacks} stacks, ${(r.high * 1000).toFixed(1)} mm high; the roll in the hand at (${f(r.inHand)}); ${(r.step * 1000).toFixed(1)} mm from there in the tick of the let-go, ` +
      `${(r.most * 1000).toFixed(1)} mm across the table and ${(r.rise * 1000).toFixed(1)} mm up or down at its most in ${r.ticks} ticks; ends at (${f(r.end)}) ${r.where}${r.asleep ? " asleep" : " awake"}, ${(r.over * 1000).toFixed(1)} mm over the top stack's middle and ${(r.off * 1000).toFixed(1)} mm off it; ` +
      `a stack of the pile moved ${(r.pileMost * 1000).toFixed(1)} mm at most`,
  );
/** `homeY`: the height of the roll's middle where it lay on the felt at home. */
const bars = (name: string, r: Read, homeY: number, onFeltToo: boolean) => {
  expect(r.stacks, `${name}: the pile has stacks under its top`).toBeGreaterThanOrEqual(3);
  expect(r.step, `${name}: the roll in the tick of the let-go, metres`).toBeLessThanOrEqual(LET_GO_M);
  expect(r.most, `${name}: the roll across the table from where the hand had it, metres`).toBeLessThanOrEqual(MOVED_M);
  expect(r.rise, `${name}: the roll up or down from where the hand had it, metres`).toBeLessThanOrEqual(LET_GO_M);
  expect(r.pileMost, `${name}: a stack of the pile, metres`).toBeLessThanOrEqual(MOVED_M);
  expect(r.where, `${name}: the roll is on the table`).toBe("table");
  expect(r.asleep, `${name}: and lies still`).toBe(true);
  // on the pile: its middle as far over the felt's as the pile is high (2 mm of give)
  const up = r.end[1] - homeY;
  if (onFeltToo && Math.abs(up) <= 0.002) return;
  expect(up, `${name}: the roll lies on the pile's top, metres over its height on the felt`).toBeGreaterThanOrEqual(r.high - 0.002);
  expect(up, `${name}: and not over it`).toBeLessThanOrEqual(r.high + 0.002);
  expect(r.off, `${name}: over the pile's middle, metres`).toBeLessThanOrEqual(MOVED_M);
};

beforeAll(async () => {
  await readTheList();
});

describe("a roll laid on a pile of his stacks lies on its top and stays there (B8739, B8746)", () => {
  const layThree = (at: [number, number]) => {
    const night = startNight({ preset: "night.later", seed: SEED });
    const world = night.engine.world;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    night.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, w: Readonly<World>): Inputs => (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w) } as unknown as InputSource);
    night.engine.step(120);
    const home = tallest(world);
    const three = [home[home.length - 1]!, home[home.length - 2]!, home[home.length - 3]!];
    const homeY = world.things.list.find((t) => t.id === ROLL)!.p[1];
    hands.add(three.flatMap((s, k): ScriptStep[] => [{ do: "take", hand: "left", thing: s.id }, k === 0 ? { do: "put", hand: "left", at } : { do: "put", hand: "left", at, on: three[0]!.id }]));
    for (let i = 0; i < 6000 && !hands.idle(); i++) night.engine.step(1);
    expect(hands.idle()).toBe(true);
    const pile = [...three].sort((a, b) => a.p[1] - b.p[1]);
    return { night, world, hands, pile, homeY, bottom: three[0]!.id };
  };

  // B9630: after the old pause, the ante has taken one stack. Two fly home while
  // the hand reaches for the roll. Coincident x/z at tick 523 did not prove a pile.
  it("the paused offer is no longer three free stacks when the left hand takes the roll", () => {
    const { night, world, hands, pile } = layThree(BET);
    night.engine.step(60);
    hands.add([{ do: "take", hand: "left", thing: ROLL }]);
    for (let i = 0; i < 2000 && world.hands.left.holds !== ROLL; i++) night.engine.step(1);
    expect(world.hands.left.holds).toBe(ROLL);
    expect(pile.filter(s => s.data.spot === "pot")).toHaveLength(1);
    expect(pile.filter(s => s.data.spot === "pile" && flat(s.p, [BET[0], 0, BET[1]]) > 0.1)).toHaveLength(2);
  }, 240_000);

  const places: [number, number][] = [BET, [0.04, 0.05]];
  for (const at of places) it(`SCRIPTED: three stacks laid as his pile past the line, the roll taken and put on it, the hand comes away: the roll lies on the pile's top and is not taken along (at ${at})`, { timeout: 240_000 }, () => {
    const { night, world, hands, pile, homeY, bottom } = layThree(at);
    // Complete one continuous offer, not two separate bets. Neither money nor game state is staged.
    for (let i = 0; i < 60 && !pile.every(s => s.asleep && s.where === "table"); i++) night.engine.step(1);
    const thickness = KINDS.stack!.size[1];
    const checkPile = () => {
      expect(new Set(pile.map(s => s.id)).size).toBe(3);
      const offered = tablePort.pastTheLine(world).money.map(m => m.id);
      pile.forEach((s, k) => {
        expect(offered).toContain(s.id);
        expect(s).toMatchObject({ owner: "You", kind: "stack", heldBy: null, where: "table", asleep: true, data: { spot: "pile" } });
        expect(s.data.path).toBeFalsy();
        expect(flat(s.p, [at[0], 0, at[1]]), `${s.id} lies in the pile past his line`).toBeLessThan(MOVED_M);
        expect(s.p[1]).toBeCloseTo(tablePort.layout(world).feltY + (k + 0.5) * thickness, 5);
      });
    };
    checkPile();
    hands.add([
      { do: "take", hand: "left", thing: ROLL },
      { do: "put", hand: "left", at, on: bottom },
    ]);
    for (let i = 0; i < 2000 && world.hands.left.holds !== ROLL; i++) night.engine.step(1);
    expect(world.hands.left.holds, "the left hand took the roll").toBe(ROLL);
    checkPile();
    const r = read(world, pile, () => night.engine.step(1), i => { if (i === 0) checkPile(); }, () => hands.idle());
    checkPile();
    expect(r.high).toBeCloseTo(3 * thickness, 5);
    expect(hands.idle()).toBe(true);
    say(`scripted at ${at}`, r);
    expect([...(hands as unknown as { skipped: string[] }).skipped], "no line is skipped").toEqual([]);
    bars("scripted", r, homeY, false);
  });

  it("MOUSE: taken by a press, carried with the pointer on that stack, the button's up, the pointer taken away: the roll is not taken along and no stack is moved", { timeout: 240_000 }, () => {
    const night = startNight({ preset: "night.later", seed: SEED });
    const world = night.engine.world;
    const v1 = gameViews["room.v1"];
    const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
    const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
    night.setSource(mouse);
    const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
    let x = 0;
    let y = -0.2;
    const step = (k: number) => night.engine.step(k);
    const point = (to: Readonly<Vec3>, ticks: number): boolean => {
      const s = mouse.screenOf([to[0], to[1], to[2]]);
      if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
      const x0 = x;
      const y0 = y;
      for (let i = 1; i <= ticks; i++) {
        x = x0 + ((s[0] - x0) * i) / ticks;
        y = y0 + ((s[1] - y0) * i) / ticks;
        mouse.push(world.tick, { type: "move", x, y });
        step(1);
      }
      return true;
    };
    const holder = (): HandSide | null => (world.hands.right.holds === ROLL ? "right" : world.hands.left.holds === ROLL ? "left" : null);
    step(120);
    const pile = tallest(world);
    const top = pile[pile.length - 1]!;
    const roll = world.things.list.find((t) => t.id === ROLL)!;
    const homeY = roll.p[1];
    expect(point(roll.p, 24), "his roll is in the seat's picture").toBe(true);
    step(10);
    mouse.push(world.tick, { type: "key", code: code("lean"), down: true });
    step(60);
    point(roll.p, 12);
    step(10);
    mouse.push(world.tick, { type: "down" });
    for (let i = 0; i < 240 && holder() === null; i++) step(1);
    expect(holder(), "a hand took the roll").not.toBeNull();
    mouse.push(world.tick, { type: "key", code: code("lean"), down: false });
    step(90);
    expect(point(top.p, 30), "the pile is in the seat's picture").toBe(true);
    step(40);
    mouse.push(world.tick, { type: "up" });
    const r = read(
      world,
      pile,
      () => step(1),
      (i) => {
        // the pointer taken away toward him once the roll lies: the free hand follows it off the pile
        if (i >= 120 && i < 150) {
          y -= 0.01;
          mouse.push(world.tick, { type: "move", x, y });
        }
      },
    );
    say("mouse", r);
    bars("mouse", r, homeY, true);
  });
});

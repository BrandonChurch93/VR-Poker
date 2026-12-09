/**
 * THE LET-GO'S RESULT CARRIES THE NAME OF THE RULE THAT SENDS A THING HOME (the lead's B1865 (2), Dec 6, 2026:
 * "the let-go's result carries the name of the rule that sends a thing home and the row prints it").
 *
 * The case, MEASURED by the hands' builder on his scratch merge 00897c57 (the row's own set-up, bench seed 2):
 * the keys asked (0.44, 0), the hand lets go at (0.12296, 0.77839, 0.19969) at 3.25 m/s, the keys' first step
 * is straight up and they are home 21 ticks later; no move_refused is read.
 *
 * What is read here, seed 2, the hand dealt, the keys in the left hand:
 *   - let go with no speed at that place: they go home, and the result (ahead.ts, restOfLetGo: `rule`; on the
 *     table itself the thing's `data.letGoRule`) names the rule and the thing that stands within their circle;
 *   - let go there at the hands' speed (2.5626, 0, -1.9986) m/s: the result names the rule;
 *   - let go with no speed 5 mm over the place the call answers: they lie there and no rule is named;
 *   - lying past the player's line and refused by the game (B1370, 1): the rule named is the game's refusal.
 * Each row prints what it read.
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import type { Card, GameEvent, SeatName } from "../src/game/events";
import { HAND, SEAT_NAMES, TABLE, cardOfThing, dealHands, deckCards, freePlaceNear, halfOf, placeOf, restOfLetGo, system, thingById } from "../src/scenes/table";

const clock = clockNumbers();
/** Where the hands' row lets the keys go, and the speed it lets them go with, m and m/s. */
const FROM: Vec3 = [0.12296, 0.77839, 0.19969];
const SPEED: Vec3 = [2.5626, 0, -1.9986];
const mm = (m: number) => (m * 1000).toFixed(1);
const Q: Quat = [0, 0, 0, 1];
const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null) => {
  const o = HAND.gripOffset;
  world.hands[side].wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q: Q };
  world.hands[side].holds = holds;
};
const setUp = () => {
  const world: World = emptyWorld(config, 2);
  const ctx: Ctx = { config, random: createRandom(2), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  step(5);
  const deck = deckCards(world.things).reverse().map(cardOfThing);
  const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((k) => deck[k * SEAT_NAMES.length + s])])) as Record<SeatName, Card[]>;
  step(dealHands(world.things, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 2);
  const keys = thingById(world.things, "keys")!;
  /** The left hand holds the keys still with their middle at `at`. */
  const hold = (at: Vec3) => {
    let grip: Vec3 = [at[0], at[1], at[2]];
    for (let i = 0; i < 3; i++) {
      setHand(world, "left", grip, "keys");
      step(i === 0 ? 3 : 1);
      grip = [grip[0] + at[0] - keys.p[0], grip[1] + at[1] - keys.p[1], grip[2] + at[2] - keys.p[2]];
    }
    setHand(world, "left", grip, "keys");
    step(8);
    expect(keys.heldBy, "the keys are in his left hand").toBe("left");
    expect(Math.hypot(keys.p[0] - at[0], keys.p[1] - at[1], keys.p[2] - at[2]), "the keys' middle from the place the hand holds them at, metres").toBeLessThan(0.001);
  };
  /** The hand lets go, holding still, and goes away; stepped until the keys lie. The ticks. */
  const letGo = (): number => {
    const o = HAND.gripOffset;
    const w = world.hands.left.wrist.p;
    setHand(world, "left", [w[0] + o[0], w[1] + o[1], w[2] + o[2]], null);
    step();
    setHand(world, "left", [-0.6, TABLE.feltY + 0.5, 0.9], null);
    let ticks = 1;
    for (; ticks < 900 && !(keys.where === "table" && keys.asleep && keys.data.path !== true && !("goN" in keys.data) && keys.data.letGo !== true); ticks++) step();
    return ticks;
  };
  return { world, things: world.things, step, tick: () => tick, keys, hold, letGo };
};
/**
 * The keys' home, read from the layout (layout.ts, PLACES, "keys"; the lead's B4913 (1), Dec 9, 2026). Until
 * then it stood here as the number (-0.39, 0.2), and two rows of this file went red when the trial hunk
 * 277d3d1c moved the keys to (-0.4135, 0.2086) (25.02 mm). THE MOVER IS 277d3d1c. The number itself is held by
 * one row of this file ("the keys' home is the layout's ..."): who moves the keys again moves that number, by name.
 */
const KEYS_AT = placeOf("keys").parts[0]!.at;
const HOME: [number, number] = [KEYS_AT[0], KEYS_AT[1]];
/** The keys' home as the number itself (the mover: 277d3d1c, from (-0.39, 0.2)). */
const HOME_PINNED: [number, number] = [-0.4135, 0.2086];
const fromHome = (t: Thing) => Math.hypot(t.p[0] - HOME[0], t.p[2] - HOME[1]);

describe("the let-go's result names the rule that sends a thing home (the lead's B1865, 2)", () => {
  it("the keys let go with no speed where the hands' row lets them go: they go home, and the result names the rule and the die that stands within their circle; the table itself says the same", () => {
    const n = setUp();
    n.hold(FROM);
    const ahead = restOfLetGo(n.things, "keys", FROM, [0, 0, 0], n.tick())!;
    const ticks = n.letGo();
    console.log(`MEASURED seed 2, the keys let go with no speed at (${FROM.join(", ")}): ahead, ${ahead.flew ? "they fall" : "taken by a way"}, at rest (${ahead.at.map((v) => v.toFixed(4)).join(", ")}) after ${ahead.ticks} ticks, RULE: ${ahead.rule}. On the table: at rest ${mm(fromHome(n.keys))} mm from their home after ${ticks} ticks, RULE: ${String(n.keys.data.letGoRule)}`);
    expect(ahead.flew, "ahead: taken by a way").toBe(false);
    expect(Math.hypot(ahead.at[0] - HOME[0], ahead.at[2] - HOME[1]), "ahead: at their home, metres").toBeLessThan(0.001);
    expect(ahead.rule, "ahead: the rule is named").toMatch(/^no fall is let: let go with no speed, its circle would come within 2 mm of dice\.[01], which stands$/);
    expect(fromHome(n.keys), "on the table: at their home, metres").toBeLessThan(0.001);
    expect(n.keys.data.letGoRule, "on the table: the same rule").toBe(ahead.rule);
  });

  it("the keys let go there at the hands' speed: the result names the rule that sends them home", () => {
    const n = setUp();
    n.hold(FROM);
    const ahead = restOfLetGo(n.things, "keys", FROM, SPEED, n.tick())!;
    console.log(`MEASURED seed 2, the keys let go at (${SPEED.join(", ")}) m/s from (${FROM.join(", ")}): ${ahead.flew ? "they fall" : "taken by a way"}, at rest (${ahead.at.map((v) => v.toFixed(4)).join(", ")}) after ${ahead.ticks} ticks, RULE: ${ahead.rule}`);
    expect(ahead.atRest).toBe(true);
    // Home by a way, or lying where they fell: with a way there is a rule, with none there is none.
    expect(ahead.rule === null, "a rule is named when, and only when, a way took them").toBe(ahead.flew);
    if (!ahead.flew) expect(ahead.rule, "the rule's name").toMatch(/^(no fall is let: let go with no speed, |it may not stay where it lay: )\S/);
  });

  it("the keys let go with no speed 5 mm over the place the call answers lie there, and no rule is named", () => {
    const n = setUp();
    n.hold([0.1, TABLE.feltY + 0.1, 0.3]);
    const at = freePlaceNear(n.things, "keys", [0.44, 0])!;
    expect(at, "the call answers a place").not.toBeNull();
    const over: Vec3 = [at[0], TABLE.feltY + 0.005 + halfOf(n.keys), at[1]];
    n.hold(over);
    const ahead = restOfLetGo(n.things, "keys", over, [0, 0, 0], n.tick())!;
    const ticks = n.letGo();
    const off = Math.hypot(n.keys.p[0] - at[0], n.keys.p[2] - at[1]);
    console.log(`MEASURED seed 2, the keys asked (0.44, 0), answered (${at[0].toFixed(4)}, ${at[1].toFixed(4)}), let go with no speed 5 mm over it: they lie ${mm(off)} mm from it after ${ticks} ticks, RULE: ${String(n.keys.data.letGoRule ?? null)}; ahead ${mm(Math.hypot(ahead.at[0] - at[0], ahead.at[2] - at[1]))} mm, RULE: ${ahead.rule}`);
    expect(off, "they lie at the answered place, metres").toBeLessThanOrEqual(0.01);
    expect(ahead.rule, "ahead: no rule").toBeNull();
    expect(n.keys.data.letGoRule, "on the table: no rule").toBeUndefined();
  });

  it("the keys' home is the layout's, and the layout's is (-0.4135, 0.2086): the number itself, moved there from (-0.39, 0.2) by 277d3d1c; the keys lie there as the table is made", () => {
    expect(HOME, "the keys' home in layout.ts (PLACES, keys, its one part), metres").toEqual(HOME_PINNED);
    expect(placeOf("keys").at, "the keys' place in layout.ts, metres").toEqual(HOME_PINNED);
    const n = setUp();
    const keys = thingById(n.things, "keys")!;
    console.log(`MEASURED the keys' home: layout.ts (${HOME[0]}, ${HOME[1]}); the keys as the table is made and the hand dealt lie ${(fromHome(keys) * 1000).toFixed(6)} mm from it, ${keys.where}`);
    expect(keys.where, "the keys as the table is made").toBe("table");
    expect(fromHome(keys), "the keys as the table is made, from their home, metres").toBeLessThan(1e-9);
  });
  it("the keys lying past the player's line and refused by the game go home, and the rule named is the game's refusal", () => {
    const n = setUp();
    const past: Vec3 = [0.1, TABLE.feltY + 0.005 + halfOf(n.keys), 0.02];
    n.hold(past);
    n.letGo();
    const lay = Math.hypot(n.keys.p[0] - past[0], n.keys.p[2] - past[2]);
    expect(lay, "let go past his line the keys lie where they were let go (his move), metres").toBeLessThanOrEqual(0.01);
    expect(n.keys.data.letGoRule, "no rule yet").toBeUndefined();
    n.world.game.happenings = [{ kind: "move_refused", tick: n.tick(), hand: 1, tried: "stake_keys", reason: "not_out_of_money", words: "" } as GameEvent];
    n.step();
    n.world.game.happenings = [];
    let ticks = 0;
    for (; ticks < 900 && fromHome(n.keys) > 0.001; ticks++) n.step();
    console.log(`MEASURED seed 2, the keys lying past his line at (${past[0]}, ${past[2]}), refused by the game: at their home after ${ticks} ticks, RULE: ${String(n.keys.data.letGoRule)}`);
    expect(fromHome(n.keys), "at their home, metres").toBeLessThan(0.001);
    expect(n.keys.data.letGoRule).toBe("the game refused it past the player's line");
  });
});

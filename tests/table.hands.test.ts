// What the hands and the game need from the table, as functions over world.things (kit/03-METHOD.md;
// src/core/CONTRACT.md): what a hand can grab near a point, hold and release with a velocity, a knock on the
// felt, and placing a thing back. Ticks are stepped; nothing waits.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Vec3, type World } from "../src/core/world";
import type { Pose } from "../src/core/world";
import { tablePort } from "../src/hands/table-port";
import {
  LINE, cardsOf, eyesOf, faceOf, moneyOf, pastTheLine, qAxis, fanShownTo,
  FAN_ID, HAND, KNOCK, MEN_SOLIDS, SEAT_NAMES, TABLE, cardOfThing, cardsAt, dealHands, deckCards, grabNear, grabbable, gripPointOf, halfOf, holdPointOf, homeOf,
  insideASolid, kindOf, placeBack, placeOf, radiusOf, system, thingById,
} from "../src/scenes/table";

const clock = clockNumbers();
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); } };
  return { world, things: world.things, step, tickNow: () => tick };
};
/** Puts the grip point of an unturned hand at a place. */
const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null) => {
  const o = HAND.gripOffset;
  world.hands[side].wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q: [0, 0, 0, 1] };
  world.hands[side].holds = holds;
};
const dealt = () => {
  const n = night();
  const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, deckCards(n.things).reverse().slice(s * 5, s * 5 + 5).map(cardOfThing)])) as Parameters<typeof dealHands>[1];
  n.step(dealHands(n.things, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 2);
  return n;
};

describe("what a hand can grab near a point", () => {
  it("is the nearest thing inside the grab radius, with the grip its kind takes; nothing when nothing is near", () => {
    const { things } = night();
    const glass = thingById(things, "glass.You")!;
    expect(grabNear(things, [glass.p[0], glass.p[1] + 0.02, glass.p[2]])).toBe("glass.You");
    expect(grabbable(things, glass.p)[0].grip).toBe(kindOf("glass").grip);
    // Just outside its side by more than the radius: not it.
    const beside: Vec3 = [glass.p[0], glass.p[1], glass.p[2] + radiusOf(glass) + HAND.grabRadiusM + 0.01];
    expect(grabbable(things, beside).some((g) => g.id === "glass.You")).toBe(false);
    expect(grabNear(things, [0, TABLE.feltY + 0.6, 0.3])).toBeNull();
    // Nearest first; every distance inside the radius; the same answer twice (it reads, it changes nothing).
    const near = grabbable(things, [glass.p[0] - 0.05, glass.p[1], glass.p[2]], 0.2);
    expect(near.length).toBeGreaterThan(1);
    for (let i = 1; i < near.length; i++) expect(near[i].distance).toBeGreaterThanOrEqual(near[i - 1].distance);
    expect(grabbable(things, [glass.p[0] - 0.05, glass.p[1], glass.p[2]], 0.2)).toEqual(near);
    // On a pile of stacks it is the top one.
    const top = things.list.filter((t) => t.kind === "stack" && t.owner === "You").sort((a, b) => b.p[1] - a.p[1])[0];
    expect(grabNear(things, [top.p[0], top.p[1] + 0.03, top.p[2]])).toBe(top.id);
  });

  it("is the whole row as one fan at the player's five cards, a single card once the fan is up, and never a man's cards", () => {
    const n = dealt();
    const row = cardsAt(n.things, "row", "You");
    for (const card of row) {
      const g = grabbable(n.things, [card.p[0], card.p[1] + 0.01, card.p[2]])[0];
      expect(g.id).toBe(FAN_ID);
      expect(g.grip).toBe("card fan");
    }
    // Sal's row lies on the table too, but it is not the player's fan: each is its own card.
    const sals = cardsAt(n.things, "row", "Sal")[2];
    // (A man's row is squeezed, card over card: the hand finds one of his cards there.)
    expect(cardsAt(n.things, "row", "Sal").map((t) => t.id)).toContain(grabNear(n.things, [sals.p[0], sals.p[1] + 0.01, sals.p[2]]));
    // The fan in the left hand: near one of its cards the other hand finds that card.
    setHand(n.world, "left", [0, TABLE.feltY + 0.25, 0.42], FAN_ID);
    n.step(2);
    const fan = cardsAt(n.things, "fan", "You");
    expect(fan.length).toBe(5);
    expect(fan.map((t) => t.id)).toContain(grabNear(n.things, fan[4].p));
    // A man's fan is in his hand: not to be taken.
    for (const t of cardsAt(n.things, "row", "Vince")) { t.data.spot = "fan"; t.where = "man"; t.p = holdPointOf("Vince"); }
    expect(grabNear(n.things, holdPointOf("Vince"))).toBeNull();
  });
});

describe("hold and release with a velocity", () => {
  it("a thing goes with the hand, and let go it leaves with the hand's own velocity and comes to rest", () => {
    const n = night();
    const die = thingById(n.things, "die.1") ?? n.things.list.find((t) => t.kind === "die")!;
    setHand(n.world, "right", [die.p[0], die.p[1] + 0.01, die.p[2]], die.id);
    n.step(2);
    expect(die.heldBy).toBe("right");
    expect(die.where).toBe("hand");
    // Carried: it is at the grip point on every tick.
    for (let i = 0; i < 20; i++) {
      setHand(n.world, "right", [0.1 + i * 0.005, TABLE.feltY + 0.3, 0.45 - i * 0.02], die.id);
      n.step(1);
      expect(die.p).toEqual(gripPointOf(n.world.hands.right.wrist));
    }
    // The hand was moving 0.3 m/s to +x and 1.2 m/s to -z when it let go: so is the die on the next tick (less a tick of air and fall).
    setHand(n.world, "right", [0.1 + 20 * 0.005, TABLE.feltY + 0.3, 0.45 - 20 * 0.02], null);
    n.step(1);
    expect(die.heldBy).toBeNull();
    expect(die.where).toBe("air");
    expect(die.v[0]).toBeCloseTo(0.3, 1);
    expect(die.v[2]).toBeCloseTo(-1.2, 1);
    expect(die.v[1]).toBeLessThan(0);
    let ticks = 0;
    while (!die.asleep && ticks < 1200) { n.step(1); ticks++; expect(insideASolid(die.p, halfOf(die), radiusOf(die)), `tick ${ticks}`).toBeNull(); }
    expect(die.asleep).toBe(true);
    expect(["table", "floor"]).toContain(die.where);
    // It went the way it was thrown.
    expect(die.p[2]).toBeLessThan(0.05);
  });

  it("let go with a still hand over the felt, a thing is set down where it was let go", () => {
    const n = night();
    const lighter = n.things.list.find((t) => t.kind === "lighter")!;
    setHand(n.world, "right", [lighter.p[0], lighter.p[1] + 0.005, lighter.p[2]], lighter.id);
    n.step(2);
    // Clear felt between the pot and the deck.
    const at: Vec3 = [0, TABLE.feltY + 0.02, -0.24];
    setHand(n.world, "right", at, lighter.id);
    n.step(3);
    setHand(n.world, "right", at, null);
    n.step(60);
    expect(lighter.asleep).toBe(true);
    expect(lighter.where).toBe("table");
    expect(Math.hypot(lighter.p[0] - at[0], lighter.p[2] - at[2])).toBeLessThan(0.01);
    expect(lighter.p[1]).toBeCloseTo(TABLE.feltY + halfOf(lighter), 6);
  });
});

describe("a knock on the felt", () => {
  const strike = (speed: number, holds: string | null = null, at: Vec3 = [0.05, 0, 0.36]) => {
    const n = night();
    n.step(2);
    if (holds) { const t = thingById(n.things, holds)!; setHand(n.world, "right", [t.p[0], t.p[1] + 0.01, t.p[2]], holds); n.step(2); }
    const knocks: World["things"]["happened"] = [];
    // The empty hand comes down on the felt at a steady speed and stops on it.
    for (let y = TABLE.feltY + 0.2; ; y -= speed / clock.tickHz) {
      setHand(n.world, "right", [at[0], Math.max(y, TABLE.feltY + 0.01), at[2]], holds);
      n.step(1);
      knocks.push(...n.things.happened.filter((h) => h.what === "knock"));
      if (y <= TABLE.feltY + 0.01) break;
    }
    n.step(5);
    knocks.push(...n.things.happened.filter((h) => h.what === "knock"));
    return { n, knocks };
  };

  it("is read once when an empty hand strikes the felt, with where and how hard", () => {
    const { knocks } = strike(1.5);
    expect(knocks.length).toBe(1);
    expect(knocks[0].id).toBe("hand:right");
    expect(knocks[0].on).toBe("felt");
    expect(knocks[0].speed).toBeCloseTo(1.5, 6);
    expect(knocks[0].at[0]).toBeCloseTo(0.05, 9);
    expect(knocks[0].at[1]).toBe(TABLE.feltY);
    expect(knocks[0].at[2]).toBeCloseTo(0.36, 9);
  });

  it("is not read for a hand set down gently, a hand that holds something, or a strike off the table", () => {
    expect(strike(KNOCK.minSpeed * 0.6).knocks.length).toBe(0);
    expect(strike(1.5, "glass.You").knocks.length).toBe(0);
    expect(strike(1.5, null, [1.4, 0, 1.2]).knocks.length).toBe(0);
  });

  it("makes the light things near it hop, and they come to rest on the felt again", () => {
    const n = night();
    n.step(2);
    const die = n.things.list.find((t) => t.kind === "die")!;
    const at: Vec3 = [die.p[0] + 0.06, 0, die.p[2] + 0.06];
    const before = [...die.p];
    let knocks = 0;
    let top = 0;
    for (let y = TABLE.feltY + 0.2; ; y -= 2 / clock.tickHz) {
      setHand(n.world, "left", [at[0], Math.max(y, TABLE.feltY + 0.01), at[2]], null);
      n.step(1);
      knocks += n.things.happened.filter((h) => h.what === "knock").length;
      top = Math.max(top, die.p[1] - before[1]);
      if (y <= TABLE.feltY + 0.01) break;
    }
    expect(knocks).toBe(1);
    for (let i = 0; i < 240; i++) { n.step(1); top = Math.max(top, die.p[1] - before[1]); expect(insideASolid(die.p, halfOf(die), radiusOf(die))).toBeNull(); }
    // A hop to be seen: a few millimetres for this knock a hand's breadth away (KNOCK's numbers are stand-ins).
    expect(top).toBeGreaterThan(0.002);
    expect(top).toBeLessThan(0.02);
    expect(die.asleep).toBe(true);
    expect(die.where).toBe("table");
    // The heavy glass did not move.
    expect(thingById(n.things, "glass.You")!.asleep).toBe(true);
  });
});

describe("placing a thing back", () => {
  it("puts it back in the world through a man's hand to where it belongs, never popped in front of the player", () => {
    const n = night();
    n.step(2);
    // A man's glass, not the player's own: his own is never dropped and does not leave the felt (B1295, 3 ii; tests/table.letgo.test.ts).
    const glass = thingById(n.things, "glass.Donnie")!;
    const home = homeOf(n.things, glass)!;
    expect(Math.hypot(home.at[0] - glass.p[0], home.at[1] - glass.p[2])).toBeLessThan(1e-9);
    // Let go from a still hand 60 mm over the floor. (RESTATED Dec 15, 2026, with the lead's B8053, batch 5: this
    // row threw the glass at the far wall to get it onto the floor. A glass that meets the wall or the floor
    // at 2.5 m/s or faster now breaks and is brought back whole 3 s later by the table itself
    // (tests/table.breaks). What this row asks, that a whole glass stays where it fell until someone places it
    // back and then comes through a man's hand, is asked of a glass that did not break.)
    setHand(n.world, "right", [glass.p[0], glass.p[1], glass.p[2]], glass.id);
    n.step(2);
    setHand(n.world, "right", [0.56, halfOf(glass) + 0.06, 1.3], glass.id);
    n.step(12);
    setHand(n.world, "right", [0.56, halfOf(glass) + 0.06, 1.3], null);
    for (let i = 0; i < 900 && !glass.asleep; i++) n.step(1);
    expect(glass.data.broken, "it did not break").toBeUndefined();
    expect(glass.asleep).toBe(true);
    expect(glass.where).toBe("floor");
    const lay: Vec3 = [glass.p[0], glass.p[1], glass.p[2]];
    // A glass is not one of shop.alwaysComeBack: it stays where it fell until someone places it back.
    n.step(200);
    expect(glass.p).toEqual(lay);
    const t0 = n.tickNow();
    expect(placeBack(n.things, glass.id, t0, clock, "Donnie")).toBe(true);
    // At once it is in the man's hand, not at its place and not before the player.
    expect(glass.where).toBe("man");
    expect(glass.p).toEqual(holdPointOf("Donnie"));
    const seen: Vec3[] = [];
    let ticks = 0;
    while (!(glass.asleep && glass.where === "table") && ticks < 600) {
      n.step(1); ticks++;
      seen.push([glass.p[0], glass.p[1], glass.p[2]]);
      expect(insideASolid(glass.p, halfOf(glass), radiusOf(glass)), `tick ${ticks}`).toBeNull();
    }
    expect(ticks).toBeLessThanOrEqual(Math.round(config.shop.returnSeconds * clock.tickHz) + 2);
    expect(Math.hypot(glass.p[0] - home.at[0], glass.p[2] - home.at[1])).toBeLessThan(1e-9);
    expect(glass.p[1]).toBeCloseTo(TABLE.feltY + halfOf(glass), 6);
    // It travelled: no tick moves it farther than a toss does, so it never jumps to its place.
    for (let i = 1; i < seen.length; i++) expect(Math.hypot(seen[i][0] - seen[i - 1][0], seen[i][1] - seen[i - 1][1], seen[i][2] - seen[i - 1][2])).toBeLessThan(0.1);
    expect(placeBack(n.things, "no such thing", n.tickNow(), clock)).toBe(false);
    void MEN_SOLIDS; void placeOf;
  });
});

describe("the hands unit's own word of what it holds (world.hands.more)", () => {
  it("puts a held thing exactly where the grip says, and lets it go with the real hand's speed and spin", () => {
    const n = night();
    n.step(2);
    // A man's glass, not the player's own: his own takes no speed from the hand (below).
    const glass = thingById(n.things, "glass.Donnie")!;
    const at: Pose = { p: [0.21, TABLE.feltY + 0.31, 0.47], q: qAxis([0, 0, 1], 0.25) };
    n.world.hands.right.holds = glass.id;
    n.world.hands.more.right.thing = at;
    n.step(2);
    expect(glass.heldBy).toBe("right");
    expect(glass.p).toEqual(at.p);
    expect(glass.q).toEqual(at.q);
    // Let go: the wrist has not moved at all, but the real hand was moving, and had been for the four
    // ticks a throw is read from (HAND.throwTicks, ruling B356: the last few ticks, not the last alone).
    n.world.hands.more.right.v = [0.5, 1.5, -2];
    n.step(HAND.throwTicks - 1);
    n.world.hands.right.holds = null;
    n.world.hands.more.right.thing = null;
    n.step(1);
    expect(glass.heldBy).toBeNull();
    expect(glass.v[0]).toBeCloseTo(0.5, 1);
    expect(glass.v[2]).toBeCloseTo(-2, 1);
    expect(glass.v[1]).toBeGreaterThan(1.2);
    for (let i = 0; i < 900 && !glass.asleep; i++) { n.step(1); expect(insideASolid(glass.p, halfOf(glass), radiusOf(glass))).toBeNull(); }
    expect(glass.asleep).toBe(true);
    // The player's own glass, let go from the same grip with the same real hand's speed: it takes none of it and is
    // never dropped (B1295, 3 ii). It goes down upright to the felt, in steps under 60 mm.
    const own = thingById(n.things, "glass.You")!;
    n.world.hands.right.holds = own.id;
    n.world.hands.more.right.thing = at;
    n.world.hands.more.right.v = [0, 0, 0];
    n.step(2);
    expect(own.heldBy).toBe("right");
    expect(own.p).toEqual(at.p);
    n.world.hands.more.right.v = [0.5, 1.5, -2];
    n.step(HAND.throwTicks - 1);
    n.world.hands.right.holds = null;
    n.world.hands.more.right.thing = null;
    let was: Vec3 = [own.p[0], own.p[1], own.p[2]];
    n.step(1);
    expect(own.heldBy).toBeNull();
    expect(own.v).toEqual([0, 0, 0]);
    for (let i = 0; i < 900 && !(own.asleep && own.data.path !== true); i++) {
      expect(Math.hypot(own.p[0] - was[0], own.p[1] - was[1], own.p[2] - was[2]), `its step in tick ${i} after the let-go, m`).toBeLessThanOrEqual(0.06);
      expect(own.q[0] ** 2 + own.q[2] ** 2, `upright in tick ${i}`).toBeLessThan(1e-12);
      expect(insideASolid(own.p, halfOf(own), radiusOf(own))).toBeNull();
      was = [own.p[0], own.p[1], own.p[2]];
      n.step(1);
    }
    expect([own.asleep, own.where, own.data.path === true]).toEqual([true, "table", false]);
    expect(own.p[1]).toBeCloseTo(TABLE.feltY + halfOf(own), 6);
    expect(Math.hypot(own.p[0], own.p[2])).toBeLessThan(TABLE.feltRadius - radiusOf(own));
  });

  it("takes the fan as the hands' plate (its own y the way the faces look): faces to the player, backs to the men", () => {
    const n = dealt();
    n.world.hands.left.holds = FAN_ID;
    // A plate stood up with its face toward the player (+z) and its cards running up.
    n.world.hands.more.left.thing = { p: [0, TABLE.feltY + 0.22, 0.42], q: qAxis([1, 0, 0], Math.PI / 2) };
    n.step(2);
    const fan = cardsAt(n.things, "fan", "You");
    expect(fan.length).toBe(5);
    for (const t of fan) {
      expect(t.heldBy).toBe("left");
      expect(faceOf(t)[2]).toBeGreaterThan(0.9);
      expect(t.p[1]).toBeGreaterThan(TABLE.feltY + 0.22);
    }
    expect(fanShownTo(n.things, "You", ["Sal", "Vince", "Donnie"])).toEqual([]);
    // A single card pinched out with the other hand: its middle where the grip says, its face the plate's own y.
    const one = fan[2];
    const pose: Pose = { p: [0.2, TABLE.feltY + 0.3, 0.4], q: qAxis([1, 0, 0], Math.PI / 2) };
    n.world.hands.right.holds = one.id;
    n.world.hands.more.right.thing = pose;
    n.step(2);
    for (let a = 0; a < 3; a++) expect(one.p[a]).toBeCloseTo(pose.p[a], 9);
    expect(faceOf(one)[2]).toBeGreaterThan(0.999);
    expect(cardsAt(n.things, "fan", "You").length).toBe(4);
    expect(cardsOf(n.things).length).toBe(52);
  });
});

describe("the table behind the hands' port (src/hands/table-port.ts, the one port)", () => {
  it("gives the felt, table and betting line, rail, knock limits and eyes from the table's own layout", () => {
    const { world } = night();
    const layout = tablePort.layout(world);
    // The felt's radius and the rail's rise were added to the port by the hands (pass 12: the palm stays clear of the rail);
    // read here from the table's own TABLE, not typed again (the lead's ruling B356).
    expect(layout).toEqual({
      feltY: TABLE.feltY, tableRadius: config.seat.tableDiameterM / 2, lineRadius: LINE.radius,
      feltRadius: TABLE.feltRadius, railRise: TABLE.railRise,
      knock: { nearM: KNOCK.nearM, minSpeed: KNOCK.minSpeed },
      menEyes: { Donnie: eyesOf("Donnie"), Vince: eyesOf("Vince"), Sal: eyesOf("Sal") },
    });
    expect(Object.isFrozen(layout.knock)).toBe(true);
    const solids = tablePort.solids(world);
    expect(solids.filter((s) => s.kind === "ball").length).toBe(6);
    expect(solids.filter((s) => s.kind === "room").length).toBe(1);
  });

  it("offers the row of five as one fan, and the player's cards with their places", () => {
    const n = dealt();
    const row = cardsAt(n.things, "row", "You");
    const near = tablePort.near(n.world, [row[2].p[0], row[2].p[1] + 0.01, row[2].p[2]], HAND.grabRadiusM, "right");
    expect(near[0].id).toBe(FAN_ID);
    expect(near[0].kind).toBe("fan");
    expect(near[0].flat).toBe(true);
    expect(tablePort.shape(n.world, FAN_ID)!.p[0]).toBeCloseTo(row[2].p[0], 9);
    expect(tablePort.shape(n.world, "glass.You")!.radius).toBeCloseTo(kindOf("glass").size[0] / 2, 12);
    expect(tablePort.shape(n.world, "nothing")).toBeNull();
    const cards = tablePort.playerCards(n.world);
    expect(cards.map((c) => c.place)).toEqual([0, 1, 2, 3, 4]);
    for (const c of cards) expect([c.faceUp, c.inFan, c.onFelt, c.pastLine, c.atRest, c.heldBy]).toEqual([false, true, true, false, true, null]);
    expect(tablePort.playerThingsBusy(n.world, "cards")).toBe(false);
    // The fan is offered once among everything a hand can grab, and none of its cards beside it.
    const all = tablePort.all(n.world);
    expect(all.filter((s) => s.id === FAN_ID).length).toBe(1);
    for (const t of row) expect(all.some((s) => s.id === t.id)).toBe(false);
    expect(all.some((s) => s.id === "glass.You")).toBe(true);
    // In the left hand: busy; the right hand is offered its single cards, the left hand is not.
    setHand(n.world, "left", [0, TABLE.feltY + 0.25, 0.42], FAN_ID);
    n.step(2);
    expect(tablePort.playerThingsBusy(n.world, "cards")).toBe(true);
    const fan = cardsAt(n.things, "fan", "You");
    expect(tablePort.near(n.world, fan[4].p, 0.03, "right").some((s) => s.kind === "card")).toBe(true);
    expect(tablePort.near(n.world, fan[4].p, 0.03, "left").some((s) => s.kind === "card")).toBe(false);
    for (const c of tablePort.playerCards(n.world)) expect([c.inFan, c.onFelt, c.heldBy]).toEqual([true, false, "left"]);
  });

  it("counts the player's money past the line as the table's own count does", () => {
    const n = night();
    n.step(2);
    expect(tablePort.pastTheLine(n.world)).toEqual({ money: [], cards: [], keys: false });
    const money = tablePort.playerMoney(n.world);
    expect(money.reduce((sum, m) => sum + m.units, 0)).toBe(config.game.startStacks + (config.game.startRolls * config.game.rollValue) / config.game.stackValue);
    expect(money.every((m) => !m.pastLine)).toBe(true);
    const top = moneyOf(n.things, "You").filter((t) => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0];
    setHand(n.world, "right", [top.p[0], top.p[1] + 0.01, top.p[2]], top.id);
    n.step(3);
    expect(tablePort.playerThingsBusy(n.world, "money")).toBe(true);
    setHand(n.world, "right", [0.02, TABLE.feltY + 0.03, 0.08], top.id);
    n.step(3);
    setHand(n.world, "right", [0.02, TABLE.feltY + 0.03, 0.08], null);
    n.step(40);
    expect(tablePort.playerThingsBusy(n.world, "money")).toBe(false);
    expect(tablePort.pastTheLine(n.world).money).toEqual([{ id: top.id, units: 1 }]);
    expect(pastTheLine(n.things, "You").stacks).toBe(1);
    expect(tablePort.playerMoney(n.world).find((m) => m.id === top.id)!.pastLine).toBe(true);
  });
});

// THE TAKE-OFF, THE TABLE'S PART (B930 (2), B1396 (5)): src/scenes/table/takeoff.ts. The shop names a thing in
// world.shop.takeOff; from since + 48 it is Sal's, it stands to since + 60, goes its way off the table and is
// "away" at since + 196. The shop's field is written here by hand, as the shop's engine writes it.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import {
  BOUGHT, LET_GO, SAL_REACH, SIM, TABLE, TAKE_WAY, footprintOf, gapBetween, grabbable, hasKind, hold, isFlat, isLetGoThing, isTakenOff, kindOf, mayTakeOff, release, standsYet, stepTakenOff, supportOf, system, takeHoldOffset, takeSide, thingById,
} from "../src/scenes/table";
import { TAKE_OFF, takeOffChoice } from "../src/shop/takeoff";
import { TAKE_OFF_TICKS, takeOffPlanAtAge } from "../src/scenes/sal/built/takeoff";

const clock = clockNumbers();
const slideTicks = Math.max(1, Math.round(config.shop.slideAcrossSeconds * clock.tickHz));
const mm = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 1000;

const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; } };
  /** One order served as the shop serves it, to rest. */
  const buy = (uid: string, item: string): Thing[] => {
    world.shop.serve = { uid, item, phase: "sliding", since: tick - 1 };
    step(slideTicks + 2);
    world.shop.serve = null;
    world.shop.bought.push({ uid, item, tick: tick - 1 });
    step(90);
    return world.things.list.filter((t) => t.data?.bought === uid);
  };
  /** The shop names a thing on this tick: the table reads it from the next. */
  const name = (id: string): number => { world.shop.takeOff = { thing: id, since: tick }; return tick; };
  return { world, step, buy, name, tick: () => tick };
};
const others = (world: World, id: string): Map<string, Vec3> => new Map(world.things.list.filter((t) => t.id !== id && t.where !== "away").map((t) => [t.id, [t.p[0], t.p[1], t.p[2]] as Vec3]));
const topOf = (t: Thing): number => t.p[1] + kindOf(t.kind).size[1] / 2;
/** The items the serve puts on the felt within Sal's reach on the table as a night sets it. */
const ITEMS = Object.keys(BOUGHT);

describe("the take-off's numbers are the shop's and Sal's", () => {
  it("the ticks and Sal's three places", () => {
    expect(TAKE_WAY.touchTicks).toBe(TAKE_OFF.touchTicks);
    expect(TAKE_WAY.liftTicks).toBe(TAKE_OFF.liftTicks);
    expect(TAKE_WAY.awayTicks).toBe(TAKE_OFF.awayTicks);
    expect(TAKE_WAY.touchTicks).toBe(TAKE_OFF_TICKS.touch);
    expect(TAKE_WAY.liftTicks).toBe(TAKE_OFF_TICKS.lift);
    expect(TAKE_WAY.outTicks).toBe(TAKE_OFF_TICKS.railOut);
    expect(TAKE_WAY.awayTicks).toBe(TAKE_OFF_TICKS.away);
    // Sal's hand at 156, 176 and just before 196, by his own file, for his left hand.
    const snap = { thingId: "x", since: 0, kindName: "lighter", side: "L" as const, restP: [0.2, TABLE.feltY + 0.01, -0.2] as Vec3, restQ: [0, 0, 0, 1] as [number, number, number, number], lastAge: 0 };
    const sh = { L: SAL_REACH.shoulder.left, R: SAL_REACH.shoulder.right };
    const at = (age: number) => takeOffPlanAtAge(snap, null, age, sh, sh, SAL_REACH.palmM)!.target;
    const room = (p: Vec3): Vec3 => [p[0], TABLE.feltY + p[1], p[2]];
    expect(mm(at(156), room(TAKE_WAY.out))).toBeLessThan(1e-6);
    expect(mm(at(176), room(TAKE_WAY.drop))).toBeLessThan(1e-6);
    expect(mm(at(195.999999), room(TAKE_WAY.under))).toBeLessThan(1e-3);
  });
});

describe("mayTakeOff: the shop's question", () => {
  it("yes for a bought thing at rest within Sal's reach; no for the rest; it writes nothing", () => {
    const n = night();
    n.step(3);
    const [t] = n.buy("bought.1", "lighter");
    const list = n.world.things.list;
    expect(t.where).toBe("table");
    const before = JSON.stringify(list);
    expect(mayTakeOff(list, t), "at rest where Sal put it").toBe(true);
    // The shop's own choice with the table's function: the one bought thing.
    expect(takeOffChoice(list, mayTakeOff)?.id).toBe(t.id);
    const ashtray = thingById(n.world.things, "ashtray")!;
    expect(mayTakeOff(list, ashtray), "not bought").toBe(false);
    expect(JSON.stringify(list), "nothing written").toBe(before);
    const asked = (change: (c: Thing, all: Thing[]) => void): boolean => {
      const copy = structuredClone(list) as Thing[];
      const c = copy.find((g) => g.id === t.id)!;
      change(c, copy);
      return mayTakeOff(copy, c);
    };
    expect(asked((c) => { c.heldBy = "left"; c.where = "hand"; }), "in a hand").toBe(false);
    expect(asked((c) => { c.data.path = true; }), "on a way").toBe(false);
    expect(asked((c) => { c.data.tip = true; }), "on its side").toBe(false);
    expect(asked((c) => { c.asleep = false; c.v = [0.2, 0, 0]; }), "moving").toBe(false);
    expect(asked((c) => { c.where = "floor"; }), "on the floor").toBe(false);
    expect(asked((c) => { c.p = [0.05, c.p[1], 0.4]; }), "by the player, out of Sal's reach").toBe(false);
    expect(asked((c) => { c.p = [0.2, c.p[1], -0.5]; }), "on the rail").toBe(false);
    expect(asked((c, all) => { const card = all.find((g) => g.kind === "card")!; card.where = "table"; card.heldBy = null; card.data.path = false; card.p = [c.p[0], c.p[1] + 0.01, c.p[2]]; }), "a card on it").toBe(false);
    expect(asked((c, all) => { const s = all.find((g) => g.kind === "stack")!; s.p = [c.p[0] + 0.02, c.p[1] + 0.01, c.p[2]]; }), "a stack over its outline").toBe(false);
    expect(asked((c, all) => { const s = all.find((g) => g.kind === "stack")!; s.p = [c.p[0] + 0.02, c.p[1] + 0.05, c.p[2]]; s.heldBy = "right"; s.where = "hand"; }), "a stack in a hand over it").toBe(false);
    expect(asked((c, all) => { const s = all.find((g) => g.kind === "stack")!; s.p = [c.p[0] + 0.3, c.p[1] + 0.01, c.p[2]]; }), "a stack beside it").toBe(true);
    expect(mayTakeOff(list, null as unknown as Thing)).toBe(false);
    expect(mayTakeOff(null as unknown as Thing[], t)).toBe(false);
  });
});

describe("the named thing goes off the table by Sal's hand", () => {
  const rows: string[] = [];
  /** Each item where the serve leaves it; and three moved by the player to other places Sal reaches, two of them on his right. */
  const CASES: [string, [number, number] | null][] = [...ITEMS.map((item): [string, null] => [item, null]), ["lighter", [-0.2, -0.1]], ["glass", [-0.26, -0.16]], ["whiskey_bottle", [0.12, -0.24]]];
  for (const [name, place] of CASES) {
    const item = place ? `${name} at (${place[0]}, ${place[1]})` : name;
    it(`${item}: still to since + 60, no hand takes it from since + 48, away at since + 196, nothing else moved`, () => {
      const n = night();
      n.step(3);
      const made = n.buy("bought.1", name);
      const t = made[0];
      if (place) { t.p = [place[0], t.p[1], place[1]]; n.step(30); }
      if (t.where !== "table" || !mayTakeOff(n.world.things.list, t)) {
        rows.push(`${item}: not asked (where ${t.where}; mayTakeOff ${mayTakeOff(n.world.things.list, t)})`);
        return;
      }
      const rest: Vec3 = [t.p[0], t.p[1], t.p[2]];
      const restQ = [...t.q];
      const was = others(n.world, t.id);
      const kind = kindOf(t.kind);
      const side = takeSide(rest[0]);
      const off = takeHoldOffset(kind, side);
      const snap = { thingId: t.id, since: 0, kindName: t.kind, side: side === 1 ? ("L" as const) : ("R" as const), restP: rest, restQ: [...t.q] as [number, number, number, number], lastAge: 0 };
      const sh = { L: SAL_REACH.shoulder.left, R: SAL_REACH.shoulder.right };
      const since = n.name(t.id);
      let longest = 0;
      let leastOver = Infinity;
      let leastRail = Infinity;
      let leastUnder = Infinity;
      let handOff = 0;
      let handOffOut = 0;
      let handStep = 0;
      let lastHand: Vec3 | null = null;
      let prev: Vec3 = rest;
      let awayAt = -1;
      for (let age = 1; age <= 230; age++) {
        // The world of tick since + age is made by the step of tick since + age - 1... the table steps tick `tick` and reads the field's age there.
        n.step(1);
        const a = n.tick() - 1 - since;
        const p: Vec3 = [t.p[0], t.p[1], t.p[2]];
        if ((t.where as string) === "away") { if (awayAt < 0) awayAt = a; continue; }
        if (a <= TAKE_WAY.liftTicks) expect(mm(p, rest), `${item}: still at age ${a}`).toBe(0);
        if (a >= TAKE_WAY.touchTicks) {
          expect(isTakenOff(t), `${item}: Sal's at age ${a}`).toBe(true);
          expect(grabbable(n.world.things, p, 0.2).some((g) => g.id === t.id), `${item}: offered to a hand at age ${a}`).toBe(false);
          expect(hold(n.world.things, t.id, "left", { p, q: [0, 0, 0, 1] }), `${item}: taken by a hand at age ${a}`).toBe(false);
          expect(t.heldBy).toBe(null);
        } else expect(isTakenOff(t), `${item}: the player's before the touch (age ${a})`).toBe(false);
        longest = Math.max(longest, mm(p, prev));
        prev = p;
        expect([...t.q], `${item}: turned at age ${a}`).toEqual(restQ);
        // Over what stands: where its outline is over a thing's, its underside is over that thing's top.
        const under = p[1] - kind.size[1] / 2;
        const poly = footprintOf(t);
        for (const g of n.world.things.list) {
          if (g.id === t.id || g.where !== "table" || !hasKind(g.kind) || a <= TAKE_WAY.liftTicks || p[1] < TABLE.feltY) continue;
          if (Math.hypot(g.p[0] - p[0], g.p[2] - p[2]) > 0.5) continue;
          if (gapBetween(poly, footprintOf(g)) < 0.002) leastOver = Math.min(leastOver, under - topOf(g));
        }
        // The table's top and rail: while any of it is over the table outside the felt it is over the rail, or its top is under the table's top.
        const far = Math.hypot(p[0], p[2]);
        const r = Math.max(...poly.map((q) => Math.hypot(q[0] - p[0], q[1] - p[2])));
        if (far + r > TABLE.feltRadius && far - r < TABLE.radius) {
          const overRail = under - (TABLE.feltY + TABLE.railRise);
          const underTop = TABLE.feltY - TAKE_WAY.underTopM - (p[1] + kind.size[1] / 2);
          // Over the rail by 2 mm, or under the top (the way's own TAKE_WAY.underTopM, to the float).
          if (underTop >= -1e-9) leastUnder = Math.min(leastUnder, underTop);
          else leastRail = Math.min(leastRail, overRail);
        }
        // Sal's hand by his own file, with the live thing: where his palm is from where it holds the thing.
        if (a > TAKE_WAY.liftTicks && a < TAKE_WAY.awayTicks) {
          const plan = takeOffPlanAtAge(snap, t, a, sh, sh, SAL_REACH.palmM)!;
          const want: Vec3 = [p[0] + off[0], p[1] + off[1], p[2] + off[2]];
          if (mm(p, rest) > 5) { const d = mm(plan.target, want); if (a < TAKE_WAY.outTicks) handOff = Math.max(handOff, d); else handOffOut = Math.max(handOffOut, d); }
          if (lastHand) handStep = Math.max(handStep, mm(plan.target, lastHand));
          lastHand = [plan.target[0], plan.target[1], plan.target[2]];
        }
      }
      expect(awayAt, `${item}: away at`).toBe(TAKE_WAY.awayTicks);
      expect(longest, `${item}: longest step, mm`).toBeLessThanOrEqual(TAKE_WAY.stepM * 1000);
      expect(leastOver, `${item}: least height over a thing under it, m`).toBeGreaterThanOrEqual(0.002);
      expect(leastRail, `${item}: least height over the rail, m`).toBeGreaterThanOrEqual(0.002);
      let moved = 0;
      for (const g of n.world.things.list) { const w = was.get(g.id); if (w && g.where !== "away") moved = Math.max(moved, mm(g.p, w)); }
      expect(moved, `${item}: another thing moved, mm`).toBeLessThanOrEqual(0.5);
      expect(TAKE_WAY_KEYS_LEFT(t), `${item}: the way's keys left on it`).toBe(0);
      rows.push(`${item}: rest (${rest[0].toFixed(3)}, ${rest[2].toFixed(3)}) side ${side}; away at +${awayAt}; longest step ${longest.toFixed(1)} mm; least over a thing ${Number.isFinite(leastOver) ? (leastOver * 1000).toFixed(1) : "none under"} mm; least over the rail ${(leastRail * 1000).toFixed(1)} mm, its top under the felt by ${Number.isFinite(leastUnder) ? (leastUnder * 1000 + TAKE_WAY.underTopM * 1000).toFixed(1) : "(never under the table)"} mm at least where it is under the table; others moved ${moved.toFixed(2)} mm; Sal's palm from its hold ${handOff.toFixed(1)} mm at most to +155 and ${handOffOut.toFixed(1)} mm from +156, his palm's longest step ${handStep.toFixed(1)} mm`);
    });
  }
  it("the rows", () => {
    console.log(`ROWS take-off, ${rows.length} cases:\n${rows.join("\n")}`);
    expect(rows.filter((r) => !r.includes("not asked")).length).toBe(20);
  });
});
const TAKE_WAY_KEYS_LEFT = (t: Thing): number => Object.keys(t.data).filter((k) => k.startsWith("take")).length;

describe("the field's other ends", () => {
  it("named and taken back before the touch: the thing never moves and a hand may take it", () => {
    const n = night();
    n.step(3);
    const [t] = n.buy("bought.1", "lighter");
    const rest: Vec3 = [t.p[0], t.p[1], t.p[2]];
    n.name(t.id);
    n.step(40);
    n.world.shop.takeOff = null;
    n.step(200);
    expect(mm(t.p, rest)).toBe(0);
    expect(t.where).toBe("table");
    expect(isTakenOff(t)).toBe(false);
    expect(grabbable(n.world.things, t.p, 0.1).some((g) => g.id === t.id)).toBe(true);
  });
  it("the field goes to null after the touch: the thing still goes its whole way", () => {
    const n = night();
    n.step(3);
    const [t] = n.buy("bought.1", "lighter");
    const since = n.name(t.id);
    n.step(TAKE_WAY.touchTicks + 3);
    expect(isTakenOff(t)).toBe(true);
    n.world.shop.takeOff = null;
    n.step(TAKE_WAY.awayTicks - TAKE_WAY.touchTicks - 3);
    expect(n.tick() - since).toBe(TAKE_WAY.awayTicks);
    expect(t.where).not.toBe("away");
    n.step(1);
    expect(t.where).toBe("away");
  });
  it("in the player's hand at the touch: it is not taken out of the hand, and not taken later", () => {
    const n = night();
    n.step(3);
    const [t] = n.buy("bought.1", "lighter");
    n.name(t.id);
    n.step(TAKE_WAY.touchTicks - 2);
    expect(hold(n.world.things, t.id, "right", { p: [t.p[0], t.p[1] + 0.1, t.p[2]], q: [0, 0, 0, 1] })).toBe(true);
    n.step(300);
    expect(t.heldBy).toBe("right");
    expect(isTakenOff(t)).toBe(false);
  });
  it("first seen after the lift began: it is left where it lies", () => {
    const n = night();
    n.step(3);
    const [t] = n.buy("bought.1", "lighter");
    const rest: Vec3 = [t.p[0], t.p[1], t.p[2]];
    n.world.shop.takeOff = { thing: t.id, since: n.tick() - TAKE_WAY.liftTicks - 1 };
    n.step(200);
    expect(mm(t.p, rest)).toBe(0);
    expect(isTakenOff(t)).toBe(false);
  });
  it("a thing that is not on the list, and numbers that are no numbers: nothing is written", () => {
    const n = night();
    n.step(3);
    const before = JSON.stringify(n.world.things.list);
    stepTakenOff(n.world.things, { thing: "bought.99", since: 0 }, 50);
    stepTakenOff(n.world.things, { thing: "ashtray", since: Number.NaN }, 50);
    stepTakenOff(n.world.things, { thing: "ashtray", since: 0 }, Number.NaN);
    stepTakenOff(n.world.things, { thing: "ashtray", since: 0 }, 50);
    expect(JSON.stringify(n.world.things.list)).toBe(before);
  });
});

// B1428 (2)(e), the lead, Dec 6, 2026: "From +48 to +60 a thing dropped on the taken thing is not held up by it:
// not as it should be. A thing that lands on it in those ticks rests on it until it leaves and then comes down
// by the table's own rule." On this table a thing let go over a standing thing is put down beside it (letgo.ts,
// B357), and only a flat thing holds up what lies on it (the pile rule): so the rows read the touched thing as
// the same thing not touched.
describe("what comes down on the thing Sal has touched, before he lifts it (B1428, 2 e)", () => {
  const rows: string[] = [];
  const LET_GO_THINGS = ["keys", "glass", "roll", "house_card"] as const;
  /** One night: the item served, named or not, and `what` let go 30 mm over its top with no speed at since + 50. */
  const run = (item: string, what: string, taken: boolean) => {
    const n = night();
    n.step(3);
    const t = n.buy("bought.1", item)[0];
    if (!t || t.where !== "table" || !mayTakeOff(n.world.things.list, t)) return null;
    const g = n.world.things.list.find((x) => x.kind === what && isLetGoThing(x) && x.where === "table" && x.heldBy === null && (x.owner === "You" || what !== "roll"))!;
    const poly = footprintOf(t);
    const top = topOf(t);
    const since = taken ? n.name(t.id) : n.tick();
    n.step(TAKE_WAY.touchTicks + 2);
    const half = kindOf(g.kind).size[1] / 2;
    expect(hold(n.world.things, g.id, "right", { p: [t.p[0], top + 0.05, t.p[2]], q: [0, 0, 0, 1] }), `${item}, ${what}: held`).toBe(true);
    g.p = [t.p[0], top + 0.03 + half, t.p[2]];
    release(n.world.things, g.id, [0, 0, 0]);
    const way: Vec3[] = [];
    let sunk = 0;
    while (n.tick() - since < TAKE_WAY.liftTicks) {
      n.step(1);
      way.push([g.p[0], g.p[1], g.p[2]]);
      // Its outline over the thing's, seen from above: how far its underside is under the thing's top.
      if (gapBetween(poly, footprintOf(g)) <= 0) sunk = Math.max(sunk, top - (g.p[1] - half));
    }
    n.step(260);
    return { t, g, way, sunk, list: n.world.things.list };
  };
  for (const item of ITEMS) {
    it(`${item}: the keys, the glass, the roll and the house card let go over it at since + 50 go as over the same thing not touched`, () => {
      for (const what of LET_GO_THINGS) {
        const plain = run(item, what, false);
        const taken = run(item, what, true);
        if (!plain || !taken) { rows.push(`${item}: not asked`); return; }
        // Not into it: the bar is the thing not touched (0 there).
        expect(plain.sunk, `${item}, ${what}: sunk into the thing not touched, m`).toBe(0);
        expect(taken.sunk * 1000, `${item}, ${what}: sunk into the touched thing, mm`).toBe(0);
        // The same way, tick for tick, to the lift.
        let off = 0;
        for (let i = 0; i < plain.way.length; i++) off = Math.max(off, mm(taken.way[i], plain.way[i]));
        expect(off, `${item}, ${what}: off the way it goes over the thing not touched, mm`).toBe(0);
        // After it has left: at rest on what is under it, by the table's own rule; the thing itself away.
        const g = taken.g;
        expect(taken.t.where, `${item}, ${what}: the touched thing`).toBe("away");
        expect(g.where, `${item}, ${what}: where`).toBe("table");
        expect(g.heldBy).toBe(null);
        expect(Boolean(g.data.path), `${item}, ${what}: still on a way`).toBe(false);
        const over = g.p[1] - kindOf(g.kind).size[1] / 2 - supportOf(taken.list, g);
        expect(Math.abs(over) * 1000, `${item}, ${what}: over what is under it at the end, mm`).toBeLessThanOrEqual(0.001);
        rows.push(`${item}, ${what}: sunk ${(taken.sunk * 1000).toFixed(1)} mm (not touched ${(plain.sunk * 1000).toFixed(1)}); off the other's way ${off.toFixed(3)} mm over ${plain.way.length} ticks; at the end (${g.p[0].toFixed(3)}, ${g.p[2].toFixed(3)}) ${(over * 1000).toFixed(3)} mm over what is under it`);
      }
    });
  }
  it("a flat thing Sal has touched holds up what falls on it until he lifts it; then that comes down to the felt", () => {
    const n = night();
    n.step(3);
    // No bought thing is flat today: the house card is written as bought for this row, laid where Sal reaches.
    const t = n.world.things.list.find((x) => x.kind === "house_card")!;
    t.p = [0.2, t.p[1], -0.12];
    t.data.bought = "bought.flat";
    n.step(30);
    const g = n.world.things.list.find((x) => x.kind.startsWith("stack") && x.where === "table" && x.heldBy === null)!;
    const half = kindOf(g.kind).size[1] / 2;
    const since = n.name(t.id);
    n.step(TAKE_WAY.touchTicks + 2);
    expect(isTakenOff(t)).toBe(true);
    // The table sends the moved house card home on a way of its own, so its top is read here, touched and lying on what is
    // under it, not 50 ticks earlier while it may still be in the air on that way (B10291; B10219 ends the way above home).
    expect(Math.abs(t.p[1] - kindOf(t.kind).size[1] / 2 - supportOf(n.world.things.list, t)) * 1000, "the touched card over what is under it when its top is read, mm").toBeLessThanOrEqual(0.001);
    const top = topOf(t);
    g.p = [t.p[0], top + 0.01 + half, t.p[2]];
    g.v = [0, 0, 0];
    g.where = "air";
    g.asleep = false;
    let least = Infinity;
    while (n.tick() - since < TAKE_WAY.liftTicks) { n.step(1); least = Math.min(least, g.p[1] - half - top); }
    const at60 = g.p[1] - half - top;
    expect(least * 1000, "its underside under the card's top before the lift, mm").toBeGreaterThanOrEqual(-0.001);
    expect(Math.abs(at60) * 1000, "its underside from the card's top at the lift, mm").toBeLessThanOrEqual(0.001);
    n.step(260);
    expect(t.where).toBe("away");
    expect(g.where).toBe("table");
    const over = g.p[1] - half - supportOf(n.world.things.list, g);
    expect(Math.abs(over) * 1000, "over what is under it at the end, mm").toBeLessThanOrEqual(0.001);
    expect((g.p[1] - half - TABLE.feltY) * 1000, "over the felt at the end, mm").toBeLessThanOrEqual(0.001);
    rows.push(`flat: a ${g.kind} dropped 10 mm over the touched card: least ${(least * 1000).toFixed(3)} mm under/over its top before the lift, ${(at60 * 1000).toFixed(3)} mm at the lift; ${((g.p[1] - half - TABLE.feltY) * 1000).toFixed(3)} mm over the felt at the end`);
  });
  it("the rows", () => {
    console.log(`ROWS let go over the touched thing, ${rows.length}:\n${rows.join("\n")}`);
    expect(rows.filter((r) => !r.includes("not asked")).length).toBeGreaterThanOrEqual(4 * 17);
  });
});

// The fall itself, with no let-go rule over it (the lead's B4208, Dec 8, 2026: the cause of the dice's row). A
// touched thing is on a way by name from the touch (`data.path`), and the rule that brings a falling thing down
// off a standing thing's edge left out every thing on a way: so a thing that fell on a touched thing was held up
// by it and not sent off its edge as off the same thing not touched. The rows above did not see it where the
// let-go refused both falls alike. Here a thing is put in the air over the item with no hand and no let-go.
describe("a thing that falls on the thing Sal has touched goes as on the same thing not touched (the bare fall)", () => {
  const rows: string[] = [];
  const FALLING = ["keys", "roll", "lighter"] as const;
  const run = (item: string, what: string, taken: boolean) => {
    const n = night();
    n.step(3);
    const t = n.buy("bought.1", item)[0];
    if (!t || t.where !== "table" || !mayTakeOff(n.world.things.list, t)) return null;
    const g = n.world.things.list.find((x) => x.kind === what && x !== t && x.where === "table" && x.heldBy === null && (x.owner === "You" || what !== "roll"));
    if (!g) return null;
    const top = topOf(t);
    const since = taken ? n.name(t.id) : n.tick();
    n.step(TAKE_WAY.touchTicks + 2);
    g.p = [t.p[0], top + 0.03 + kindOf(g.kind).size[1] / 2, t.p[2]];
    g.v = [0, 0, 0];
    g.w = [0, 0, 0];
    g.where = "air";
    g.asleep = false;
    const way: Vec3[] = [];
    while (n.tick() - since < TAKE_WAY.liftTicks) { n.step(1); way.push([g.p[0], g.p[1], g.p[2]]); }
    return { way, edge: String(g.data.edge ?? "none") };
  };
  for (const item of ITEMS) {
    it(`${item}: the keys, a roll and the lighter put in the air over it at since + 50 fall the same to the lift`, () => {
      const offs: [string, number][] = [];
      for (const what of FALLING) {
        const plain = run(item, what, false);
        const taken = run(item, what, true);
        if (!plain || !taken) { rows.push(`${item}, ${what}: not asked`); continue; }
        let off = 0;
        for (let i = 0; i < plain.way.length; i++) off = Math.max(off, mm(taken.way[i], plain.way[i]));
        rows.push(`${item}, ${what}: off ${off.toFixed(6)} mm over ${plain.way.length} ticks; on the edge of ${plain.edge} not touched, of ${taken.edge} touched`);
        offs.push([what, off]);
      }
      // The bar is the file's own for "the same place", 0.001 mm, and not 0: a touched thing is Sal's and stands
      // still, the same thing not touched gives way a hair to what comes off its edge. MEASURED Dec 8, 2026: the
      // lighter off the first dart moves that dart 0.0015 mm when it is not touched and is itself 0.00041 mm
      // off; the other 50 pairs read 0. Before the mend the 51 pairs read 18.5 to 116.4 mm.
      for (const [what, off] of offs) expect(off, `${item}, ${what}: off the fall over the thing not touched, mm`).toBeLessThanOrEqual(0.001);
    });
  }
  it("the rows", () => {
    console.log(`ROWS the bare fall over the touched thing, ${rows.length}:\n${rows.join("\n")}`);
    expect(rows.filter((r) => !r.includes("not asked")).length).toBeGreaterThanOrEqual(3 * 17);
  });
});

// What is still on the thing when Sal lifts it (the lead's B4290, Dec 8, 2026, from the second builder's read: on
// the trial's list the keys let go over the touched die are still sliding on it at since + 60, the die leaves at
// + 61 and the keys come to rest at (-0.1110, 0.0625), "which no row reads. Say whether that rest stands clear of
// every standing thing by the 2 mm rule and whether the keys' way down after the lift is a fall like the other
// falls; write it as a row"). The lead's B1428 (2)(e): "rests on it until it leaves and then comes down by the
// table's own rule". A fall like the other falls: in the air, on no way, and on every tick it neither stands on
// an edge nor lands its downward speed grows by SIM.gravity / tickHz, as things.ts steps every free thing.
// The 2 mm rule is the let-go's own (LET_GO.standClearM, letgo.ts whyNoFall): the thing's circle, or a card's
// outline, against the outline of every standing thing whose top is over its underside.
describe("what is still on the thing when Sal lifts it comes down by a fall and rests clear (B4290)", () => {
  const rows: string[] = [];
  const perTick = SIM.gravity / clock.tickHz;
  /** `what` over the item at since + 50, let go by a hand or put in the air with no rule, in the night where Sal has touched the item. */
  const run = (item: string, what: string, byHand: boolean) => {
    const n = night();
    n.step(3);
    const t = n.buy("bought.1", item)[0];
    if (!t || t.where !== "table" || !mayTakeOff(n.world.things.list, t)) return null;
    const g = n.world.things.list.find((x) => x.kind === what && x !== t && (!byHand || isLetGoThing(x)) && x.where === "table" && x.heldBy === null && (x.owner === "You" || what !== "roll"));
    if (!g) return null;
    const top = topOf(t);
    const since = n.name(t.id);
    n.step(TAKE_WAY.touchTicks + 2);
    const half = kindOf(g.kind).size[1] / 2;
    if (byHand) {
      expect(hold(n.world.things, g.id, "right", { p: [t.p[0], top + 0.05, t.p[2]], q: [0, 0, 0, 1] }), `${item}, ${what}: held`).toBe(true);
      g.p = [t.p[0], top + 0.03 + half, t.p[2]];
      release(n.world.things, g.id, [0, 0, 0]);
    } else {
      g.p = [t.p[0], top + 0.03 + half, t.p[2]];
      g.v = [0, 0, 0];
      g.w = [0, 0, 0];
      g.where = "air";
      g.asleep = false;
    }
    let onIt = false;
    let wayAfter = false;
    let freeTicks = 0;
    let worst = 0;
    let before: { free: boolean; vy: number } | null = null;
    for (let i = 0; i < 300; i++) {
      n.step(1);
      const age = n.tick() - since;
      if (age === TAKE_WAY.liftTicks) onIt = !g.data.path && g.where === "air" && gapBetween(footprintOf(t), footprintOf(g)) <= 0 && g.p[1] - half >= top - 1e-4;
      if (age <= TAKE_WAY.liftTicks || !onIt) continue;
      if (g.data.path) wayAfter = true;
      const free = g.where === "air" && !g.data.path && !g.data.edge && g.heldBy === null;
      // Two free ticks one after the other, the second still going down: the speed grew by one tick of gravity.
      if (free && before?.free && g.v[1] < before.vy) {
        freeTicks++;
        worst = Math.max(worst, Math.abs(before.vy - g.v[1] - perTick));
      }
      before = { free, vy: g.v[1] };
    }
    const list = n.world.things.list;
    const poly = footprintOf(g);
    const under = g.p[1] - (g.data.tip === true ? kindOf(g.kind).size[0] / 2 : half);
    let r = 0;
    for (const c of poly) r = Math.max(r, Math.hypot(c[0] - g.p[0], c[1] - g.p[2]));
    const middle: [number, number][] = [[g.p[0], g.p[2]], [g.p[0] + 1e-7, g.p[2]], [g.p[0], g.p[2] + 1e-7]];
    let least = Infinity;
    let who = "nothing";
    for (const o of list) {
      if (!o || o === g || !hasKind(o.kind) || !standsYet(o) || isFlat(o) || under >= topOf(o) - 1e-6) continue;
      const d = isFlat(g) ? gapBetween(poly, footprintOf(o)) : gapBetween(footprintOf(o), middle) - r;
      if (d < least) { least = d; who = o.id; }
    }
    return { g, t, onIt, wayAfter, freeTicks, worst, least: least * 1000, who, over: (under - supportOf(list, g)) * 1000 };
  };
  it("let go by a hand over each of the 17 items Sal has touched (the keys, the glass, the roll, the house card): at rest it is clear of every standing thing by the let-go's 2 mm; where it is still on the item at the lift it falls and is on no way", () => {
    let asked = 0;
    let onIt = 0;
    for (const item of ITEMS) for (const what of ["keys", "glass", "roll", "house_card"]) {
      const a = run(item, what, true);
      if (!a) { rows.push(`by a hand: ${item}, ${what}: not asked`); continue; }
      asked++;
      if (a.onIt) onIt++;
      rows.push(`by a hand: ${item}, ${what}: on it at the lift ${a.onIt ? "YES" : "no"}${a.onIt ? `, then ${a.freeTicks} free ticks of a fall, off gravity's step by ${a.worst.toExponential(1)} m/s at the most, a way after the lift ${a.wayAfter}` : ""}; at rest (${a.g.p[0].toFixed(4)}, ${a.g.p[2].toFixed(4)}) ${a.g.where}, ${a.over.toFixed(3)} mm over what is under it, ${a.least.toFixed(2)} mm from ${a.who} by the 2 mm rule`);
      expect(a.t.where, `${item}, ${what}: the touched thing`).toBe("away");
      expect(a.g.where, `${item}, ${what}: where`).toBe("table");
      expect(Boolean(a.g.data.path), `${item}, ${what}: still on a way`).toBe(false);
      expect(a.least, `${item}, ${what}: at rest from ${a.who} by the let-go's rule, mm`).toBeGreaterThanOrEqual(LET_GO.standClearM * 1000);
      if (a.onIt) {
        expect(a.wayAfter, `${item}, ${what}: on a way after the lift`).toBe(false);
        expect(a.freeTicks, `${item}, ${what}: free ticks of its fall after the lift`).toBeGreaterThanOrEqual(1);
        expect(a.worst, `${item}, ${what}: off gravity's step in a free tick, m/s`).toBeLessThanOrEqual(1e-9);
      }
    }
    rows.push(`by a hand: ${asked} asked, ${onIt} still on the item at the lift`);
    expect(asked).toBeGreaterThanOrEqual(4 * 17);
  });
  it("put in the air over each of the 17 items Sal has touched with no let-go rule (the keys, a roll, the lighter): what is still on the item at the lift falls from it, on no way, and rests on what is under it", () => {
    let asked = 0;
    let onIt = 0;
    for (const item of ITEMS) for (const what of ["keys", "roll", "lighter"]) {
      const a = run(item, what, false);
      if (!a) { rows.push(`no rule: ${item}, ${what}: not asked`); continue; }
      asked++;
      if (!a.onIt) { rows.push(`no rule: ${item}, ${what}: not on it at the lift`); continue; }
      onIt++;
      rows.push(`no rule: ${item}, ${what}: on it at the lift, then ${a.freeTicks} free ticks of a fall, off gravity's step by ${a.worst.toExponential(1)} m/s at the most; at rest (${a.g.p[0].toFixed(4)}, ${a.g.p[2].toFixed(4)}) ${a.g.where}, ${a.over.toFixed(3)} mm over what is under it`);
      expect(a.wayAfter, `${item}, ${what}: on a way after the lift`).toBe(false);
      expect(a.freeTicks, `${item}, ${what}: free ticks of its fall after the lift`).toBeGreaterThanOrEqual(1);
      expect(a.worst, `${item}, ${what}: off gravity's step in a free tick, m/s`).toBeLessThanOrEqual(1e-9);
      expect(a.g.where, `${item}, ${what}: where`).toBe("table");
      expect(Math.abs(a.over), `${item}, ${what}: over what is under it at the end, mm`).toBeLessThanOrEqual(0.001);
    }
    rows.push(`no rule: ${asked} asked, ${onIt} still on the item at the lift`);
    expect(asked).toBeGreaterThanOrEqual(3 * 17);
    expect(onIt, "pairs that are still on the item at the lift").toBeGreaterThanOrEqual(17);
  });
  it("the rows", () => {
    console.log(`ROWS still on it at the lift, ${rows.length}:\n${rows.join("\n")}`);
    expect(rows.length).toBeGreaterThan(0);
  });
});

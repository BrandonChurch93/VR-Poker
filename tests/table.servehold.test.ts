// THE HOLD (the lead's B4628, Dec 8, 2026): "when the search finds no place inside the dashed line the serve is
// held, the thing not drawn, and the search is asked again each whole step until a place is free; nothing is
// laid on the boards and nothing new is said."
//
// Before it, an order with no clear place of its list went by the floor and came to rest on the boards at
// (0.352, 0.860), where the player's hand does not come (tests/table.boughtboards.test.ts). These rows are
// red on that code: each waits for a thing that the old serve had laid on the boards.
//
// An order with NO LIST (the boombox: 0.45 m long, wider than any place on the felt; serve-places.json holds
// no place for it) can never be given a place by waiting. It goes by the floor as before, until the lead
// rules on it (said to him at 10:15 PM, Dec 8, 2026): tests/table.bought.test.ts holds that row.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type World } from "../src/core/world";
import { BOUGHT, LINE, TABLE, footprintOf, landingQ, layAt, makeThing, onTheLine, orderChoice, serveWayOf, system } from "../src/scenes/table";

const clock = clockNumbers();
const slideTicks = Math.max(1, Math.round(config.shop.slideAcrossSeconds * clock.tickHz));

/** A night at the table whose shop is written by hand, as tests/table.bought.test.ts writes it. */
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; } };
  const sliding = (uid: string, item: string) => { world.shop.serve = { uid, item, phase: "sliding", since: tick - 1 }; };
  /** As the shop does when its slide's ticks are over: the order is handed over, whatever the table made. */
  const delivered = (uid: string, item: string) => { world.shop.serve = null; world.shop.bought.push({ uid, item, tick: tick - 1 }); };
  return { world, step, sliding, delivered, tick: () => tick };
};
const ofOrder = (world: World, uid: string): Thing[] => world.things.list.filter((t) => t.data?.bought === uid);
/** A die is laid on each place the order would take, until its list holds no clear place. */
const fill = (world: World, item: string): Thing[] => {
  const dice: Thing[] = [];
  for (let k = 0; k < 40 && orderChoice(world.things.list, item)!.landing.on === "felt"; k++) {
    const l = orderChoice(world.things.list, item)!.landing;
    const t = makeThing(world.things, "die", [0, 0, 0], { id: `in-the-way.${k}`, owner: "You" });
    layAt(world.things, t, l.at[0], l.at[1], landingQ(0));
    dice.push(t);
  }
  expect(orderChoice(world.things.list, item)!.landing.on, `${item}: its list holds no clear place`).toBe("floor");
  return dice;
};
/** In the room: drawn, and so on the felt, on the boards or in the air. */
const inRoom = (t: Thing) => t.where !== "away";
const ITEMS = ["peanuts", "camera", "firecrackers", "darts"] as const;

describe("an order with no clear place of its list is held (B4628)", () => {
  it.each(ITEMS)("%s: while no place of its list is clear nothing of it is in the room, on any tick, and nothing is on the boards", (item) => {
    const n = night();
    n.step(2);
    const dice = fill(n.world, item);
    n.sliding("bought.1", item);
    let seen = 0;
    for (let k = 0; k < slideTicks + 300; k++) {
      n.step(1);
      if (k === slideTicks) n.delivered("bought.1", item);
      for (const t of ofOrder(n.world, "bought.1")) if (inRoom(t)) seen++;
    }
    const made = ofOrder(n.world, "bought.1");
    console.log(`  HELD, ${item}: ${dice.length} dice laid on its places; ${made.length} things of the order in the list, where: ${made.map((t) => t.where).join(",")}; ticks on which one was in the room: ${seen} of ${slideTicks + 300}`);
    // The order is in the list, so the shop finds it made; none of it is drawn.
    expect(made.length).toBe(BOUGHT[item].count);
    expect(seen, "ticks on which a thing of the held order was in the room").toBe(0);
    expect(n.world.things.list.filter((t) => t.where === "floor").map((t) => t.id), "things on the boards").toEqual([]);
  });

  it.each(ITEMS)("%s: on the first whole step with a place clear it leaves Sal over the felt and comes to rest on that place, on the felt and not on the line", (item) => {
    const n = night();
    n.step(2);
    const dice = fill(n.world, item);
    n.sliding("bought.1", item);
    n.step(slideTicks + 1);
    n.delivered("bought.1", item);
    n.step(120);
    expect(ofOrder(n.world, "bought.1").every((t) => !inRoom(t)), "held before a place is clear").toBe(true);
    // The last die laid is taken away: the place it lay on is clear from this tick.
    const last = dice[dice.length - 1];
    last.where = "away";
    const place = orderChoice(n.world.things.list, item)!.landing;
    expect(place.on).toBe("felt");
    const asked = n.tick();
    n.step(1);
    const made = ofOrder(n.world, "bought.1");
    expect(made.length).toBe(BOUGHT[item].count);
    for (const t of made) {
      expect(t.where, `${t.id} on the step the place came clear`).toBe("air");
      const way = serveWayOf(n.world.things.list, t)!;
      expect(way, `${t.id} is on a way`).toBeTruthy();
      expect(way.byFloor).toBe(false);
      expect(way.fromTick).toBe(asked);
      // As long as a straight serve's way is on the table: the shop's slide less the tick the table reads it late.
      expect(way.restTick).toBe(asked + slideTicks - 1);
    }
    n.step(slideTicks + 1);
    let cx = 0;
    let cz = 0;
    for (const t of made) {
      expect(t.where, `${t.id} at rest`).toBe("table");
      expect(Boolean(t.data.path)).toBe(false);
      expect(t.data.held, `${t.id} is held no longer`).toBeFalsy();
      expect(Math.hypot(t.p[0], t.p[2]), `${t.id} from the table's middle`).toBeLessThan(TABLE.feltRadius);
      expect(onTheLine(footprintOf(t), [t.p[0], t.p[2]]), `${t.id} on the betting line`).toBe(false);
      cx += t.p[0] / made.length;
      cz += t.p[2] / made.length;
    }
    // The order's middle is the place of the list, to the float.
    expect(cx).toBeCloseTo(place.at[0], 9);
    expect(cz).toBeCloseTo(place.at[1], 9);
    expect(n.world.things.list.filter((t) => t.where === "floor").map((t) => t.id), "things on the boards").toEqual([]);
    console.log(`  HELD THEN SERVED, ${item}: asked on tick ${asked}, at rest by tick ${n.tick() - 1} at (${cx.toFixed(3)}, ${cz.toFixed(3)}), ${(Math.hypot(cx, cz) * 1000).toFixed(0)} mm from the middle (the line's radius ${(LINE.radius * 1000).toFixed(0)} mm, the felt's ${(TABLE.feltRadius * 1000).toFixed(0)} mm)`);
  });

  it("a held order that comes is the thing a straight serve makes: the same record, its ticks too", () => {
    const item = "peanuts";
    // Held: its places filled, then the last freed.
    const a = night();
    a.step(2);
    const dice = fill(a.world, item);
    a.sliding("bought.1", item);
    a.step(slideTicks + 40);
    dice[dice.length - 1].where = "away";
    a.step(slideTicks + 2);
    // Straight: the same table as the held one's is when its place comes clear.
    const b = night();
    b.step(2);
    const diceB = fill(b.world, item);
    diceB[diceB.length - 1].where = "away";
    b.step(slideTicks + 40);
    b.sliding("bought.1", item);
    b.step(slideTicks + 2);
    const ta = ofOrder(a.world, "bought.1")[0];
    const tb = ofOrder(b.world, "bought.1")[0];
    expect(ta.where).toBe("table");
    expect(tb.where).toBe("table");
    expect(ta.p).toEqual(tb.p);
    expect(ta.q).toEqual(tb.q);
    expect(ta.v).toEqual(tb.v);
    expect(ta.owner).toBe(tb.owner);
    // Made on the same tick in both, so the whole record is the same, its ticks too.
    expect(ta.data).toEqual(tb.data);
  });

  it("a held order the shop names gone never comes", () => {
    const n = night();
    n.step(2);
    const dice = fill(n.world, "camera");
    n.sliding("bought.1", "camera");
    n.step(slideTicks + 1);
    n.delivered("bought.1", "camera");
    n.step(10);
    expect(ofOrder(n.world, "bought.1").map((t) => [t.where, t.data.held]), "held before the shop names it").toEqual([["away", true]]);
    n.world.shop.gone = ["bought.1"];
    n.step(1);
    for (const d of dice) d.where = "away";
    n.step(slideTicks + 60);
    expect(ofOrder(n.world, "bought.1").map((t) => t.where)).toEqual(["away"]);
  });

  it("two held orders come one after the other, the older first, each to a place of its own", () => {
    const n = night();
    n.step(2);
    const dice = fill(n.world, "peanuts");
    n.sliding("bought.1", "peanuts");
    n.step(slideTicks + 1);
    n.delivered("bought.1", "peanuts");
    n.sliding("bought.2", "peanuts");
    n.step(slideTicks + 1);
    n.delivered("bought.2", "peanuts");
    expect([...ofOrder(n.world, "bought.1"), ...ofOrder(n.world, "bought.2")].map((t) => t.where)).toEqual(["away", "away"]);
    dice[dice.length - 1].where = "away";
    n.step(1);
    expect(ofOrder(n.world, "bought.1")[0].where).toBe("air");
    expect(ofOrder(n.world, "bought.2")[0].where).toBe("away");
    n.step(slideTicks + 60);
    expect(ofOrder(n.world, "bought.1")[0].where).toBe("table");
    expect(ofOrder(n.world, "bought.2")[0].where).toBe("away");
  });
});

// VINCE'S OWN BOWL AT E4.08 (kit/13-SHOP.md, section 5, The peanut bowls; the lead's B8226, Dec 15, 2026,
// 11:15 PM MT: "use the real world.talk.speaking entry (speaker Vince, lineId E4.08, cutTick null, active,
// unique startTick) ... One real bowl id bowl.Vince, same full model, owned by You once given and usable,
// emerging below Vince's rim and sliding to your left ... Preserve the side and bought bowls.").
//
// The table's own step in Node. The talk's unit is not stepped: the entry of world.talk.speaking is written
// as the talk writes it (core/world.ts, SpokenLine). The hand is set as a test sets it, but in the last row,
// which steps the hands' unit (src/hands) before the table each tick with wrists steered by this file. No
// man's hand is here: his reach on the bowl is the men's builder's. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type SpokenLine, type Thing, type Vec3, type World } from "../src/core/world";
import { handsSystem } from "../src/hands";
import { tablePort } from "../src/hands/table-port";
import { HAND, gripPointOf, system } from "../src/scenes/table";
import { TABLE } from "../src/scenes/table/layout";
import { footprintOf, gapBetween, LANDING } from "../src/scenes/table/landing";
import { VINCE_BOWL, vinceBowlFrom, vinceBowlHold, vinceBowlInHand, vinceBowlOrigin, vinceBowlPalmAt, vinceBowlPlaces, vinceBowlPoseAt, vinceBowlWay } from "../src/scenes/table/vincebowl";

const clock = clockNumbers();
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  const n = {
    world,
    ctx,
    tick: 0,
    rows: [] as World["things"]["happened"],
    each: null as null | ((tick: number) => void),
    step: (ticks = 1) => {
      for (let i = 0; i < ticks; i++, n.tick++) {
        world.tick = n.tick;
        system.step(world, stillInputs(n.tick, config), n.tick, ctx);
        n.rows.push(...world.things.happened);
        n.each?.(n.tick);
      }
    },
  };
  return n;
};
type Night = ReturnType<typeof night>;
const line = (startTick: number, more: Partial<SpokenLine> = {}): SpokenLine => ({ lineId: "E4.08", speaker: "Vince", what: "line", startTick, endTick: startTick + 240, cutTick: null, momentId: "E4.m02", ...more });
const say = (n: Night, l: SpokenLine): void => void (n.world.talk.speaking = [l]);
const bowl = (n: Night): Thing | undefined => n.world.things.list.find((t) => t.id === VINCE_BOWL.id);
const bowls = (n: Night): Thing[] => n.world.things.list.filter((t) => t.kind === "peanut_bowl");
const R = 0.064;
const H = 0.025;
const HZ = clock.tickHz;
/** The night's first layout leaves no place for a bowl at the player's left (MEASURED); these are sent away to make one: the keys and Vince's piles. */
const makeRoom = (n: Night): void => {
  for (const t of n.world.things.list) if (t.kind === "keys" || ((t.kind === "stack" || t.kind === "roll") && t.owner === "Vince")) t.where = "away";
};
/** Follows the bowl each tick of its way: where the closed form says, the longest step, never in the table, over what lies under it. */
const follow = (n: Night) => {
  const seen = { ticks: 0, most: 0, leastOver: Infinity, last: null as Vec3 | null };
  n.each = (tick) => {
    const t = bowl(n);
    const way = vinceBowlWay(n.world);
    if (!t || !way || !t.data.path) return;
    seen.ticks++;
    expect(far(t.p, vinceBowlPoseAt(n.world, tick)!), `tick ${tick}`).toBeLessThan(1e-9);
    expect(t.where, `tick ${tick}`).toBe("air");
    if (seen.last) seen.most = Math.max(seen.most, far(t.p, seen.last));
    seen.last = [t.p[0], t.p[1], t.p[2]];
    // Never in the table: its underside is over the rail's top wherever its rim is over the rail, over the felt wherever over the table.
    const reach = Math.hypot(t.p[0], t.p[2]);
    if (reach - R < TABLE.radius && reach + R > TABLE.feltRadius) expect(t.p[1] - H, `tick ${tick}`).toBeGreaterThanOrEqual(TABLE.feltY + TABLE.railRise - 1e-9);
    if (reach - R < TABLE.radius) expect(t.p[1] - H, `tick ${tick}`).toBeGreaterThanOrEqual(TABLE.feltY - 1e-9);
    // While his hand carries it: its underside over the top of every thing whose middle is under its disc.
    if (vinceBowlInHand(n.world, tick) && tick > way.fromTick) {
      for (const o of n.world.things.list) {
        if (o === t || o.where !== "table" || Math.hypot(o.p[0] - t.p[0], o.p[2] - t.p[2]) > R + 0.03) continue;
        seen.leastOver = Math.min(seen.leastOver, t.p[1] - H - (o.p[1] + 0.03));
      }
    }
    if (vinceBowlInHand(n.world, tick)) {
      const palm = vinceBowlPalmAt(n.world, tick)!;
      expect(Math.hypot(palm[0] - t.p[0], palm[2] - t.p[2])).toBeCloseTo(R, 9);
      expect(palm[1] - t.p[1]).toBeCloseTo(H, 9);
    }
  };
  return seen;
};
const handAt = (n: Night, at: Vec3, side: "left" | "right"): void => {
  const o = HAND.gripOffset;
  n.world.hands[side].wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: [0, 0, 0, 1] };
};

describe("Vince's own bowl at E4.08", () => {
  it("is not on the table before the line, nor for another line, another man's, a cut one or one not yet started", () => {
    const n = night();
    n.step(30);
    expect(bowls(n).map((t) => t.id)).toEqual(["peanut_bowl"]);
    for (const l of [line(30, { lineId: "E4.07" }), line(30, { speaker: "Sal" }), line(30, { cutTick: 31 }), line(400), line(30, { what: "cue" }), line(30, { endTick: 31 })]) {
      say(n, l);
      n.step(4);
      expect(bowl(n), JSON.stringify(l)).toBeUndefined();
      expect(vinceBowlWay(n.world)).toBeNull();
    }
    expect(n.rows.filter((r) => r.cue === "shop.slide")).toEqual([]);
  });

  it("is made once, on the first tick the table sees the real entry, below Vince's rim, and its whole way is in the slice", () => {
    const n = night();
    n.step(40);
    say(n, line(40));
    n.step(1);
    const t = bowl(n)!;
    expect(t.kind).toBe("peanut_bowl");
    expect(t.owner).toBeNull();
    const way = vinceBowlWay(n.world)!;
    expect(way).toMatchObject({ id: "bowl.Vince", lineStart: 40, madeTick: 40, hand: "right", back: false, slid: false, given: false });
    // (restated Dec 15, 2026, the lead's B8247: it stands at `origin` for handTicks, 20, before it starts up; this was fromTick - madeTick)
    expect(way.riseTick - way.madeTick).toBe(VINCE_BOWL.handTicks);
    expect(way.fromTick - way.riseTick).toBe(Math.round(VINCE_BOWL.riseSeconds * HZ));
    expect(way.downTick - way.fromTick).toBe(Math.round(VINCE_BOWL.carrySeconds * HZ));
    expect(way.origin).toEqual(vinceBowlOrigin());
    expect(way.from).toEqual(vinceBowlFrom());
    expect(far(t.p, way.origin)).toBeLessThan(1e-9);
    // Kept below the rim on Vince's side, toward the player, outside the table's edge and out of his body's disc.
    expect(way.origin[0]).toBeLessThan(0);
    expect(way.origin[2]).toBeGreaterThan(0);
    expect(Math.hypot(way.origin[0], way.origin[2]) - R).toBeGreaterThanOrEqual(TABLE.radius);
    expect(way.origin[1] + H).toBeLessThan(TABLE.feltY);
    expect(Math.hypot(way.origin[0] + 0.859, way.origin[2]) - R).toBeGreaterThan(0.22);
    // Every place of the list is at the player's left, on the felt, within Vince's reach.
    const places = vinceBowlPlaces();
    expect(places.length).toBeGreaterThan(20);
    for (const p of places) {
      expect(p.at[0]).toBeLessThanOrEqual(0);
      expect(p.at[1]).toBeGreaterThanOrEqual(0);
      expect(Math.hypot(p.at[0], p.at[1]) + R).toBeLessThanOrEqual(TABLE.feltRadius);
      expect(Math.hypot(p.at[0] + 0.859, p.at[1])).toBeLessThanOrEqual(VINCE_BOWL.reachM);
    }
    console.log("WAY at the first layout", JSON.stringify(way), "places", places.length);
    // The same line still being said, and a second entry with another start, make no second bowl.
    n.step(20);
    say(n, line(61));
    n.step(900);
    expect(bowls(n).map((x) => x.id).sort()).toEqual(["bowl.Vince", "peanut_bowl"]);
    expect(vinceBowlWay(n.world)!.lineStart).toBe(40);
  });

  it("with a clear place at the player's left: comes up outside the edge, is carried over the rail and pushed to rest there; the push said once; the player's, clear of everything", () => {
    const n = night();
    n.step(40);
    makeRoom(n);
    const sideP = [...n.world.things.list.find((t) => t.id === "peanut_bowl")!.p];
    say(n, line(40));
    const seen = follow(n);
    n.step(200);
    const way = vinceBowlWay(n.world)!;
    expect(way.held).toBe(false);
    expect(way.restTick - way.downTick).toBe(Math.round(config.table.serve.pushSeconds * HZ));
    expect(way.letGoTick).toBeGreaterThan(way.downTick);
    expect(way.letGoTick).toBeLessThan(way.restTick);
    expect(seen.ticks).toBe(way.restTick - way.madeTick);
    expect(seen.most).toBeLessThanOrEqual(0.06);
    expect(vinceBowlPlaces().some((p) => p.at[0] === way.rest[0] && p.at[1] === way.rest[2])).toBe(true);
    // The push is said once, on the tick it comes down.
    expect(n.rows.filter((r) => r.cue === "shop.slide")).toEqual([{ what: "activity", cue: "shop.slide", id: "bowl.Vince", at: way.down, speed: 0, on: "felt" }]);
    // At rest: on the felt at its place, the player's, clear of every other thing; one landed row.
    const t = bowl(n)!;
    expect(t.where).toBe("table");
    expect(t.owner).toBe("You");
    expect(way.given).toBe(true);
    expect(far(t.p, way.rest)).toBeLessThan(1e-6);
    expect(n.rows.filter((r) => r.what === "landed" && r.id === "bowl.Vince").map((r) => r.on)).toEqual(["felt"]);
    let least = Infinity;
    let nearest = "";
    const mine = footprintOf(t);
    for (const o of n.world.things.list) {
      if (o === t || o.where !== "table" || Math.hypot(o.p[0], o.p[2]) > TABLE.radius) continue;
      const g = gapBetween(mine, footprintOf(o));
      if (g < least) { least = g; nearest = o.id; }
    }
    console.log("SLID: rest", t.p.map((x) => x.toFixed(4)).join(" "), "least gap mm", (least * 1000).toFixed(1), nearest, "longest step mm", (seen.most * 1000).toFixed(1), "ticks", JSON.stringify([way.madeTick, way.fromTick, way.downTick, way.letGoTick, way.restTick]));
    expect(least).toBeGreaterThanOrEqual(LANDING.clearLeastM);
    // The side bowl is not touched.
    expect(n.world.things.list.find((x) => x.id === "peanut_bowl")!.p).toEqual(sideP);
    // Usable: an empty hand that closes in it takes a peanut out of bowl.Vince.
    n.each = null;
    handAt(n, [t.p[0], t.p[1] + 0.02, t.p[2]], "left");
    n.world.hands.left.pinch = 0;
    n.step(10);
    n.world.hands.left.pinch = 1;
    n.step(3);
    const nuts = n.world.things.list.filter((x) => x.kind === "peanut");
    expect(nuts.length).toBe(1);
    expect(nuts[0]!.data.from).toBe("bowl.Vince");
  });

  it("with no clear place (the night's first layout): held out over the player's left, over every pile, for the player to take; taken, it is his; no slide said, nothing moved, never the floor", () => {
    const n = night();
    n.step(40);
    const before = n.world.things.list.filter((t) => t.where === "table").map((t) => [t.id, ...t.p]);
    say(n, line(40));
    const seen = follow(n);
    n.step(120);
    const way = vinceBowlWay(n.world)!;
    const t = bowl(n)!;
    expect(way.held).toBe(true);
    expect(way.rest).toEqual(vinceBowlHold());
    expect(far(t.p, way.rest)).toBeLessThan(1e-9);
    expect(t.where).toBe("air");
    expect(way.restTick - way.downTick).toBe(Math.round(VINCE_BOWL.holdSeconds * HZ));
    expect(seen.most).toBeLessThanOrEqual(0.06);
    expect(seen.leastOver).toBeGreaterThanOrEqual(0.02);
    expect(Math.hypot(way.rest[0] + 0.859, way.rest[2])).toBeLessThanOrEqual(VINCE_BOWL.reachM);
    console.log("HELD OUT at", way.rest.map((x) => x.toFixed(4)).join(" "), "least over what lies under it mm", (seen.leastOver * 1000).toFixed(1), "longest step mm", (seen.most * 1000).toFixed(1), "ticks", JSON.stringify([way.madeTick, way.fromTick, way.downTick, way.restTick]));
    // Nothing on the table has moved for it.
    expect(n.world.things.list.filter((o) => o.where === "table").map((o) => [o.id, ...o.p])).toEqual(before);
    // The player's left hand takes it out of his.
    n.each = null;
    handAt(n, t.p, "left");
    n.world.hands.left.pinch = 0;
    n.step(10);
    n.world.hands.left.pinch = 1;
    n.world.hands.left.holds = "bowl.Vince";
    n.step(2);
    expect(t.heldBy).toBe("left");
    expect(t.owner).toBe("You");
    expect(way.given).toBe(true);
    expect(vinceBowlInHand(n.world, n.tick)).toBe(false);
    // Usable in the hand: the other hand, empty, closes in it and has a peanut out of bowl.Vince.
    handAt(n, [t.p[0], t.p[1] + 0.02, t.p[2]], "right");
    n.world.hands.right.pinch = 0;
    n.step(10);
    n.world.hands.right.pinch = 1;
    n.step(3);
    const nuts = n.world.things.list.filter((x) => x.kind === "peanut");
    expect(nuts.length).toBe(1);
    expect(nuts[0]!.data.from).toBe("bowl.Vince");
    expect(n.rows.filter((r) => r.cue === "shop.slide")).toEqual([]);
    expect(n.rows.filter((r) => r.id === "bowl.Vince" && (r.on === "floor" || r.what === "left_table"))).toEqual([]);
  });

  it("held out and not taken: with still no place he takes it back below the rim, still his, never dropped; with a place by then he sets it down and pushes it there", () => {
    const a = night();
    a.step(40);
    say(a, line(40));
    const seenA = follow(a);
    a.step(40 + Math.round((VINCE_BOWL.riseSeconds + VINCE_BOWL.carrySeconds + VINCE_BOWL.holdSeconds) * HZ) + 120);
    const wayA = vinceBowlWay(a.world)!;
    expect(wayA).toMatchObject({ held: true, back: true, given: false, slid: false });
    expect(bowl(a)!.where).toBe("away");
    expect(bowl(a)!.owner).toBeNull();
    expect(far(bowl(a)!.p, wayA.origin)).toBeLessThan(1e-9);
    expect(seenA.most).toBeLessThanOrEqual(0.06);
    expect(seenA.leastOver).toBeGreaterThanOrEqual(0.02);
    expect(a.rows.filter((r) => r.id === "bowl.Vince")).toEqual([]);

    const b = night();
    b.step(40);
    say(b, line(40));
    const seenB = follow(b);
    b.step(200);
    makeRoom(b);
    b.step(600);
    const wayB = vinceBowlWay(b.world)!;
    expect(wayB).toMatchObject({ held: false, back: false, given: true, slid: true });
    expect(bowl(b)!.where).toBe("table");
    expect(bowl(b)!.owner).toBe("You");
    expect(far(bowl(b)!.p, wayB.rest)).toBeLessThan(1e-6);
    expect(seenB.most).toBeLessThanOrEqual(0.06);
    expect(b.rows.filter((r) => r.cue === "shop.slide").length).toBe(1);
    expect(b.rows.filter((r) => r.what === "landed" && r.id === "bowl.Vince").map((r) => r.on)).toEqual(["felt"]);
  });

  it("his hand first, and the game's before the bowl's (B8247): it stands at origin 20 ticks before it starts up; a deal started while it is held out ends the offer and he takes it back the whole way, standing 20 ticks at origin before it is put away; a move of the game as his action has it back below the rim in 20 ticks; and it is not made on a tick a move of the game has his hand", () => {
    // 1. it stands, then rises
    const a = night();
    a.step(40);
    say(a, line(40));
    const seenA = follow(a);
    const at: Vec3[] = [];
    a.each = ((was) => (tick: number) => { was?.(tick); at[tick] = [...bowl(a)!.p] as Vec3; })(a.each);
    a.step(1);
    const wayA = vinceBowlWay(a.world)!;
    a.step(149);
    for (let k = 40; k <= wayA.riseTick; k++) expect(far(at[k]!, wayA.origin), `at origin on tick ${k}`).toBeLessThan(1e-9);
    expect(at[wayA.riseTick + 1]![1]).toBeGreaterThan(wayA.origin[1]);
    expect(far(at[wayA.fromTick]!, wayA.from)).toBeLessThan(1e-9);
    expect(far(at[wayA.downTick]!, vinceBowlHold())).toBeLessThan(1e-9);
    // 2. the deal starts on tick 190, while it is held out
    expect(a.tick).toBe(190);
    a.world.game.happenings = [{ kind: "deal_started" }] as never;
    a.step(1);
    a.world.game.happenings = [];
    expect(vinceBowlWay(a.world)).toMatchObject({ back: true, ended: "deal", restTick: 190, backOverTick: 190 + 36, backDownTick: 190 + 66, awayTick: 190 + 86, given: false });
    expect(vinceBowlInHand(a.world, 191)).toBe(true);
    a.step(66);
    for (let k = 190 + 66; k < 190 + 86; k++) {
      if (k >= a.tick) a.step(1);
      expect(far(at[k]!, wayA.origin), `back at origin on tick ${k}`).toBeLessThan(1e-9);
      expect(bowl(a)!.where, `tick ${k}`).toBe("air");
    }
    a.step(2);
    expect(bowl(a)!.where).toBe("away");
    expect(bowl(a)!.owner).toBeNull();
    expect(vinceBowlInHand(a.world, a.tick)).toBe(false);
    expect(seenA.most).toBeLessThanOrEqual(0.06);
    expect(seenA.leastOver).toBeGreaterThanOrEqual(0.02);
    expect(a.rows.filter((r) => r.id === "bowl.Vince")).toEqual([]);

    // 3. a move of the game is his action from tick 200, the bowl held out
    const b = night();
    b.step(40);
    say(b, line(40));
    const seenB = follow(b);
    b.step(160);
    const man = b.world.men.Vince as { action: string; actionSince: number };
    const idle = man.action;
    man.action = "look at his cards";
    man.actionSince = 200;
    b.step(1);
    expect(vinceBowlWay(b.world)).toMatchObject({ back: true, ended: "game", restTick: 200, backDownTick: 220, awayTick: 220, given: false });
    b.step(19);
    expect(bowl(b)!.where).toBe("air");
    b.step(1);
    expect(bowl(b)!.where).toBe("away");
    expect(far(bowl(b)!.p, vinceBowlOrigin())).toBeLessThan(1e-9);
    expect(bowl(b)!.owner).toBeNull();
    console.log(`[vince bowl] back below the rim in 20 ticks from a move of the game: longest step ${(seenB.most * 1000).toFixed(1)} mm in a tick, least over what lies under it ${(seenB.leastOver * 1000).toFixed(1)} mm`);
    expect(seenB.most).toBeLessThanOrEqual(0.06);
    expect(seenB.leastOver).toBeGreaterThanOrEqual(0.02);

    // 4. the line starts while a move of the game has his hand: the bowl is made on the first tick it has not
    const c = night();
    c.step(40);
    const manC = c.world.men.Vince as { action: string; actionSince: number };
    manC.action = "look at his cards";
    say(c, line(40));
    c.step(30);
    expect(bowl(c)).toBeUndefined();
    manC.action = idle;
    c.step(1);
    expect(vinceBowlWay(c.world)).toMatchObject({ lineStart: 40, madeTick: 70, riseTick: 90 });
  });

  it("a night cut in the middle of the way and played on ends the same, slid or held out", () => {
    for (const room of [true, false]) {
      const a = night();
      a.step(40);
      if (room) makeRoom(a);
      say(a, line(40));
      a.step(45);
      const b = night();
      b.world.things = structuredClone(a.world.things);
      b.world.talk = structuredClone(a.world.talk);
      b.tick = a.tick;
      a.step(700);
      b.step(700);
      expect(bowl(b)!.p).toEqual(bowl(a)!.p);
      expect(bowl(b)!.where).toBe(bowl(a)!.where);
      expect(vinceBowlWay(b.world)).toEqual(vinceBowlWay(a.world));
      expect(b.rows.filter((r) => r.cue === "shop.slide").length).toBe(room ? 1 : 0);
    }
  });
  it("a missed offer stays Vince's even if the hand requests it just as it goes away", () => {
    const n = night();
    n.step(40);
    say(n, line(40));
    n.step(150);
    const way = vinceBowlWay(n.world)!;
    n.world.game.happenings = [{ kind: "deal_started" }] as never;
    n.step(1);
    n.world.game.happenings = [];
    n.step(way.awayTick! - n.tick);
    expect(bowl(n)!.where).toBe("air");
    // A stale request: stepVinceBowl puts it away before hold can take it.
    n.world.hands.left.holds = VINCE_BOWL.id;
    n.step(1);
    expect(bowl(n)).toMatchObject({ where: "away", heldBy: null, owner: null });
    expect(way).toMatchObject({ back: true, ended: "deal", given: false, givenTick: null });
  });

  it("with the hands' unit stepped, the offer extended (B8241): the right hand closes in the held-out bowl and has a peanut, the bowl still in Vince's hand; then the left hand closes on its rim from outside and has the bowl, the player's", () => {
    type Q = [number, number, number, number];
    const idq: Q = [0, 0, 0, 1];
    // The bowl is the whole hand's (kinds.ts, grip "fist"): the hands' unit gives it to a hand whose palm faces it.
    // MEASURED Dec 15, 2026 on the held-out bowl, a pinch and a fist alike, the grip point 4 mm outside its rim or
    // 30 mm under its middle, eight turns of the wrist: from the player's side the wrist turned x +90 takes it (1
    // of 8 turns), from either side across the table 2 of 8 each, from under it 7 of 8; a level palm beside it
    // takes nothing. This row's left hand comes from the player's side with the wrist turned x +90.
    const palmToBowl: Q = [Math.SQRT1_2, 0, 0, Math.SQRT1_2];
    for (const mode of ["pinch", "fist"] as const) {
      const world: World = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      const hands = handsSystem(tablePort);
      hands.init?.(world, ctx);
      system.init?.(world, ctx);
      let wristR: Vec3 = [0.3, 1.1, 0.75];
      let wristL: Vec3 = [-0.3, 1.1, 0.75];
      let madeAt = -1;
      let nutHeldAt = -1;
      let bowlHeldAt = -1;
      let bowlAtNut: { heldBy: string | null; path: unknown; owner: string | null; given: boolean } | null = null;
      const steer = (wrist: Vec3, want: Vec3, q: Q = idq): Vec3 => {
        const gp = gripPointOf({ p: wrist, q });
        const d: Vec3 = [want[0] - gp[0], want[1] - gp[1], want[2] - gp[2]];
        const k = Math.min(1, 0.03 / Math.max(Math.hypot(d[0], d[1], d[2]), 1e-9));
        return [wrist[0] + d[0] * k, wrist[1] + d[1] * k, wrist[2] + d[2] * k];
      };
      for (let tick = 0; tick < 330; tick++) {
        world.tick = tick;
        if (tick === 40) world.talk.speaking = [line(40)];
        const inputs = stillInputs(tick, config);
        const b = world.things.list.find((t) => t.id === VINCE_BOWL.id);
        // The right hand comes down the bowl's axis to 0.03 m over its middle and closes at tick 200.
        if (b && tick >= 130 && tick < 195) wristR = steer(wristR, [b.p[0], b.p[1] + 0.03 + 0.2 * Math.max(0, 1 - (tick - 130) / 40), b.p[2]]);
        // It opens and goes away; the left hand comes to the rim on the player's side, from outside, and closes at tick 300.
        if (tick >= 230 && tick < 260) wristR = steer(wristR, [0.3, 1.1, 0.75 - 0.08]);
        if (b && tick >= 240 && tick < 295) wristL = steer(wristL, [b.p[0], b.p[1], b.p[2] + R + 0.004 + 0.2 * Math.max(0, 1 - (tick - 240) / 40)], palmToBowl);
        const closedR = tick >= 200 && tick < 225;
        inputs.hands.right = { tracked: true, wrist: { p: wristR, q: idq }, pinch: mode === "pinch" && closedR ? 1 : 0, curl: mode === "fist" && closedR ? [0.9, 0.9, 0.9, 0.9, 0.9] : [0, 0, 0, 0, 0], joints: null };
        inputs.hands.left = { tracked: true, wrist: { p: wristL, q: palmToBowl }, pinch: mode === "pinch" && tick >= 300 ? 1 : 0, curl: mode === "fist" && tick >= 300 ? [0.9, 0.9, 0.9, 0.9, 0.9] : [0, 0, 0, 0, 0], joints: null };
        hands.step(world, inputs, tick, ctx);
        system.step(world, inputs, tick, ctx);
        if (madeAt < 0 && (world.things.made.peanut ?? 0) > 0) madeAt = tick;
        const heldR = world.hands.right.holds;
        if (nutHeldAt < 0 && heldR !== null && world.things.list.find((t) => t.id === heldR)?.kind === "peanut") {
          nutHeldAt = tick;
          bowlAtNut = { heldBy: b!.heldBy, path: b!.data.path, owner: b!.owner, given: vinceBowlWay(world)!.given };
        }
        if (tick === 214) {
          expect(world.things.list.find((t) => t.id === heldR)?.kind).toBe("peanut");
          expect(vinceBowlInHand(world, tick)).toBe(true);
          expect(vinceBowlWay(world)).toMatchObject({ given: false, givenTick: null });
        }
        if (bowlHeldAt < 0 && world.hands.left.holds === VINCE_BOWL.id) {
          bowlHeldAt = tick;
          expect(b, mode + ": the first tick in the left hand").toMatchObject({ heldBy: "left", where: "hand", owner: "You", data: { path: false } });
          expect(vinceBowlInHand(world, tick)).toBe(false);
          expect(vinceBowlWay(world)).toMatchObject({ given: true, givenTick: tick });
        }
      }
      const b = world.things.list.find((t) => t.id === VINCE_BOWL.id)!;
      console.log(`REAL HANDS, ${mode}: peanut made at tick ${madeAt}, in the right hand at ${nutHeldAt}, the bowl then ${JSON.stringify(bowlAtNut)}; the bowl in the left hand at ${bowlHeldAt}, owner ${b.owner}, peanuts made ${world.things.made.peanut ?? 0}`);
      expect(madeAt, `${mode}: the tick the peanut was made`).toBe(200);
      expect(nutHeldAt, `${mode}: the tick the right hand had it`).toBe(201);
      expect(bowlAtNut, `${mode}: the bowl as the peanut was taken`).toEqual({ heldBy: null, path: true, owner: null, given: false });
      expect(world.things.made.peanut ?? 0, `${mode}: peanuts made`).toBe(1);
      expect(bowlHeldAt, `${mode}: the tick the left hand had the bowl`).toBeGreaterThanOrEqual(300);
      expect(bowlHeldAt, `${mode}: the tick the left hand had the bowl`).toBeLessThanOrEqual(302);
      expect(b.heldBy).toBe("left");
      expect(b.owner).toBe("You");
      expect(vinceBowlWay(world)!.given).toBe(true);
      expect(vinceBowlWay(world)!.givenTick).toBe(bowlHeldAt);
    }
  });
});

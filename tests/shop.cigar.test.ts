// THE PLAYER'S OWN CIGAR, BY ITS OWN STEP (src/shop/cigar.ts; kit/02-SUBJECT.md:170, C15: "Cuts, lights and smokes a
// cigar"; the lead's B8051, B8059, B8063, B8161). The step reads the world's hands and things and the tick's inputs;
// these rows hand it a world of their own (no night: the hands' own play of it is tests/shop.cigar.night.test.ts
// when it stands). Asserted by ticks.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type HandSide, type Inputs, type Thing, type Vec3, type World } from "../src/core/world";
import { mouthOf } from "../src/scenes/table/peanut";
import { TABLE_NAMES_THE_SHOP_RAISES } from "../src/shop/catalog";
import { CIGAR, cigarEndsOf, cigarStep, newCigarMemory, playersCigarOf } from "../src/shop/cigar";
import { createShopEngine } from "../src/shop/engine";

const thing = (id: string, kind: string, p: Vec3, data: Thing["data"] = {}, where: Thing["where"] = "table"): Thing => ({ id, kind, p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where, owner: "You", data }) as Thing;
const BOX: Vec3 = [0.717, 0.72, 0.697];
const room = () => {
  const list: Thing[] = [thing("cigar_box", "cigar_box", BOX), thing("cigar_cutter", "cigar_cutter", [0.557, 0.7, 0.866]), thing("ashtray", "ashtray", [-0.152, 0.77, 0.182]), thing("bought.1", "lighter", [0.2, 0.77, 0.3], { bought: "bought.1" })];
  const hand = (p: Vec3) => ({ tracked: true, wrist: { p, q: [0, 0, 0, 1] }, pinch: 0, curl: [0, 0, 0, 0, 0], holds: null as string | null, grip: null, gripBlend: 1 });
  const world = {
    tick: 0,
    things: { list, happened: [] as unknown[] },
    hands: { left: hand([-0.2, 0.9, 0.5]), right: hand([0.2, 0.9, 0.5]), head: { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] }, more: { left: {}, right: {} } },
    shop: { lighterLit: false },
  };
  const pinch: Record<HandSide, number> = { left: 0, right: 0 };
  const inputs = () => ({ hands: { left: { pinch: pinch.left }, right: { pinch: pinch.right } } }) as unknown as Inputs;
  const mem = newCigarMemory();
  let tick = 0;
  const step = (doused = false) => cigarStep(world as unknown as World, inputs(), ++tick, mem, doused);
  /** The hand holds the thing at a place: the thing's own place is where the hand has it. */
  const hold = (side: HandSide, id: string, p: Vec3) => {
    world.hands[side].holds = id;
    const t = list.find((x) => x.id === id)!;
    t.p = p;
    t.heldBy = side;
    t.where = "hand" as Thing["where"];
  };
  return { world, list, pinch, mem, step, hold, tick: () => tick };
};
const CIGAR_ID = "made.1";
/** A cigar the table made, lying along z: its foot (+z) toward the player. */
const withCigar = (r: ReturnType<typeof room>, p: Vec3 = [0.3, 0.9, 0.4]) => {
  r.list.push(thing(CIGAR_ID, "cigar", p, { made: "made.1", from: "cigar_box" }));
  return r.list[r.list.length - 1]!;
};

describe("taking one out of the box", () => {
  it("an empty hand that closes within reach of the box while he has none asks for ONE cigar out of it; held closed, closed far away, or with a thing in it, it asks for none", () => {
    const r = room();
    expect(r.step().takeFrom).toBeNull();
    // Far from the box: nothing.
    r.world.hands.right.pinch = 1;
    expect(r.step().takeFrom).toBeNull();
    r.world.hands.right.pinch = 0;
    r.step();
    // At the box, open: nothing; closing: one.
    r.world.hands.right.wrist.p = [BOX[0] - 0.1, BOX[1] + 0.1, BOX[2]];
    expect(r.step().takeFrom).toBeNull();
    r.world.hands.right.pinch = 1;
    expect(r.step().takeFrom).toBe("cigar_box");
    // Held closed, and closed again before the table has made it: none.
    expect(r.step().takeFrom).toBeNull();
    r.world.hands.right.pinch = 0;
    r.step();
    r.world.hands.right.pinch = 1;
    expect(r.step().takeFrom).toBeNull();
    expect(CIGAR.boxReachM).toBe(0.25);
  });
  it("while he has a cigar a hand closing at the box asks for no other; when it is away he may take another, and the new one is whole (not cut, not lit)", () => {
    const r = room();
    const cigar = withCigar(r);
    r.world.hands.right.wrist.p = [BOX[0], BOX[1] + 0.1, BOX[2]];
    r.world.hands.right.pinch = 1;
    const one = r.step();
    expect(one.takeFrom).toBeNull();
    expect(one.state).toEqual({ thing: CIGAR_ID, cut: false, lit: false, litTick: null, drawTick: null });
    expect(playersCigarOf(r.world as unknown as World)?.id).toBe(CIGAR_ID);
    cigar.where = "away";
    r.world.hands.right.pinch = 0;
    expect(r.step().state).toBeNull();
    r.world.hands.right.pinch = 1;
    expect(r.step().takeFrom).toBe("cigar_box");
  });
});

describe("cut, lit, drawn on, put out", () => {
  it("the cutter in a hand, at the mouth end, its index finger closing anew: cut once, one cue cigar.cut at that end; at the foot, or the finger held closed, it cuts nothing", () => {
    const r = room();
    const cigar = withCigar(r);
    const ends = cigarEndsOf(r.world as unknown as World, cigar)!;
    expect(ends.foot[2] - ends.mouth[2]).toBeCloseTo(0.13, 6);
    // At the foot: worked, nothing.
    r.hold("right", "cigar_cutter", ends.foot);
    r.step();
    r.pinch.right = 1;
    expect(r.step().cues).toEqual([]);
    // Brought to the mouth end with the finger still closed: nothing.
    r.hold("right", "cigar_cutter", ends.mouth);
    expect(r.step().state!.cut).toBe(false);
    r.pinch.right = 0;
    r.step();
    r.pinch.right = 1;
    const cut = r.step();
    expect(cut.state!.cut).toBe(true);
    expect(cut.cues).toEqual([{ cue: "cigar.cut", id: CIGAR_ID, at: ends.mouth }]);
    // Again: it is cut already, no second cue.
    r.pinch.right = 0;
    r.step();
    r.pinch.right = 1;
    expect(r.step().cues).toEqual([]);
  });
  it("the foot in the flame of a lit lighter a hand holds: lit on that tick, one cue cigar.light at the foot, the talk's name once; a lighter that is not lit, or 0.2 m away, lights nothing", () => {
    const r = room();
    const cigar = withCigar(r);
    const ends = cigarEndsOf(r.world as unknown as World, cigar)!;
    r.hold("right", "bought.1", [ends.foot[0], ends.foot[1] - 0.05, ends.foot[2]]);
    expect(r.step().lighted).toBe(false);
    r.world.shop.lighterLit = true;
    r.hold("right", "bought.1", [ends.foot[0], ends.foot[1] - 0.2, ends.foot[2]]);
    expect(r.step().lighted).toBe(false);
    r.hold("right", "bought.1", [ends.foot[0], ends.foot[1] - 0.05, ends.foot[2]]);
    const lit = r.step();
    expect(lit.lighted).toBe(true);
    expect(lit.state).toEqual({ thing: CIGAR_ID, cut: false, lit: true, litTick: r.tick(), drawTick: null });
    expect(lit.cues).toEqual([{ cue: "cigar.light", id: CIGAR_ID, at: ends.foot }]);
    const next = r.step();
    expect(next.lighted).toBe(false);
    expect(next.cues).toEqual([]);
    expect(next.state!.lit).toBe(true);
  });
  it("a draw: cut and lit, the mouth end comes to his mouth: drawTick is that tick, once each time it comes; uncut or unlit, no draw", () => {
    const r = room();
    const cigar = withCigar(r);
    const mouth = mouthOf(r.world as unknown as World);
    const atMouth: Vec3 = [mouth[0], mouth[1], mouth[2] + 0.065];
    const away: Vec3 = [0.3, 0.9, 0.4];
    r.hold("left", CIGAR_ID, atMouth);
    expect(r.step().state!.drawTick).toBeNull();
    r.mem.state!.cut = true;
    r.hold("left", CIGAR_ID, away);
    r.step();
    r.hold("left", CIGAR_ID, atMouth);
    expect(r.step().state!.drawTick).toBeNull();
    r.mem.state!.lit = true;
    r.mem.state!.litTick = r.tick();
    r.hold("left", CIGAR_ID, away);
    r.step();
    r.hold("left", CIGAR_ID, atMouth);
    const drew = r.step();
    expect(drew.state!.drawTick).toBe(r.tick());
    const first = r.tick();
    expect(r.step().state!.drawTick).toBe(first);
    r.hold("left", CIGAR_ID, away);
    r.step();
    r.hold("left", CIGAR_ID, atMouth);
    expect(r.step().state!.drawTick).toBe(r.tick());
    expect(cigar.id).toBe(CIGAR_ID);
  });
  it("out: the extinguisher squeezed puts it out and it does not light in the blast; the lit foot pressed in the ashtray puts it out; it lights again", () => {
    const r = room();
    const cigar = withCigar(r);
    const ends = cigarEndsOf(r.world as unknown as World, cigar)!;
    r.world.shop.lighterLit = true;
    r.hold("right", "bought.1", [ends.foot[0], ends.foot[1] - 0.05, ends.foot[2]]);
    expect(r.step().state!.lit).toBe(true);
    const doused = r.step(true);
    expect(doused.state).toMatchObject({ lit: false, litTick: null });
    expect(doused.lighted).toBe(false);
    const again = r.step();
    expect(again.lighted).toBe(true);
    // Carried away from the lighter and its foot pressed in the ashtray.
    r.world.shop.lighterLit = false;
    const tray = r.list.find((t) => t.id === "ashtray")!;
    r.hold("left", CIGAR_ID, [tray.p[0], tray.p[1] + 0.02, tray.p[2] - 0.065]);
    expect(r.step().state).toMatchObject({ lit: false, litTick: null });
  });
});

describe("what the engine writes of it (src/shop/engine.ts, cigarOfTick)", () => {
  it("a take is one row of world.shop.made for the table; the state stands in world.shop.cigar and is absent when he has none; the cues are rows of world.things.happened; cigar.light is one of the talk's names", () => {
    expect(TABLE_NAMES_THE_SHOP_RAISES.get("cigar.light")).toEqual({ man: null });
    const engine = createShopEngine();
    const world = emptyWorld(config, 1987, "capture", "night.first");
    engine.tick = 1;
    engine.cigarOfTick({ takeFrom: "cigar_box", state: null, cues: [], lighted: false });
    engine.syncWorld(world, 0);
    expect(world.shop.made).toEqual([{ id: "made.1", kind: "cigar", count: 1, from: "cigar_box" }]);
    expect(world.shop.cigar).toBeUndefined();
    engine.tick = 2;
    const state = { thing: "made.1", cut: true, lit: true, litTick: 2, drawTick: null };
    engine.cigarOfTick({ takeFrom: null, state, cues: [{ cue: "cigar.cut", id: "made.1", at: [1, 2, 3] }, { cue: "cigar.light", id: "made.1", at: [4, 5, 6] }], lighted: true });
    engine.syncWorld(world, 0);
    expect(world.shop.made).toEqual([]);
    expect(world.shop.cigar).toEqual(state);
    expect(world.things.happened).toEqual([
      { what: "activity", cue: "cigar.cut", id: "made.1", at: [1, 2, 3], speed: 0, on: "You" },
      { what: "activity", cue: "cigar.light", id: "made.1", at: [4, 5, 6], speed: 0, on: "You" },
    ]);
    expect(engine.raisedEvents.filter((e) => e.event === "cigar.light").length).toBe(1);
    engine.tick = 3;
    engine.cigarOfTick({ takeFrom: null, state: null, cues: [], lighted: false });
    engine.syncWorld(world, 0);
    expect(world.shop.cigar).toBeUndefined();
  });
  // The sound's builder's measure, Dec 15, 2026: the table's own lighter (id "lighter", no order) was lit with no
  // row lighter.open. The lid is said from the lighter a hand holds, bought or not; a lighter that only lies there
  // is not it.
  it("the lid of the table's own lighter: a flick with no bought lighter says one lighter.open from the lighter a hand holds, at its place; with none held, no row", () => {
    const thing = (id: string, heldBy: string | null, p: [number, number, number]) => ({ id, kind: "lighter", p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: false, heldBy, where: heldBy === null ? "table" : "hand", owner: "You", data: {} });
    const lids = (list: unknown[]) => {
      const engine = createShopEngine();
      const world = emptyWorld(config, 1987, "capture", "night.first");
      (world.things as unknown as { list: unknown[] }).list = list;
      engine.tick = 5;
      engine.readWorld(world);
      engine.useItem({ item: "lighter", kind: "flick" }, null);
      engine.syncWorld(world, 0);
      return { lit: world.shop.lighterLit, rows: (world.things.happened as unknown as { what: string; cue?: string }[]).filter((r) => r.what === "activity" && r.cue === "lighter.open") };
    };
    const held = lids([thing("other", null, [9, 9, 9]), thing("lighter", "left", [0.1, 0.9, 0.2])]);
    expect(held.lit).toBe(true);
    expect(held.rows).toEqual([{ what: "activity", cue: "lighter.open", id: "lighter", at: [0.1, 0.9, 0.2], speed: 0, on: "You" }]);
    const lying = lids([thing("lighter", null, [0.1, 0.8, 0.2])]);
    expect(lying.lit).toBe(true);
    expect(lying.rows).toEqual([]);
  });
});

// THE FLAME IS ON ONE LIGHTER; A SPARE IN THE OTHER HAND LIGHTS NOTHING (the lead's B11812, Dec 18, 2026).
// `world.shop.lighterLit` is one row for the room; which lighter the flame is on is `world.shop.lighterThing` for a
// hand's flame and, for a flame no hand named (a script's), the one it is shown at (src/shop/things.ts, litLighterOf:
// the first a hand holds, else the first in the room). Two readers asked only "is a lighter here and is the room
// lit":
//   src/shop/cigar.ts (cigarStep): with no thing named, ANY lighter in a hand at the cigar's foot lit it, the spare too.
//   src/shop/hears.ts (worksHeard, inFlame): ANY lighter in the other hand was the flame for the hairspray, the
//     firecrackers and the rocket, named or not.
// THE ROWS (the step and the hearing alone, on worlds of their own; asserted by ticks and metres):
//   (1) cigar, a script's flame, a lighter in each hand: the spare at the foot lights nothing; the flame's own does.
//   (2) cigar, a hand's flame (named): the named one alone lights it; let go of, nothing lights it. Controls: these
//       held before this file.
//   (3) hairspray, a hand's flame on a lighter that left the hand, a spare in the other hand, the room still lit:
//       the closing says "spray", not "spray_through_flame". The flame's own lighter there: through the flame.
//       Past FLAME_REACH_M, or not lit: "spray".
//   (4) hairspray, a script's flame, one lighter in the other hand (the flame is shown at it): through the flame.
//   (5) fuses, incomplete grips and the first tick after a release, before the room confirms the lid shut.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { HandSide, Inputs, Thing, Vec3, World } from "../src/core/world";
import { eyesOf } from "../src/scenes/table/layout";
import { cigarEndsOf, cigarStep, newCigarMemory } from "../src/shop/cigar";
import { FLAME_REACH_M, newWorkMemory, worksHeard } from "../src/shop/hears";
import { litLighterOf } from "../src/shop/things";

const thing = (id: string, kind: string, p: Vec3, data: Thing["data"] = {}): Thing => ({ id, kind, p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data }) as unknown as Thing;

/** A room of the cigar's own step: two bought lighters (A first in the list) and a cigar lying on the table. */
const cigarRoom = () => {
  const list: Thing[] = [thing("bought.A", "lighter", [0.2, 0.77, 0.3], { bought: "bought.A" }), thing("bought.B", "lighter", [0.1, 0.77, 0.3], { bought: "bought.B" }), thing("made.1", "cigar", [0.3, 0.9, 0.4], { made: "made.1", from: "cigar_box" })];
  const hand = (p: Vec3) => ({ tracked: true, wrist: { p, q: [0, 0, 0, 1] }, pinch: 0, curl: [0, 0, 0, 0, 0], holds: null as string | null, grip: null, gripBlend: 1 });
  const world = {
    tick: 0,
    things: { list, happened: [] as unknown[] },
    hands: { left: hand([-0.2, 0.9, 0.5]), right: hand([0.2, 0.9, 0.5]), head: { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] }, more: { left: {}, right: {} } },
    shop: { lighterLit: false } as { lighterLit: boolean; lighterThing?: string },
  };
  const inputs = { hands: { left: { pinch: 0 }, right: { pinch: 0 } } } as unknown as Inputs;
  const mem = newCigarMemory();
  let tick = 0;
  const step = () => cigarStep(world as unknown as World, inputs, ++tick, mem, false);
  const ends = cigarEndsOf(world as unknown as World, list[2]!)!;
  const AT: Vec3 = [ends.foot[0], ends.foot[1] - 0.05, ends.foot[2]];
  const FAR: Vec3 = [ends.foot[0], ends.foot[1] - 0.6, ends.foot[2]];
  const hold = (side: HandSide, id: string, p: Vec3) => {
    world.hands[side].holds = id;
    const t = list.find((x) => x.id === id)!;
    t.p = p;
    t.heldBy = side;
    t.where = "hand" as Thing["where"];
  };
  const letGo = (side: HandSide, p: Vec3) => {
    const t = list.find((x) => x.id === world.hands[side].holds)!;
    world.hands[side].holds = null;
    t.p = p;
    t.heldBy = null;
    t.where = "table" as Thing["where"];
  };
  return { world, step, hold, letGo, AT, FAR, shown: () => litLighterOf(world as unknown as World)?.id ?? null };
};

describe("the cigar is lit by the flame's own lighter alone (src/shop/cigar.ts)", () => {
  it("(1) a script's flame, a lighter in each hand: the spare at the cigar's foot lights nothing on 60 ticks; the one the flame is shown at, brought there, lights it on the tick", () => {
    const r = cigarRoom();
    r.world.shop.lighterLit = true;
    r.hold("left", "bought.A", r.FAR);
    r.hold("right", "bought.B", r.AT);
    expect(r.world.shop.lighterThing, "no hand named it").toBeUndefined();
    expect(r.shown(), "the flame is shown at the first held").toBe("bought.A");
    const lit: number[] = [];
    for (let i = 0; i < 60; i++) if (r.step().lighted) lit.push(i);
    console.log(`MEASURED the spare at the foot under a script's flame: the cigar lit on ${lit.length} of 60 ticks${lit.length ? `, the first tick ${lit[0]}` : ""}`);
    expect(lit, "ticks the spare lit the cigar").toEqual([]);
    r.hold("right", "bought.B", r.FAR);
    r.hold("left", "bought.A", r.AT);
    expect(r.step().lighted, "the flame's own, at the foot").toBe(true);
  });

  it("(2) a hand's flame: the named lighter alone lights it; the named one let go of and lying at the foot, the spare held there, nothing lights it", () => {
    const r = cigarRoom();
    r.world.shop.lighterLit = true;
    r.world.shop.lighterThing = "bought.B";
    r.hold("left", "bought.A", r.AT);
    r.hold("right", "bought.B", r.FAR);
    for (let i = 0; i < 60; i++) expect(r.step().lighted, `the spare at the foot, tick ${i}`).toBe(false);
    r.letGo("right", r.AT);
    for (let i = 0; i < 60; i++) expect(r.step().lighted, `the named one let go of, tick ${i}`).toBe(false);
    r.hold("left", "bought.A", r.FAR);
    r.hold("right", "bought.B", r.AT);
    expect(r.step().lighted, "the named one, held at the foot").toBe(true);
  });
});

/** A real night's world at rest. */
const restingWorld = (): World => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  night.engine.step(60);
  return night.engine.world as World;
};
const SPRAY: Vec3 = [-0.1, 1.0, 0.6];
const withHands = (base: World, o: { lit: boolean; named?: string; right: string | null; rightAt?: Vec3; lying?: { id: string; at: Vec3 }[]; item?: "firecrackers" | "bottle_rocket" }): World => {
  const more = base.hands.more!;
  const mk = (id: string, kind: string, p: Vec3, heldBy: HandSide | null): Thing => ({ id, kind, p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: false, heldBy, where: heldBy ? "hand" : "table", owner: "You", data: { bought: id } }) as unknown as Thing;
  const ids = ["zz.item", "zz.A", "zz.B"];
  const list: Thing[] = [...base.things.list.filter((t) => !ids.includes(t.id) && t.kind !== "lighter"), mk("zz.item", o.item ?? "hairspray", SPRAY, "left")];
  for (const l of o.lying ?? []) list.push(mk(l.id, "lighter", l.at, null));
  if (o.right !== null) list.push(mk(o.right, "lighter", o.rightAt!, "right"));
  const shop = { ...base.shop, lighterLit: o.lit } as World["shop"];
  if (o.named !== undefined) shop.lighterThing = o.named;
  else delete shop.lighterThing;
  return {
    ...base,
    shop,
    things: { ...base.things, list },
    hands: {
      ...base.hands,
      left: { ...base.hands.left, holds: "zz.item", gripBlend: 1 },
      right: { ...base.hands.right, holds: o.right, gripBlend: 1 },
      more: { ...more, left: { ...more.left, thing: { p: SPRAY, q: [0, 0, 0, 1] } }, right: { ...more.right, thing: o.right !== null ? { p: o.rightAt!, q: [0, 0, 0, 1] } : undefined } },
    },
  } as unknown as World;
};
const pinch = (left: number): Inputs => ({ hands: { left: { pinch: left }, right: { pinch: 0 } } }) as unknown as Inputs;
/** The hairspray's index finger open on one tick and closed on the next, in a memory of its own: what the closing says. */
const closing = (world: World): string[] => {
  const mem = newWorkMemory();
  worksHeard(world, pinch(0), mem);
  return worksHeard(world, pinch(1), mem).filter((u) => u.item === "hairspray").map((u) => `${u.item}.${u.kind}`);
};
const NEAR: Vec3 = [SPRAY[0] + FLAME_REACH_M - 0.02, SPRAY[1], SPRAY[2]];
const PAST: Vec3 = [SPRAY[0] + FLAME_REACH_M + 0.02, SPRAY[1], SPRAY[2]];
const LYING: Vec3 = [0.2, 0.775, 0.3];

describe("the hairspray is in the flame of the flame's own lighter alone (src/shop/hears.ts, inFlame)", () => {
  it("(3) a hand's flame on a lighter that left the hand, the room still lit, a spare in the other hand beside the nozzle: a plain spray; the flame's own lighter there: through the flame; past the reach, or not lit: a plain spray", () => {
    const base = restingWorld();
    const got = {
      spare: closing(withHands(base, { lit: true, named: "zz.A", right: "zz.B", rightAt: NEAR, lying: [{ id: "zz.A", at: LYING }] })),
      own: closing(withHands(base, { lit: true, named: "zz.A", right: "zz.A", rightAt: NEAR, lying: [{ id: "zz.B", at: LYING }] })),
      past: closing(withHands(base, { lit: true, named: "zz.A", right: "zz.A", rightAt: PAST })),
      unlit: closing(withHands(base, { lit: false, right: "zz.A", rightAt: NEAR })),
      none: closing(withHands(base, { lit: true, named: "zz.A", right: null, lying: [{ id: "zz.A", at: LYING }] })),
    };
    console.log(`MEASURED the hairspray's closing: ${JSON.stringify(got)}`);
    expect(got.own, "the flame's own lighter beside the nozzle").toEqual(["hairspray.spray_through_flame"]);
    expect(got.past, "the flame's own, past the reach").toEqual(["hairspray.spray"]);
    expect(got.unlit, "not lit").toEqual(["hairspray.spray"]);
    expect(got.none, "no lighter in the other hand").toEqual(["hairspray.spray"]);
    expect(got.spare, "a spare beside the nozzle while the flame is another's").toEqual(["hairspray.spray"]);
  });

  it("(4) a script's flame, one lighter in the other hand: the flame is shown at it and the spray goes through it, with the room's first lighter lying on the table", () => {
    const base = restingWorld();
    const world = withHands(base, { lit: true, right: "zz.B", rightAt: NEAR, lying: [{ id: "zz.A", at: LYING }] });
    expect(litLighterOf(world)?.id, "the flame is shown at the held one").toBe("zz.B");
    expect(closing(world)).toEqual(["hairspray.spray_through_flame"]);
  });
});

describe("only a confirmed grip can use or pass on a flame", () => {
  it.each([["firecrackers", "light_string"], ["bottle_rocket", "launch"]] as const)("%s: a spare cannot light the fuse or consume the actual ignition", (item, kind) => {
    const mem = newWorkMemory();
    const world = withHands(restingWorld(), { item, lit: true, named: "zz.A", right: "zz.B", rightAt: NEAR, lying: [{ id: "zz.A", at: LYING }] });
    expect(worksHeard(world, pinch(0), mem)).toEqual([]);
    world.shop.lighterThing = "zz.B";
    expect(worksHeard(world, pinch(0), mem)).toMatchObject([{ item, kind }]);
    expect(worksHeard(world, pinch(0), mem)).toEqual([]);
  });

  it("shuts the released lighter once and does not ignite a spray with the spare on that same step", () => {
    const base = restingWorld();
    const mem = newWorkMemory();
    const held = withHands(base, { lit: true, named: "zz.A", right: "zz.A", rightAt: NEAR });
    expect(worksHeard(held, pinch(0), mem)).toEqual([]);
    const released = withHands(base, { lit: true, named: "zz.A", right: "zz.B", rightAt: NEAR, lying: [{ id: "zz.A", at: LYING }] });
    expect(worksHeard(released, pinch(1), mem)).toMatchObject([{ item: "lighter", kind: "shut" }, { item: "hairspray", kind: "spray" }]);
    expect(worksHeard(released, pinch(1), mem)).toEqual([]);
  });

  it("does not tell Sal about a flame on the felt when only the spare comes to him", () => {
    const base = restingWorld();
    const at = base.men.Sal.headDrawn?.p ?? eyesOf("Sal");
    const world = withHands(base, { lit: true, named: "zz.A", right: "zz.B", rightAt: at, lying: [{ id: "zz.A", at: LYING }] });
    expect(worksHeard(world, pinch(0), newWorkMemory())).toEqual([]);
    world.shop.lighterThing = "zz.B";
    expect(worksHeard(world, pinch(0), newWorkMemory())).toMatchObject([{ item: "lighter", kind: "flame_at_man", man: "Sal" }]);
  });

  it("the lighter still names the right hand but the hand no longer has it", () => {
    const world = withHands(restingWorld(), { lit: true, right: "zz.A", rightAt: NEAR });
    world.hands.right.holds = null;
    expect(closing(world)).toEqual(["hairspray.spray"]);
  });
});

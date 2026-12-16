// THE SPRAY PAST THE FLAME BY THE MOUSE ALONE (the lead's B8591: "get the spray past the flame. Preserve wrist spacing
// and actual contact"; B8633: "valid playing paths including two-handed table tricks"). Only pointer moves, the
// button and the keys of src/hands/mouse-keys.json are given: the lighter is bought and taken, T lights it, Tab, the
// hairspray is bought and taken by the other hand, the pointer goes to a man, T squeezes. The shop hears a spray
// through the flame when the can's middle is within FLAME_REACH_M (0.15 m, src/shop/hears.ts) of the lit lighter in
// the other hand. MEASURED before (the can on its arm, the lighter brought before it by Tab): 0.198 m between the
// two with the wrists 0.221 m apart, and no fire. Now the can is held behind the flame (src/hands/sources/mouse.ts,
// FLAME) where its wrist is on the arm and 0.2 m and more from the other wrist; with no such place it is held as it
// was and the shop hears a plain spray. Bars by ticks and by what the shop heard; metres are printed as measures.
// NOT BARRED HERE, measured and told to the lead: while he sits back from the lean that took a served thing its wrist
// stands past the arm for some ticks (0.606 to 0.658 m from the leaned shoulder); the bars begin when he has sat back.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Thing, Vec3 } from "../src/core/world";
import { dist, rot } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { AIM, FLAME, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { FLAME_REACH_M } from "../src/shop/hears";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const MEN = ["Sal", "Vince", "Donnie"] as const;
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;

/** A night in which the mouse buys `item` by a press, leans (E) to take what Sal served, and sits back with it. */
const served = (item: string, hand: HandSide = "right") => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  // the page's own picture (src/capture/api.ts, startGame)
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  /** A second thing bought on the next tick (the same press the first is bought by). */
  let buyNext: string | null = null;
  const pinch = { left: 0, right: 0 };
  night.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      if (n === 30) i.presses.push(`shop.buy:${item}`);
      if (buyNext !== null) i.presses.push(`shop.buy:${buyNext}`);
      buyNext = null;
      n++;
      pinch.left = i.hands.left?.pinch ?? 0;
      pinch.right = i.hands.right?.pinch ?? 0;
      return i;
    },
  });
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  expect(id).not.toBeNull();
  const thing = (): Thing => world.things.list.find((t) => t.id === id)!;
  const read = { wristMost: 0, headMost: 0, held: true, low: Infinity };
  /** Both hands, every tick from `two.on` on: each wrist from its leaned shoulder at its most, the two wrists at their nearest, the largest step of a wrist. */
  const two: { on: boolean; armMost: number; apartLeast: number; stepMost: number; last: Record<HandSide, Vec3 | null> } = { on: false, armMost: 0, apartLeast: Infinity, stepMost: 0, last: { left: null, right: null } };
  let side: HandSide | null = null;
  let watch = false;
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      if (two.on) {
        const head = world.hands.head.p;
        for (const sd of ["left", "right"] as const) {
          const S = shoulderOf(sd, config);
          const p = world.hands[sd].wrist.p;
          two.armMost = Math.max(two.armMost, dist(p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]));
          const was = two.last[sd];
          if (was) two.stepMost = Math.max(two.stepMost, dist(p, was));
          two.last[sd] = [p[0], p[1], p[2]];
        }
        two.apartLeast = Math.min(two.apartLeast, dist(world.hands.left.wrist.p, world.hands.right.wrist.p));
      }
      if (!watch || !side) continue;
      const head = world.hands.head.p;
      const S = shoulderOf(side, config);
      read.wristMost = Math.max(read.wristMost, dist(world.hands[side].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]));
      read.headMost = Math.max(read.headMost, dist(head, seatHead));
      // the carried thing's body over the felt: its round's lowest point, as the hand holds it on this tick
      const shape = tablePort.shape(world, id!);
      const t = moreOf(world)[side].thing;
      if (shape && t && world.hands[side].holds === id) {
        const up = rot(t.q, [0, 1, 0])[1];
        read.low = Math.min(read.low, t.p[1] - (shape.halfHeight * Math.abs(up) + shape.radius * Math.sqrt(Math.max(0, 1 - up * up))) - tablePort.layout(world).feltY);
      }
    }
  };
  let x = 0;
  let y = -0.2;
  /** The pointer goes to where the place is in the picture, over `ticks`; false where the place is not in the picture. */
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
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  step(120);
  if (hand === "left") {
    // the other hand is taken by its key (Tab), as a player takes it
    key("switch", true);
    step(2);
    key("switch", false);
    step(10);
  }
  expect(point(thing().p, 24)).toBe(true);
  step(10);
  key("lean", true);
  step(60);
  point(thing().p, 18);
  step(10);
  point(thing().p, 6);
  step(10);
  mouse.push(world.tick, { type: "down" });
  for (let i = 0; i < 120 && side === null; i++) {
    step(1);
    side = world.hands.right.holds === id ? "right" : world.hands.left.holds === id ? "left" : null;
  }
  expect(side).not.toBeNull();
  key("lean", false);
  step(90);
  watch = true;
  const s = side!;
  const headOf = (man: (typeof MEN)[number]): Vec3 => {
    const p = world.men[man]!.headDrawn!.p;
    return [p[0], p[1], p[2]];
  };
  /** The thing as the hand holds it on this tick. */
  const inHand = (): Thing => {
    const t = moreOf(world)[s].thing;
    return t ? { ...thing(), p: [t.p[0], t.p[1], t.p[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]] } : thing();
  };
  /** The events of use the shop has sent out so far in this night ("use...."). */
  const uses = (): string[] => night.set.shop.dispatchedEvents().map((d) => d.event).filter((e) => e.startsWith("use."));
  return { two, world, mouse, side: s, id: id!, thing, inHand, step, point, key, read, pinch, headOf, uses, up: () => mouse.push(world.tick, { type: "up" }), buy: (what: string) => void (buyNext = what) };
};

type Man = "Sal" | "Vince" | "Donnie";
const APART_M = 0.2;
/**
 * The lighter in one hand (the right; `mirror`: laid on his left and taken again by the left), lit by T unless
 * `lit` is false, the hairspray in the other. `lighterTo`: Tab, the button up and down, and the lighter is carried
 * there and lifted `lifts` notches, then Tab back. The pointer on the man, T held 20 ticks.
 */
const sprayed = (o: { man: Man; mirror?: boolean; lit?: boolean; lighterTo?: Vec3; lifts?: number; item?: string }) => {
  const n = served("lighter");
  const w = n.world;
  const tab = () => {
    n.key("switch", true);
    n.step(2);
    n.key("switch", false);
    n.step(10);
  };
  /** Tab, then the button let go and pressed again: the hand that holds follows the mouse again. */
  const again = () => {
    tab();
    n.up();
    n.step(2);
    n.mouse.push(w.tick, { type: "down" });
    n.step(2);
  };
  const holderOf = (id: string): HandSide | null => (w.hands.left.holds === id ? "left" : w.hands.right.holds === id ? "right" : null);
  if (o.mirror) {
    n.point([-0.12, 0.74, 0.4], 20);
    n.step(30);
    n.up();
    n.step(120);
    tab();
    n.point(n.thing().p, 20);
    n.step(10);
    n.mouse.push(w.tick, { type: "down" });
    for (let i = 0; i < 120 && holderOf(n.id) === null; i++) n.step(1);
    n.step(40);
    n.point([-0.15, 0.85, 0.4], 20);
  } else n.point([0.15, 0.85, 0.4], 20);
  n.step(20);
  if (o.lit !== false) {
    n.key("tip", true);
    n.step(20);
    n.key("tip", false);
    n.step(40);
  }
  const lighterHand = holderOf(n.id);
  const before = new Set(w.things.list.map((t) => t.id));
  n.buy(o.item ?? "hairspray");
  let can: string | null = null;
  for (let i = 0; i < 2400 && can === null; i++) {
    n.step(1);
    const t = w.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) can = t.id;
  }
  const canAt = () => w.things.list.find((t) => t.id === can)!.p;
  tab();
  n.up();
  n.step(2);
  n.point(canAt(), 24);
  n.step(10);
  n.key("lean", true);
  n.step(60);
  n.point(canAt(), 18);
  n.step(10);
  n.point(canAt(), 6);
  n.step(10);
  n.mouse.push(w.tick, { type: "down" });
  for (let i = 0; i < 120 && holderOf(can!) === null; i++) n.step(1);
  n.key("lean", false);
  n.step(90);
  const canHand = holderOf(can!);
  // he has sat back with a thing in each hand: both wrists are read from here
  n.two.on = true;
  let carried = true;
  if (o.lighterTo) {
    again();
    carried = n.point(o.lighterTo, 20);
    n.step(40);
    for (let k = 0; k < (o.lifts ?? 0); k++) {
      n.key("lift", true);
      n.step(2);
      n.key("lift", false);
      n.step(20);
    }
    again();
  }
  const pointed = n.point(n.headOf(o.man), 20);
  n.step(40);
  const e0 = n.uses().length;
  const held = (side: HandSide): Vec3 => {
    const t = moreOf(w)[side].thing!;
    return [t.p[0], t.p[1], t.p[2]];
  };
  let apartOnT = Infinity;
  /** Where the aimed thing is held on the last tick of T. */
  let heldAt: Vec3 | null = null;
  n.key("tip", true);
  for (let i = 0; i < 20; i++) {
    n.step(1);
    if (canHand && lighterHand) apartOnT = Math.min(apartOnT, dist(held(canHand), held(lighterHand)));
    if (canHand) heldAt = held(canHand);
  }
  n.key("tip", false);
  n.step(30);
  const S = canHand ? shoulderOf(canHand, config) : ([0, 0, 0] as Vec3);
  return { n, can, canHand, lighterHand, carried, pointed, heldAt, lit: w.shop?.lighterLit === true, apartOnT, canFromShoulder: canHand ? dist(held(canHand), S) : NaN, heard: n.uses().slice(e0) };
};
const said = (name: string, r: ReturnType<typeof sprayed>) =>
  console.log(
    `${name}, MEASURED: the lighter in the ${r.lighterHand} hand (lit ${r.lit}), the can in the ${r.canHand}; on T the two middles ${r.apartOnT.toFixed(3)} m apart at the least (the shop's bar ${FLAME_REACH_M}); from both held on, the wrists ${r.n.two.apartLeast.toFixed(3)} m apart at the least, a wrist ${r.n.two.armMost.toFixed(3)} m from its shoulder at the most, the largest wrist step ${(r.n.two.stepMost * 1000).toFixed(1)} mm; the shop heard ${r.heard.join(",") || "nothing"}`,
  );
/** The bars every row holds: the hands as they must be whatever burned. */
const kept = (r: ReturnType<typeof sprayed>) => {
  expect(r.pointed, "the man is in the seat's picture").toBe(true);
  expect(r.carried, "the lighter's place is in the seat's picture").toBe(true);
  expect(r.canHand, "a hand has the can").not.toBeNull();
  expect(r.lighterHand, "a hand has the lighter").not.toBeNull();
  expect(r.canHand).not.toBe(r.lighterHand);
  expect(r.n.two.apartLeast, "the wrists keep 0.2 m apart").toBeGreaterThanOrEqual(APART_M - 1e-6);
  expect(r.n.two.armMost, "no wrist past the arm").toBeLessThanOrEqual(ARM_M + 1e-6);
  expect(r.n.two.stepMost, "no wrist step over 55 mm a tick").toBeLessThanOrEqual(0.055 + 1e-9);
};

describe("the spray past the flame, the mouse alone (B8591)", () => {
  it("the can is held nearer the flame than the shop's reach, by a margin", () => {
    expect(FLAME.behindM).toBeLessThan(FLAME.mostM);
    expect(FLAME.mostM).toBeLessThan(FLAME_REACH_M);
    expect(FLAME.clearM).toBeGreaterThan(0);
  });

  const rows: { name: string; o: Parameters<typeof sprayed>[0] }[] = [
    { name: "the lighter where it was lit, the pointer on Donnie", o: { man: "Donnie" } },
    { name: "the lighter carried to his left by Tab, the pointer on Sal", o: { man: "Sal", lighterTo: [-0.15, 0.74, 0.25] } },
    { name: "the hands the other way round, the lighter carried to the middle, the pointer on Vince", o: { man: "Vince", mirror: true, lighterTo: [-0.02, 0.74, 0.25] } },
  ];
  for (const row of rows) {
    it(`${row.name}: T, and the shop hears the fire on him`, () => {
      const r = sprayed(row.o);
      said(row.name, r);
      kept(r);
      expect(r.lit, "the lighter burns").toBe(true);
      expect(r.apartOnT, "the can is in the flame").toBeLessThanOrEqual(FLAME_REACH_M);
      expect(r.heard).toContain("use.hairspray.fire");
      expect(r.heard).toContain(`use.hairspray.fire.${row.o.man.toLowerCase()}`);
      expect(r.heard.filter((e) => e.startsWith("use.hairspray.spray"))).toEqual([]);
    }, 240_000);
  }

  it("no place behind the flame on the arm (the lighter in the right hand where it was lit, the pointer on Vince): held as it was, a plain spray", () => {
    const r = sprayed({ man: "Vince" });
    said("no place: Vince", r);
    kept(r);
    expect(r.apartOnT, "the can is not in the flame").toBeGreaterThan(FLAME_REACH_M);
    expect(r.canFromShoulder, "the can on its arm as it was (AIM.outM out, a little over)").toBeLessThan(AIM.outM + 0.12);
    expect(r.heard).toContain("use.hairspray.spray.vince");
    expect(r.heard.filter((e) => e.startsWith("use.hairspray.fire"))).toEqual([]);
  }, 240_000);

  it("the lighter not lit: the can is held as it was and nothing burns", () => {
    const r = sprayed({ man: "Donnie", lit: false });
    said("not lit: Donnie", r);
    kept(r);
    expect(r.lit).toBe(false);
    expect(r.apartOnT, "the can is not brought to the lighter").toBeGreaterThan(FLAME_REACH_M);
    expect(r.heard).toContain("use.hairspray.spray.donnie");
    expect(r.heard.filter((e) => e.startsWith("use.hairspray.fire"))).toEqual([]);
  }, 240_000);

  // THE CAN ALONE (the lead's B8673): another aimed thing is not brought behind the flame. The extinguisher with the
  // lighter lit in the other hand is held where it is held with the lighter not lit, to SAME_M, on the pointer that
  // brings the can to the flame (Donnie).
  it("the extinguisher, the lighter lit in the other hand: held as with the lighter not lit, not behind the flame", () => {
    const SAME_M = 0.001;
    const lit = sprayed({ man: "Donnie", item: "extinguisher" });
    const not = sprayed({ man: "Donnie", item: "extinguisher", lit: false });
    said("extinguisher, lit: Donnie", lit);
    said("extinguisher, not lit: Donnie", not);
    kept(lit);
    kept(not);
    expect(lit.lit).toBe(true);
    expect(not.lit).toBe(false);
    expect(lit.heldAt).not.toBeNull();
    expect(not.heldAt).not.toBeNull();
    const off = dist(lit.heldAt!, not.heldAt!);
    console.log(`extinguisher, MEASURED: held ${(off * 1000).toFixed(2)} mm from where it is held with the lighter not lit; ${lit.apartOnT.toFixed(3)} m from the lit lighter (FLAME.mostM ${FLAME.mostM})`);
    expect(off, "the extinguisher's place with the lighter lit against not lit, metres").toBeLessThanOrEqual(SAME_M);
    expect(lit.apartOnT, "the extinguisher is not brought to the flame").toBeGreaterThan(FLAME.mostM);
    expect(lit.heard.filter((e) => e.startsWith("use.hairspray"))).toEqual([]);
  }, 480_000);
});

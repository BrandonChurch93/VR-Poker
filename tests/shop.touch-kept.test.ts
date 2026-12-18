// ONE TOUCH, ONE ANSWER (the lead's B11164, Dec 17, 2026: "One stationary hand must not charge repeatedly when the
// man moves"; kit/13-SHOP.md, rule 3: "Every touch gets an answer").
//
// Each row is a night played by the hands' own scripted source: a thing is bought by the press a Buy makes and
// taken by the hands' own take, and a wrist is led. No field of the world is written by a row. A hand, or the
// running clippers in it, comes to a man once and is then kept at one place of the room for HELD_TICKS ticks: the
// player does nothing new in them, and the man moves as he will. Counts are of ticks.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "../src/core/world";
import { rot } from "../src/hands/math";
import { FAN, playerHands } from "../src/hands/player-script";
import { moneyOf } from "../src/scenes/table/money";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { TABLE } from "../src/scenes/table/layout";
import { gripPointOf } from "../src/scenes/table/queries";
import regions from "../src/faces/hair.regions.json";
import steps from "../src/scenes/sal/built/headsteps.json";
import { placesOf } from "../src/scenes/sal/built/places.tool";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL_GREY_TOP_M, salsPartAt, toAnotherPart } from "../src/shop/clipzone";
import { DARTBOARD, STICK, inBull, stuckDartsOf } from "../src/shop/stuck";
import { shoulderOf } from "../src/hands/sleeve";

type Man = "Sal" | "Vince" | "Donnie";
/**
 * Where the rows mean "his side": this many degrees round from his front, behind his ear. MEASURED Dec 17, 2026
 * (src/shop/hairmap.json, the film head's mask `sides`): Sal's grey lies behind his ears, 90 degrees round and
 * more; his temple before the ear has none.
 */
const BEHIND_EAR_DEG = 135;
/** The row's own bar: the blade is at his head inside the ellipsoid of his head as drawn grown by this, metres. */
const BLADE_BAR_M = 0.06;

/** A night whose inputs are the hands' own scripted source; a press given is pressed once, on the next tick; a path given leads one wrist. */
const nightByHands = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const presses: string[] = [];
  let path: { side: HandSide; at: Vec3[]; k: number; pinchFrom: number; pinchTo: number; closeFrom: number; closeTo: number } | null = null;
  let path2: { side: HandSide; at: Vec3[]; k: number } | null = null;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      while (presses.length > 0) inputs.presses.push(presses.shift()!);
      if (path && path.k < path.at.length) {
        const hand = inputs.hands[path.side];
        hand.wrist = { p: path.at[path.k]!, q: hand.wrist.q };
        if (path.k >= path.pinchFrom && path.k < path.pinchTo) hand.pinch = 1;
        if (path.k >= path.closeFrom && path.k < path.closeTo) {
          hand.curl = [1, 1, 1, 1, 1];
          hand.pinch = 1;
        }
        path.k++;
      }
      if (path2 && path2.k < path2.at.length) {
        const hand = inputs.hands[path2.side];
        hand.wrist = { p: path2.at[path2.k]!, q: hand.wrist.q };
        path2.k++;
      }
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  return {
    night,
    world,
    hands,
    source,
    press: (p: string) => presses.push(p),
    /**
     * One wrist led from where it is through the places given, `ticks[i]` ticks to the i-th at one speed, the turn
     * of the wrist left as the source has it. `pinch`: the index finger closed on the ticks [from, to) of the path.
     */
    lead: (side: HandSide, through: readonly Vec3[], ticks: readonly number[], pinch: readonly [number, number] = [0, 0], close: readonly [number, number] = [0, 0]) => {
      const at: Vec3[] = [];
      let a: Vec3 = world.hands[side].wrist.p;
      through.forEach((b, i) => {
        for (let k = 1; k <= ticks[i]!; k++) at.push([a[0] + ((b[0] - a[0]) * k) / ticks[i]!, a[1] + ((b[1] - a[1]) * k) / ticks[i]!, a[2] + ((b[2] - a[2]) * k) / ticks[i]!]);
        a = b;
      });
      path = { side, at, k: 0, pinchFrom: pinch[0], pinchTo: pinch[1], closeFrom: close[0], closeTo: close[1] };
      return at.length;
    },
    /** The other wrist led at the same time, as `lead` leads one: an open hand, no finger closed. */
    also: (side: HandSide, through: readonly Vec3[], ticks: readonly number[]) => {
      const at: Vec3[] = [];
      let a: Vec3 = world.hands[side].wrist.p;
      through.forEach((b, i) => {
        for (let k = 1; k <= ticks[i]!; k++) at.push([a[0] + ((b[0] - a[0]) * k) / ticks[i]!, a[1] + ((b[1] - a[1]) * k) / ticks[i]!, a[2] + ((b[2] - a[2]) * k) / ticks[i]!]);
        a = b;
      });
      path2 = { side, at, k: 0 };
      return at.length;
    },
  };
};
type Night = ReturnType<typeof nightByHands>;

/** A place of a man's head as drawn: `own` metres from its middle along the head's own axes (+x his left, +y up, +z his forward). */
const onDrawnHead = (world: World, man: Man, own: Vec3): Vec3 => {
  const h = world.men[man].headDrawn;
  expect(h, `world.men.${man}.headDrawn`).toBeDefined();
  const r = rot(h!.q, own);
  return [h!.p[0] + r[0], h!.p[1] + r[1], h!.p[2] + r[2]];
};
/** A place of the room in the axes of a man's head as drawn, metres from its middle. */
const inDrawnHead = (world: World, man: Man, p: readonly number[]): Vec3 => {
  const h = world.men[man].headDrawn!;
  return rot([-h.q[0], -h.q[1], -h.q[2], h.q[3]], [p[0]! - h.p[0], p[1]! - h.p[1], p[2]! - h.p[2]]);
};
/** How far out of his head as drawn, grown by `grow` metres, a place stands: 1 on it. */
const outOf = (world: World, man: Man, p: readonly number[], grow: number): number => {
  const h = world.men[man].headDrawn!;
  const d = inDrawnHead(world, man, p);
  return Math.hypot(d[0] / (h.halfM[0] + grow), d[1] / (h.halfM[1] + grow), d[2] / (h.halfM[2] + grow));
};
/** The place on the ellipsoid of his head as drawn, grown by `off` metres, at `deg` degrees up from his `side` (+1 his left, -1 his right) toward the top, in his head's own axes. */
const onArc = (world: World, man: Man, side: 1 | -1, deg: number, off: number, round = BEHIND_EAR_DEG): Vec3 => {
  const h = world.men[man].headDrawn!;
  const a = (deg * Math.PI) / 180;
  const r = (round * Math.PI) / 180;
  return [side * (h.halfM[0] + off) * Math.cos(a) * Math.sin(r), (h.halfM[1] + off) * Math.sin(a), (h.halfM[2] + off) * Math.cos(a) * Math.cos(r)];
};

/** Buys a thing by the press a Buy makes and plays until it lies still, served: its id. */
const bought = (n: Night, item: string): string => {
  const { night, world } = n;
  const before = new Set(world.things.list.map((t) => t.id));
  night.engine.step(30);
  n.press(`shop.buy:${item}`);
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  expect(id, `the ${item} was not served in 2,400 ticks`).not.toBeNull();
  night.engine.step(120);
  return id!;
};
/** The hand takes the thing by the hands' own take: held within 150 ticks. */
const taken = (n: Night, side: HandSide, id: string): void => {
  n.hands.add([{ do: "take", hand: side, thing: id }]);
  n.night.engine.step(150);
  expect(n.world.hands[side].holds, `the ${side} hand does not hold ${id} 150 ticks after the take was asked`).toBe(id);
};
/** The events the shop raised since `from`, with the tick each was raised on. */
const raisedSince = (n: Night, from: number): string[] => n.night.set.shop.dispatchedEvents().slice(from).map((e) => e.event);

/**
 * The clippers, held and switched on over the lap, are led so that THEIR MIDDLE (not the wrist) goes through the
 * places given, each a place of the man's head's own axes as drawn, `ticks` ticks a leg, and then back to where
 * the wrist was. What the shop heard of the clippers on the way, each with where the clippers stood in his head's
 * own axes on the tick it was heard.
 */
const ledOver = (n: Night, side: HandSide, id: string, man: Man, through: readonly Vec3[], ticks: number, away = true) => {
  const { night, world } = n;
  const more = world.hands.more as unknown as Record<HandSide, { real?: { p: Vec3 }; thing?: { p: Vec3 } }>;
  const wrist = more[side].real?.p;
  const held = more[side].thing?.p;
  expect(wrist && held, `the ${side} hand's real wrist and the place of the thing it holds (world.hands.more.${side})`).toBeTruthy();
  const off: Vec3 = [held![0] - wrist![0], held![1] - wrist![1], held![2] - wrist![2]];
  const home: Vec3 = [...world.hands[side].wrist.p];
  const places = through.map((own): Vec3 => {
    const p = onDrawnHead(world, man, own);
    return [p[0] - off[0], p[1] - off[1], p[2] - off[2]];
  });
  const total = n.lead(side, away ? [...places, home] : places, [...places.map(() => ticks), ...(away ? [ticks] : [])]);
  let seen = night.set.shop.dispatchedEvents().length;
  const cuts: { event: string; own: Vec3; out: number; part: string; tick: number }[] = [];
  let nearest = Infinity;
  let holds = 0;
  for (let k = 0; k < total + 30; k++) {
    night.engine.step(1);
    if (world.hands[side].holds === id) holds++;
    const p = more[side].thing?.p ?? world.things.list.find((x) => x.id === id)!.p;
    const out = outOf(world, man, p, 0);
    nearest = Math.min(nearest, out);
    const all = night.set.shop.dispatchedEvents();
    for (const e of all.slice(seen)) {
      if (!e.event.startsWith("use.clippers.")) continue;
      const own = inDrawnHead(world, man, p);
      cuts.push({ event: e.event, own, out: outOf(world, man, p, BLADE_BAR_M), part: man === "Sal" ? salsPartAt(own, world.men.Sal.headDrawn!.halfM) : "-", tick: world.tick });
    }
    seen = all.length;
  }
  const mm = (v: number) => (v * 1000).toFixed(0);
  const told = `the ${side} hand held the clippers ${holds} of ${total + 30} ticks; nearest his head as drawn they stood ${nearest.toFixed(2)} of the way out of it; the shop heard ${cuts.map((c) => `${c.event} with the clippers at (${c.own.map(mm).join(", ")}) mm in ${man}'s head's own axes, ${c.out.toFixed(2)} of the way out of his head grown by ${BLADE_BAR_M} m${c.part === "-" ? "" : `, his ${c.part}`}`).join("; ") || "no cut"}`;
  console.log(`MEASURED ${told}`);
  return { cuts, events: cuts.map((c) => c.event), told };
};
/** The held clippers switched on over the lap by the index finger closed once: the shop hears the switch and no cut. */
const switchedOn = (n: Night, side: HandSide, id: string): void => {
  const { night, world } = n;
  const from = night.set.shop.dispatchedEvents().length;
  const head = world.hands.head.p;
  const home: Vec3 = [...world.hands[side].wrist.p];
  const lap: Vec3 = [head[0] + (side === "left" ? -0.15 : 0.15), head[1] - 0.3, head[2] - 0.3];
  const total = n.lead(side, [lap, lap, home], [30, 30, 30], [35, 45]);
  night.engine.step(total + 10);
  expect(world.hands[side].holds, "the clippers left the hand while they were switched on").toBe(id);
  const heard = raisedSince(n, from);
  expect(heard.filter((e) => e.startsWith("use.clippers.") && /\.(sal|vince|donnie)$/.test(e)), `switched on over the lap the shop heard ${heard.join(", ") || "nothing"}`).toEqual([]);
  // They run: the sound's log has the switch (clip.on; src/shop/items.ts).
  expect(world.sound.events.filter((e) => e.id === "clip.on").length, "clip.on rows in the sound's log after the index finger closed once on the clippers over the lap").toBe(1);
};
/** A night with the clippers bought, taken by the left hand and switched on over the lap. */
const withRunningClippers = () => {
  const n = nightByHands();
  const id = bought(n, "clippers");
  taken(n, "left", id);
  switchedOn(n, "left", id);
  return { n, id };
};
/** Straight down on the top of his head from `over` metres over it: the clippers pass no other part of him. */
const downOnCrown = (world: World, man: Man, over: number): Vec3[] => {
  const top = world.men[man].headDrawn!.halfM[1];
  return [[0, top + over, 0], [0, top, 0], [0, top + over, 0]];
};
/** In at his side from `out` metres out of it, at `up` metres over the middle of his head: the clippers pass no other part of him. */
const inAtSide = (world: World, man: Man, side: 1 | -1, up: number, out: number): Vec3[] => {
  const deg = (Math.asin(up / world.men[man].headDrawn!.halfM[1]) * 180) / Math.PI;
  return [onArc(world, man, side, deg, out), onArc(world, man, side, deg, 0), onArc(world, man, side, deg, out)];
};
/** In at his face from `out` metres before it: `x` metres to his left of the middle of his face and `up` metres over the middle of his head. */
const inAtFace = (world: World, man: Man, x: number, up: number, out: number): Vec3[] => {
  const h = world.men[man].headDrawn!.halfM;
  const z = h[2] * Math.sqrt(Math.max(0, 1 - (x / h[0]) ** 2 - (up / h[1]) ** 2));
  return [[x, up, z + out], [x, up, z], [x, up, z + out]];
};
/**
 * B11140, FROM HIS HAIR ON TO WHAT IS NO HAIR, NEVER OFF HIS HEAD: the running clippers in the left hand are led over
 * `way` (his head's own axes) and left on his head at its end. Held: his hair is cut first and once (`hair`); what
 * follows is only `off` (his skin, Sal's bald top) and the last heard is one of them; the hand still holds them; the
 * cut's voice is one play row and one stop row, the stop on the tick the blade left his hair (the first event that
 * is not `hair`), within one tick; and no stop row of the motor's voice is written.
 */
const hairThenOff = (n: Night, id: string, man: Man, way: readonly Vec3[], hair: string, off: readonly string[]): void => {
  const from = n.world.sound.events.length;
  const got = ledOver(n, "left", id, man, way, 30, false);
  const rows = n.world.sound.events.slice(from).filter((e) => e.id === "clip.cut" || e.id === "clip.buzz").map((e) => ({ row: `${e.id} ${e.action ?? "play"}`, tick: e.tick }));
  const told = `${got.told}; the events' ticks: ${got.cuts.map((c) => `${c.event} ${c.tick}`).join(", ")}; in the sound's log since the lead began: ${rows.map((r) => `${r.row} on tick ${r.tick}`).join(", ") || "nothing"}`;
  console.log(`MEASURED (${man}, from his hair on to what is no hair) ${told}`);
  expect(got.events[0], told).toBe(hair);
  expect(got.events.filter((e) => e === hair).length, told).toBe(1);
  expect(got.events.filter((e) => e !== hair && !off.includes(e)), told).toEqual([]);
  expect(off, told).toContain(got.events.at(-1));
  expect(n.world.hands.left.holds, told).toBe(id);
  const cut = rows.filter((r) => r.row.startsWith("clip.cut"));
  expect(cut.map((r) => r.row), told).toEqual(["clip.cut play", "clip.cut stop"]);
  const left = got.cuts.find((c) => c.event !== hair)!;
  expect(Math.abs(cut[1]!.tick - left.tick), `${told}; the cut's voice is to end on the tick the blade leaves his hair`).toBeLessThanOrEqual(1);
  expect(rows.filter((r) => r.row === "clip.buzz stop"), told).toEqual([]);
};
/** His side that is nearer the player's head. */
const nearSide = (world: World, man: Man): 1 | -1 => {
  const me = world.hands.head.p;
  const d = (s: 1 | -1) => {
    const p = onDrawnHead(world, man, [s * 0.3, 0, 0]);
    return Math.hypot(p[0] - me[0], p[1] - me[1], p[2] - me[2]);
  };
  return d(1) <= d(-1) ? 1 : -1;
};


/** Plays `ticks` ticks: the events the shop raised in them, each with its tick, and the table's rows for `thing`. */
const heardIn = (n: Night, ticks: number, thing: string | null, side: HandSide) => {
  const { night, world } = n;
  let seen = night.set.shop.dispatchedEvents().length;
  const when: string[] = [];
  const events: string[] = [];
  const tableRows: string[] = [];
  let held = 0;
  for (let i = 0; i < ticks; i++) {
    night.engine.step(1);
    const all = night.set.shop.dispatchedEvents();
    for (; seen < all.length; seen++) {
      events.push(all[seen]!.event);
      when.push(`${all[seen]!.event} on tick ${world.tick}`);
    }
    if (thing !== null && world.hands[side].holds === thing) held++;
    for (const h of world.things.happened) if (h.id === thing && h.what !== "spill") tableRows.push(`${h.what} on ${h.on}`);
  }
  return { events, when, tableRows: [...new Set(tableRows)], held };
};
/** An event of a hand or a thing on a man: what the men answer. */
const onAMan = (e: string) => e.startsWith("hands.") || e.startsWith("use.");
const mm = (p: readonly number[]) => `(${p.map((v) => v.toFixed(3)).join(", ")})`;
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
/** The wrist's place for which the thing the hand holds stands at `to`, by where the thing stands off the real wrist now. */
const wristFor = (n: Night, side: HandSide, to: Vec3): Vec3 => {
  const more = n.world.hands.more as unknown as Record<HandSide, { real?: { p: Vec3 }; thing?: { p: Vec3 } }>;
  const wrist = more[side].real?.p;
  const held = more[side].thing?.p;
  expect(wrist && held, `the ${side} hand's real wrist and the place of the thing it holds (world.hands.more.${side})`).toBeTruthy();
  return [to[0] - (held![0] - wrist![0]), to[1] - (held![1] - wrist![1]), to[2] - (held![2] - wrist![2])];
};

const HELD_TICKS = 2400;
const dollarsOf = (world: World): number => (world.shop as unknown as { card: { dollars: number } }).card.dollars;
const tally = (events: readonly string[]): string => {
  const m = new Map<string, number>();
  for (const e of events) m.set(e, (m.get(e) ?? 0) + 1);
  return [...m].map(([e, k]) => `${e} x${k}`).join(", ") || "nothing";
};
const realWrist = (world: World, side: HandSide): Vec3 => (world.hands.more as unknown as Record<HandSide, { real?: { p: Vec3 } }>)[side].real?.p ?? world.hands[side].wrist.p;
const TOP = (h: Vec3): Vec3 => [0, h[1] + 0.02, 0];
const CHEEK = (h: Vec3): Vec3 => [h[0] * 0.8, -0.03, h[2] * 0.5];
/** Plays `ticks` ticks; how many times the real wrist of `side` came within 0.03 m of the man's head as drawn. */
const played = (n: Night, ticks: number, side: HandSide, man: Man): number => {
  let comes = 0;
  let was = outOf(n.world, man, realWrist(n.world, side), 0.03) <= 1;
  for (let i = 0; i < ticks; i++) {
    n.night.engine.step(1);
    const now = outOf(n.world, man, realWrist(n.world, side), 0.03) <= 1;
    if (now && !was) comes++;
    was = now;
  }
  return comes;
};

describe("an empty hand that comes to a man once and is kept still (src/shop/hears.ts, touchesHeard)", () => {
  for (const [name, own] of [["the top of his head", TOP], ["his cheek on his left", CHEEK]] as const) {
    it.each(["Sal", "Vince", "Donnie"] as const)(`the empty left hand comes slowly to ${name} of %s and is kept still there ${HELD_TICKS} ticks: one event of a hand on him, no last step of his temper, no dollar gone`, (man) => {
      const n = nightByHands();
      const { night, world } = n;
      night.engine.step(120);
      const from = night.set.shop.dispatchedEvents().length;
      const before = dollarsOf(world);
      const at = onDrawnHead(world, man, own(world.men[man].headDrawn!.halfM));
      n.lead("left", [at, at], [50, HELD_TICKS]);
      const comes = played(n, 50 + HELD_TICKS, "left", man);
      const events = raisedSince(n, from);
      const told = `${man}, ${name}: the wrist kept at ${mm(at)}; his head as drawn came to the real wrist ${comes} times; the shop heard: ${tally(events)}; dollars ${before} -> ${dollarsOf(world)}`;
      console.log(`MEASURED ${told}`);
      expect(events.filter((e) => e.startsWith("hands.")).length, told).toBe(1);
      expect(events.filter((e) => e.startsWith("temper.") && e.endsWith(".3")), told).toEqual([]);
      expect(dollarsOf(world), told).toBe(before);
    });
  }

  it("a hand taken away and brought back to the very same place is a new touch: the left hand on the top of Sal's head 300 ticks, home 120 ticks, back to the same place 300 ticks: hands.head.sal twice", () => {
    const n = nightByHands();
    const { night, world } = n;
    night.engine.step(120);
    const from = night.set.shop.dispatchedEvents().length;
    const home: Vec3 = [...world.hands.left.wrist.p];
    const at = onDrawnHead(world, "Sal", TOP(world.men.Sal.headDrawn!.halfM));
    night.engine.step(n.lead("left", [at, at, home, home, at, at, home], [50, 300, 50, 120, 50, 300, 50]) + 60);
    const events = raisedSince(n, from);
    const told = `to ${mm(at)}, home, and back to it: the shop heard: ${tally(events)}`;
    console.log(`MEASURED ${told}`);
    expect(events.filter((e) => e.startsWith("hands.")), told).toEqual(["hands.head.sal", "hands.head.sal"]);
  });

  it("the other hand and another man are heard on their own: the left hand kept on the top of Sal's head; the right hand comes to the same head and goes; then the left hand goes to the top of Donnie's head, and back to Sal's", () => {
    const n = nightByHands();
    const { night, world } = n;
    night.engine.step(120);
    const from = night.set.shop.dispatchedEvents().length;
    const homeR: Vec3 = [...world.hands.right.wrist.p];
    const half = world.men.Sal.headDrawn!.halfM;
    const sal = onDrawnHead(world, "Sal", TOP(half));
    const salR = onDrawnHead(world, "Sal", [-half[0] * 0.5, half[1] * 0.85 + 0.02, 0]);
    n.lead("left", [sal, sal], [50, 700]);
    night.engine.step(400);
    const first = raisedSince(n, from);
    night.engine.step(n.also("right", [salR, salR, homeR], [50, 60, 50]) + 190);
    const second = raisedSince(n, from).slice(first.length);
    const donnie = onDrawnHead(world, "Donnie", TOP(world.men.Donnie.headDrawn!.halfM));
    night.engine.step(n.lead("left", [donnie, donnie], [60, 240]) + 30);
    const third = raisedSince(n, from).slice(first.length + second.length);
    const again = onDrawnHead(world, "Sal", TOP(world.men.Sal.headDrawn!.halfM));
    night.engine.step(n.lead("left", [again, again], [60, 240]) + 30);
    const fourth = raisedSince(n, from).slice(first.length + second.length + third.length);
    const hands = (e: readonly string[]) => e.filter((x) => x.startsWith("hands."));
    const told = `left on Sal: ${tally(first)}; right on Sal: ${tally(second)}; left on Donnie: ${tally(third)}; left on Sal again: ${tally(fourth)}`;
    console.log(`MEASURED ${told}`);
    expect(hands(first), told).toEqual(["hands.head.sal"]);
    expect(hands(second), told).toEqual(["hands.head.sal"]);
    expect(hands(third), told).toEqual(["hands.hair.donnie"]);
    expect(hands(fourth), told).toEqual(["hands.head.sal"]);
  });
});

/** The wrist's place for which the clippers' middle stands at `own` of the man's head's own axes as drawn. */
const wristAt = (n: Night, side: HandSide, man: Man, own: Vec3): Vec3 => wristFor(n, side, onDrawnHead(n.world, man, own));
const clip = (e: readonly string[]) => e.filter((x) => x.startsWith("use.clippers."));

describe("the running clippers that come to a man's bare skin once and are kept still (src/shop/hears.ts, the clippers)", () => {
  it.each(["Sal", "Vince", "Donnie"] as const)(`the running clippers come in at the cheek of %s and are kept still there ${HELD_TICKS} ticks: one skin contact, no haircut, warning or fine as he moves`, (man) => {
    const { n, id } = withRunningClippers();
    const { night, world } = n;
    const from = night.set.shop.dispatchedEvents().length;
    const before = dollarsOf(world);
    const way = inAtFace(world, man, world.men[man].headDrawn!.halfM[0] * 0.6, -0.04, 0.2);
    const out = wristAt(n, "left", man, way[0]!);
    const at = wristAt(n, "left", man, way[1]!);
    n.lead("left", [out, at, at], [60, 60, HELD_TICKS]);
    night.engine.step(120);
    // Where the clippers themselves stand (the grip's own place of the thing), and how far they go from it while
    // the wrist is kept: a man's head holds a hand back and moves what it holds.
    const thingAt = (): Vec3 => [...((world.hands.more as unknown as Record<HandSide, { thing?: { p: Vec3 } }>).left.thing?.p ?? world.things.list.find((t) => t.id === id)!.p)] as Vec3;
    const came = thingAt();
    let moved = 0;
    let seen = night.set.shop.dispatchedEvents().length;
    const when: string[] = [];
    for (let i = 0; i < HELD_TICKS && world.hands.left.holds === id; i++) {
      night.engine.step(1);
      const d = far(thingAt(), came);
      moved = Math.max(moved, d);
      const all = night.set.shop.dispatchedEvents();
      for (; seen < all.length; seen++) when.push(`${all[seen]!.event} on tick ${world.tick} with the clippers ${d.toFixed(3)} m from where they came`);
    }
    const events = raisedSince(n, from);
    const told = `${man}: the shop heard: ${tally(events)}; while kept: ${when.join(", ") || "nothing"}; the clippers went at most ${moved.toFixed(3)} m from where they came; the left hand holds ${world.hands.left.holds ?? "nothing"}; dollars ${before} -> ${dollarsOf(world)}`;
    console.log(`MEASURED ${told}`);
    expect(clip(events), told).toEqual([`use.clippers.skin.${man.toLowerCase()}`]);
    expect(events.filter((e) => e.startsWith("temper.")), told).toEqual([]);
    expect(dollarsOf(world), told).toBe(before);
    expect(world.hands.left.holds, told).toBe(id);
  });

  it("taken away and brought back to the very same place they are heard again: at Sal's cheek 300 ticks, 0.2 m off it 120 ticks, back 300 ticks: use.clippers.skin.sal twice", () => {
    const { n } = withRunningClippers();
    const { night, world } = n;
    const from = night.set.shop.dispatchedEvents().length;
    const way = inAtFace(world, "Sal", world.men.Sal.headDrawn!.halfM[0] * 0.6, -0.04, 0.2);
    const out = wristAt(n, "left", "Sal", way[0]!);
    const at = wristAt(n, "left", "Sal", way[1]!);
    night.engine.step(n.lead("left", [out, at, at, out, out, at, at, out], [60, 60, 300, 40, 120, 40, 300, 40]) + 30);
    const events = raisedSince(n, from);
    const told = `the shop heard: ${tally(events)}`;
    console.log(`MEASURED ${told}`);
    expect(clip(events), told).toEqual(["use.clippers.skin.sal", "use.clippers.skin.sal"]);
  });

  it("the switch worked at his cheek is the player's own act: kept still at Donnie's cheek, switched off and on again there by the index finger: heard again at the switch-on", () => {
    const { n } = withRunningClippers();
    const { night, world } = n;
    const from = night.set.shop.dispatchedEvents().length;
    const way = inAtFace(world, "Donnie", world.men.Donnie.headDrawn!.halfM[0] * 0.6, -0.04, 0.2);
    const out = wristAt(n, "left", "Donnie", way[0]!);
    const at = wristAt(n, "left", "Donnie", way[1]!);
    n.lead("left", [out, at, at], [60, 60, 400]);
    night.engine.step(520);
    const first = raisedSince(n, from);
    n.lead("left", [at, at], [1, 200], [20, 30]);
    night.engine.step(201);
    const off = raisedSince(n, from).slice(first.length);
    n.lead("left", [at, at], [1, 200], [20, 30]);
    night.engine.step(201);
    const on = raisedSince(n, from).slice(first.length + off.length);
    const rows = (idOf: string) => world.sound.events.filter((e) => e.id === idOf).length;
    const told = `kept still: ${tally(first)}; the index finger closed once (clip.off rows ${rows("clip.off")}): ${tally(off)}; closed once more (clip.on rows ${rows("clip.on")}): ${tally(on)}`;
    console.log(`MEASURED ${told}`);
    expect(new Set(clip(first)).size, told).toBe(clip(first).length);
    expect(rows("clip.off"), told).toBe(1);
    expect(rows("clip.on"), told).toBe(2);
    expect(clip(off), told).toEqual([]);
    expect(clip(on).length, told).toBe(1);
  });
});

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

/** The wrist's place for which the thing the hand holds stands with its middle at `own` of the man's head's own axes as drawn. */
const wristAt = (n: Night, side: HandSide, man: Man, own: Vec3): Vec3 => wristFor(n, side, onDrawnHead(n.world, man, own));
const clip = (e: readonly string[]) => e.filter((x) => x.startsWith("use.clippers."));
/** The speed the hands give of a hand's real wrist (world.hands.more[side].v), metres a second. */
const speedOf = (world: World, side: HandSide): number => {
  const v = (world.hands.more as unknown as Record<HandSide, { v?: Vec3 }>)[side].v;
  return v ? Math.hypot(v[0], v[1], v[2]) : NaN;
};
const HZ = config.clock.tickHz;
/** The ticks a straight leg from a to b takes at `mps` metres a second. */
const ticksAt = (a: Vec3, b: Vec3, mps: number): number => Math.max(1, Math.ceil((far(a, b) / mps) * HZ));

// CONTROLS FOR "ONE TOUCH, ONE ANSWER" (the lead's B11177, Dec 17, 2026, 8:34 PM MT): what the PLAYER does on purpose
// must still be heard when what the MAN does is not. Each row's numbers are its own (0.06 and 0.5 m a second, 0.2 m),
// none read from src/shop/hears.ts. Nothing here is a real headset: UNKNOWN.
describe("a slow stroke on purpose is the player's own act (controls for the kept touch; src/shop/hears.ts)", () => {
  // The same road twice: the running clippers come in at his cheek (bare skin), rest there one second, and are led
  // by the player's own wrist straight to the top of his head, where his hair is. Fast (0.5 m a second) and slow
  // (0.06 m a second, under REST_HAND_MPS 0.1). His hair is cut either way: the hand went there, he did not.
  for (const mps of [0.5, 0.06]) {
    it.each(["Vince", "Donnie"] as const)(`the running clippers at the cheek of %s, then led by the wrist at ${mps} m a second to the top of his head: his skin once, then his hair is cut and the cut sounds`, (man) => {
      const { n, id } = withRunningClippers();
      const { night, world } = n;
      const from = night.set.shop.dispatchedEvents().length;
      const soundsFrom = world.sound.events.length;
      const half = world.men[man].headDrawn!.halfM;
      const way = inAtFace(world, man, half[0] * 0.6, -0.04, 0.2);
      const out = wristAt(n, "left", man, way[0]!);
      const cheek = wristAt(n, "left", man, way[1]!);
      const crown = wristAt(n, "left", man, [0, half[1], 0]);
      const sweep = ticksAt(cheek, crown, mps);
      n.lead("left", [out, cheek, cheek, crown, crown], [60, 60, 60, sweep, 120]);
      night.engine.step(180);
      const first = raisedSince(n, from);
      let fastest = 0;
      for (let i = 0; i < sweep; i++) {
        night.engine.step(1);
        if (i > 5) fastest = Math.max(fastest, speedOf(world, "left"));
      }
      night.engine.step(120);
      const events = raisedSince(n, from);
      const cuts = world.sound.events.slice(soundsFrom).filter((e) => e.id === "clip.cut" && (e.action ?? "play") === "play").length;
      const told = `${man} at ${mps} m a second: at his cheek the shop heard ${tally(first)}; in all ${tally(events)}; the wrist went ${far(cheek, crown).toFixed(3)} m in ${sweep} ticks, the hands gave its speed as at most ${fastest.toFixed(3)} m a second; clip.cut play rows ${cuts}; the left hand holds ${world.hands.left.holds ?? "nothing"} (the clippers ${id})`;
      console.log(`MEASURED ${told}`);
      if (mps < 0.1) expect(fastest, told).toBeLessThan(0.1);
      else expect(fastest, told).toBeGreaterThan(0.1);
      // His skin first (at his cheek, or as the stroke begins: Vince sits back from them), and then his hair.
      expect(clip(events)[0], told).toBe(`use.clippers.skin.${man.toLowerCase()}`);
      expect(clip(events).filter((e) => e === `use.clippers.skin.${man.toLowerCase()}`).length, told).toBe(1);
      expect(clip(events).filter((e) => !e.includes(".skin.")).length, told).toBeGreaterThanOrEqual(1);
      expect(cuts, told).toBeGreaterThanOrEqual(1);
    });
  }

  // tests/shop.touch-again.test.ts: "a hand that rests on Donnie's crown, comes off him and rests on him again two
  // seconds later is a SECOND act". The same row, the hand led off him and on again SLOWLY (0.06 m a second), and
  // fast (0.5 m a second): to 0.15 m past the top of his head as that file's CLEAR_PAST_TOP_M has it.
  for (const mps of [0.5, 0.06]) {
    it(`an empty hand rests on Donnie's crown, is led off him at ${mps} m a second to 0.15 m past the top of his head, waits two seconds, and is led on him again: hands.hair.donnie twice`, () => {
      const n = nightByHands();
      const { night, world } = n;
      night.engine.step(120);
      const from = night.set.shop.dispatchedEvents().length;
      const top = world.men.Donnie.headDrawn!.halfM[1];
      const crown = onDrawnHead(world, "Donnie", [0, top + 0.02, 0]);
      const clear = onDrawnHead(world, "Donnie", [0, top + 0.15, 0]);
      const leg = ticksAt(crown, clear, mps);
      n.lead("left", [crown, crown, clear, clear, crown, crown], [50, 60, leg, 2 * HZ, leg, 120]);
      let off = 0;
      let fastest = 0;
      for (let i = 0; i < 50 + 60 + leg + 2 * HZ + leg + 120 + 60; i++) {
        night.engine.step(1);
        if (i >= 110 && i < 110 + leg + 2 * HZ + leg) {
          if (outOf(world, "Donnie", realWrist(world, "left"), 0.085) > 1) off++;
          if (i > 115 && i < 110 + leg) fastest = Math.max(fastest, speedOf(world, "left"));
        }
      }
      const events = raisedSince(n, from);
      const told = `at ${mps} m a second (the hands gave at most ${fastest.toFixed(3)}): the real wrist stood off his head as drawn grown by 0.085 m on ${off} ticks; the shop heard: ${tally(events)}`;
      console.log(`MEASURED ${told}`);
      expect(off, told).toBeGreaterThanOrEqual(2 * HZ);
      expect(events.filter((e) => e.startsWith("hands.")), told).toEqual(["hands.hair.donnie", "hands.hair.donnie"]);
    });
  }
});

describe("the clippers given to the other hand are a new grip (controls for the kept touch; src/shop/hears.ts)", () => {
  it("the running clippers kept still at Sal's cheek by the left hand 300 ticks, taken home and let go; the right hand takes them, switches them on and brings them to the same place of his cheek: use.clippers.skin.sal once by each hand", () => {
    const { n, id } = withRunningClippers();
    const { night, world } = n;
    const from = night.set.shop.dispatchedEvents().length;
    const homeL: Vec3 = [...world.hands.left.wrist.p];
    const homeR: Vec3 = [...world.hands.right.wrist.p];
    const half = world.men.Sal.headDrawn!.halfM;
    const way = inAtFace(world, "Sal", half[0] * 0.6, -0.04, 0.2);
    night.engine.step(n.lead("left", [wristAt(n, "left", "Sal", way[0]!), wristAt(n, "left", "Sal", way[1]!), wristAt(n, "left", "Sal", way[1]!), homeL], [60, 60, 300, 60]) + 30);
    const first = raisedSince(n, from);
    n.hands.add([{ do: "drop", hand: "left" }, { do: "rest", hand: "left" }]);
    night.engine.step(180);
    expect(world.hands.left.holds, "the left hand still holds a thing 180 ticks after the drop was asked").toBeNull();
    taken(n, "right", id);
    const head = world.hands.head.p;
    const lap: Vec3 = [head[0] + 0.15, head[1] - 0.3, head[2] - 0.3];
    night.engine.step(n.lead("right", [lap, lap, homeR], [30, 30, 30], [35, 45]) + 10);
    const between = raisedSince(n, from).slice(first.length);
    const on = world.sound.events.filter((e) => e.id === "clip.on").length;
    night.engine.step(n.lead("right", [wristAt(n, "right", "Sal", way[0]!), wristAt(n, "right", "Sal", way[1]!), wristAt(n, "right", "Sal", way[1]!), homeR], [60, 60, 300, 60]) + 30);
    const second = raisedSince(n, from).slice(first.length + between.length);
    const told = `by the left hand: ${tally(first)}; let go, taken by the right and switched on (clip.on rows ${on}): ${tally(between)}; by the right hand: ${tally(second)}; the right hand holds ${world.hands.right.holds ?? "nothing"}`;
    console.log(`MEASURED ${told}`);
    expect(on, told).toBe(2);
    expect(clip(first), told).toEqual(["use.clippers.skin.sal"]);
    expect(clip(between), told).toEqual([]);
    expect(clip(second), told).toEqual(["use.clippers.skin.sal"]);
  });
});

describe("hair the tonic grows under running clippers that are kept still (controls for the kept touch; src/shop/hears.ts)", () => {
  // Sal's hair is grown by the tonic, cut by the clippers that come down on the top of his head, and the clippers
  // are KEPT there, running. The other hand grows his hair again with the tonic. The hair the tonic grew the second
  // time is cut ONCE: by the clippers that stand in it or by the player's next stroke (0.2 m off and back), never
  // twice and never not at all.
  it("the tonic grows Sal's hair; the running clippers come down on the top of his head and are kept there; the tonic grows it again under them; then the clippers go 0.2 m up and come back: the second hair is cut once", () => {
    const n = nightByHands();
    const { night, world } = n;
    const tonic = bought(n, "tonic");
    const id = bought(n, "clippers");
    taken(n, "right", tonic);
    const from = night.set.shop.dispatchedEvents().length;
    const head = world.hands.head.p;
    const homeR: Vec3 = [...world.hands.right.wrist.p];
    const lapR: Vec3 = [head[0] + 0.15, head[1] - 0.3, head[2] - 0.3];
    night.engine.step(n.lead("right", [lapR, lapR], [30, 30], [35, 45]) + 10);
    const top = world.men.Sal.headDrawn!.halfM[1];
    const hair = () => (world.shop as unknown as { hair: { salBald: boolean } }).hair.salBald;
    night.engine.step(n.lead("right", [onDrawnHead(world, "Sal", [0, top, 0]), onDrawnHead(world, "Sal", [0, top, 0]), homeR], [40, 60, 40]) + 30);
    const grew = raisedSince(n, from);
    expect(grew.filter((e) => e.startsWith("use.tonic.")), `the tonic on the top of Sal's head by the right hand: the shop heard ${tally(grew)}`).toEqual(["use.tonic.grow.sal"]);
    expect(hair(), "world.shop.hair.salBald after the tonic").toBe(false);
    taken(n, "left", id);
    switchedOn(n, "left", id);
    const way = downOnCrown(world, "Sal", 0.2);
    const over = wristAt(n, "left", "Sal", way[0]!);
    const at = wristAt(n, "left", "Sal", way[1]!);
    const mark1 = raisedSince(n, from).length;
    n.lead("left", [over, at, at], [60, 60, 1500]);
    night.engine.step(420);
    const first = raisedSince(n, from).slice(mark1);
    const baldAfterFirst = hair();
    // The tonic again, by the right hand, to the top of his head where the clippers stand.
    night.engine.step(n.also("right", [onDrawnHead(world, "Sal", [0, top, 0]), onDrawnHead(world, "Sal", [0, top, 0]), homeR], [40, 60, 40]) + 30);
    const second = raisedSince(n, from).slice(mark1 + first.length);
    const grownAgain = second.includes("use.tonic.grow.sal");
    night.engine.step(600);
    const kept = raisedSince(n, from).slice(mark1 + first.length + second.length);
    const baldWhileKept = hair();
    const up = wristAt(n, "left", "Sal", way[0]!);
    const down = wristAt(n, "left", "Sal", way[1]!);
    night.engine.step(n.lead("left", [up, up, down, down, up], [40, 60, 40, 200, 40]) + 30);
    const stroke = raisedSince(n, from).slice(mark1 + first.length + second.length + kept.length);
    const told = `the clippers come down: ${tally(first)} (salBald ${baldAfterFirst}); the tonic again under them: ${tally(second)}; kept 600 ticks more: ${tally(kept)} (salBald ${baldWhileKept}); 0.2 m up and back: ${tally(stroke)} (salBald ${hair()})`;
    console.log(`MEASURED ${told}`);
    expect(clip(first), told).toEqual(["use.clippers.newhair.sal"]);
    // The row's own ground: the tonic grew his hair a second time.
    expect(grownAgain, told).toBe(true);
    const after = [...second, ...kept, ...stroke];
    expect(after.filter((e) => e === "use.clippers.newhair.sal").length, told).toBe(1);
  });
});

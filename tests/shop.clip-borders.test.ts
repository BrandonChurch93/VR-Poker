// WHERE THE BLADE IS, AGAINST WHAT THE SHOP HEARS AND PLAYS (the lead's B11190, Dec 17, 2026: "pin actual blade, hair
// and skin borders independently, preserve valid stops, no forced constants by tick").
//
// The failure these rows keep: a rule in src/shop/hears.ts that held a new part of a man to be HIS doing whenever his
// head had gone farther than the hand since the last cut (the B11177 candidate 2dc156904). Sal turns his head when
// his skin is heard, and a turn carries the wrist's place in his axes farther than a stroke leads it: his grey was
// heard 23 ticks after the blade came over it (MEASURED: 1382 against 1359, the hand led at 0.125 m a second).
//
// Every row is a night played by the hands' own scripted source (tests/shop.clipzone.test.ts, whose helpers these
// are): the clippers bought by a Buy's press, served, taken, switched on over the lap, the wrist led. No field of
// the world is written. What a row holds the shop to is read each tick from the hands and his head as drawn, by
// the row's own sum: the blade's place (world.hands.more.left.thing.p) in his head's own axes, whether that is on
// his head (BLADE_BAR_M) and whether his grey is in its direction (src/shop/hairmap.json through hairAt). No tick
// is written in a row: every tick held to is one the row found.

import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "../src/core/world";
import { rot } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { hairAt, salsPartAt } from "../src/shop/clipzone";
import { REST_HAND_MPS } from "../src/shop/hears";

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
  let path: { side: HandSide; at: Vec3[]; k: number; pinchFrom: number; pinchTo: number; lostFrom: number; lostTo: number } | null = null;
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
        // B11190: the source lost the hand on these ticks of the path (HandInput.tracked, src/core/world.ts).
        if (path.k >= path.lostFrom && path.k < path.lostTo) hand.tracked = false;
        path.k++;
      }
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  return {
    night,
    world,
    hands,
    press: (p: string) => presses.push(p),
    /**
     * One wrist led from where it is through the places given, `ticks[i]` ticks to the i-th at one speed, the turn
     * of the wrist left as the source has it. `pinch`: the index finger closed on the ticks [from, to) of the path.
     */
    lead: (side: HandSide, through: readonly Vec3[], ticks: readonly number[], pinch: readonly [number, number] = [0, 0], lost: readonly [number, number] = [0, 0]) => {
      const at: Vec3[] = [];
      // From the REAL wrist (world.hands.more.<side>.real.p), where the source last put it: a hand whose tool his
      // head has pushed stands elsewhere to the eye, and a lead begun there would jump on its first tick (B11201).
      let a: Vec3 = (world.hands.more as unknown as Record<HandSide, { real?: { p: Vec3 } }> | undefined)?.[side]?.real?.p ?? world.hands[side].wrist.p;
      through.forEach((b, i) => {
        for (let k = 1; k <= ticks[i]!; k++) at.push([a[0] + ((b[0] - a[0]) * k) / ticks[i]!, a[1] + ((b[1] - a[1]) * k) / ticks[i]!, a[2] + ((b[2] - a[2]) * k) / ticks[i]!]);
        a = b;
      });
      path = { side, at, k: 0, pinchFrom: pinch[0], pinchTo: pinch[1], lostFrom: lost[0], lostTo: lost[1] };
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

/** His side that is nearer the player's head. */
const nearSide = (world: World, man: Man): 1 | -1 => {
  const me = world.hands.head.p;
  const d = (s: 1 | -1) => {
    const p = onDrawnHead(world, man, [s * 0.3, 0, 0]);
    return Math.hypot(p[0] - me[0], p[1] - me[1], p[2] - me[2]);
  };
  return d(1) <= d(-1) ? 1 : -1;
};

const HZ = config.clock.tickHz;
/** `seat`, `wrist`: how far the blade and the real wrist have gone since the lead began, summed tick by tick in the room's axes (the player's seat stands still in them: against the seat, not against his head). */
type Row = { tick: number; on: boolean; grey: boolean; part: "bald" | "sides"; mps: number; q: readonly number[]; tracked: boolean; seat: number; wrist: number; dollars: number };
/** The angle between two turns of his head, degrees. */
const turned = (a: readonly number[], b: readonly number[]): number => (2 * Math.acos(Math.min(1, Math.abs(a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!))) * 180) / Math.PI;
const dollarsOf = (world: World): number => (world.shop as unknown as { card: { dollars: number } }).card.dollars;
/** A night with the clippers bought, taken by that hand and switched on over the lap. */
const running = (side: HandSide) => {
  const n = nightByHands();
  const id = bought(n, "clippers");
  taken(n, side, id);
  switchedOn(n, side, id);
  return { n, id };
};
/**
 * The running clippers in that hand led over `through` (Sal's head's own axes as he sat when the lead began),
 * `ticks[i]` ticks to the i-th place, then home (`ticks.at(-1)`), then 30 ticks more; `lost`: the ticks of the lead
 * [from, to) on which the source has lost the hand; `opt.man`: whose head (Sal's); `opt.stay`: the lead ends at the last place, not home; `opt.off`: the blade's place from the real wrist as an earlier lead of the night found it in the air (his head pushes the tool on him); `opt.room`: `through` are the real wrist's own places in the room. Each tick: the blade's place by the row's own sum, the real
 * wrist's speed, his head's turn. The events the shop gave (their own ticks), the rows of clip.cut, the dollars.
 */
const traced = (n: Night, side: HandSide, id: string, through: readonly Vec3[], ticks: readonly number[], lost: readonly [number, number] = [0, 0], settle = 0, opt: { man?: Man; stay?: boolean; off?: Vec3; room?: boolean } = {}) => {
  const man = opt.man ?? "Sal";
  const keeps = lost[1] === lost[0];
  const { night, world } = n;
  const more = world.hands.more as unknown as Record<HandSide, { real?: { p: Vec3 }; thing?: { p: Vec3 } }>;
  const wrist = more[side].real?.p;
  const held = more[side].thing?.p;
  expect(wrist && held, `the ${side} hand's real wrist and the place of the thing it holds (world.hands.more.${side})`).toBeTruthy();
  const off: Vec3 = opt.off ?? [held![0] - wrist![0], held![1] - wrist![1], held![2] - wrist![2]];
  const home: Vec3 = [...world.hands[side].wrist.p];
  const places = opt.room ? through.map((x): Vec3 => [...x]) : through.map((own): Vec3 => {
    const p = onDrawnHead(world, man, own);
    return [p[0] - off[0], p[1] - off[1], p[2] - off[2]];
  });
  const dollars = dollarsOf(world);
  const total = opt.stay ? n.lead(side, places, ticks, [0, 0], lost) : n.lead(side, [...places, home, home], [...ticks, 30], [0, 0], lost);
  const from = night.set.shop.dispatchedEvents().length;
  const soundFrom = world.sound.events.length;
  const rows: Row[] = [];
  let letGo: number | null = null;
  let was: Vec3 = [...more[side].real!.p];
  let bladeWas: Vec3 | null = held ? [held[0], held[1], held[2]] : null;
  let seat = 0;
  let wristWay = 0;
  for (let k = 0; k < total + settle; k++) {
    night.engine.step(1);
    const p = more[side].thing?.p ?? world.things.list.find((x) => x.id === id)!.p;
    const head = world.men[man].headDrawn!;
    const own = inDrawnHead(world, man, p);
    const now = more[side].real!.p;
    if (bladeWas !== null) seat += Math.hypot(p[0] - bladeWas[0], p[1] - bladeWas[1], p[2] - bladeWas[2]);
    bladeWas = [p[0], p[1], p[2]];
    wristWay += Math.hypot(now[0] - was[0], now[1] - was[1], now[2] - was[2]);
    rows.push({ tick: world.tick - 1, on: outOf(world, man, p, BLADE_BAR_M) <= 1, grey: hairAt(man, man === "Sal" ? "grey" : "hair", own, head.halfM), part: salsPartAt(own, head.halfM), mps: Math.hypot(now[0] - was[0], now[1] - was[1], now[2] - was[2]) * HZ, q: [...head.q], tracked: !(k >= lost[0] && k < lost[1]), seat, wrist: wristWay, dollars: dollarsOf(world) });
    was = [...now];
    if (letGo === null && world.hands[side].holds !== id) letGo = world.tick - 1;
  }
  if (keeps) expect(world.hands[side].holds, `the clippers left the ${side} hand`).toBe(id);
  const all = night.set.shop.dispatchedEvents().slice(from).map((e) => ({ event: e.event, tick: e.dispatchedTick }));
  const events = all.filter((e) => e.event.startsWith("use.clippers."));
  const others = all.filter((e) => !e.event.startsWith("use.clippers."));
  const sound = world.sound.events.slice(soundFrom).filter((e) => e.id === "clip.cut").map((e) => ({ action: e.action, tick: e.tick }));
  return { rows, events, others, sound, letGo, off, dollars: [dollars, dollarsOf(world)] as const };
};
const median = (v: number[]): number => (v.length === 0 ? NaN : [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)]!);
/**
 * Every event is at its own part, by the row's own sum of the blade's place on the event's own tick; no event of
 * another man or part. His grey once cut is no hair (src/shop/items.ts: the blade on it is use.clippers.skin.sal).
 */
const atItsOwnPart = (got: ReturnType<typeof traced>, told: string): void => {
  for (const e of got.events) {
    const r = got.rows.find((x) => x.tick === e.tick)!;
    expect(r.on, `${e.event} t${e.tick}: the blade is on his head; ${told}`).toBe(true);
    if (e.event === "use.clippers.sides.sal") expect(r.grey, `${e.event} t${e.tick}: over his grey; ${told}`).toBe(true);
    else if (!got.events.some((x) => x.event === "use.clippers.sides.sal" && x.tick < e.tick)) expect(r.grey, `${e.event} t${e.tick}: over no grey, none of it cut yet; ${told}`).toBe(false);
    if (e.event === "use.clippers.bald.sal") expect(r.part, `${e.event} t${e.tick}; ${told}`).toBe("bald");
  }
  expect(got.events.filter((e) => !["use.clippers.bald.sal", "use.clippers.skin.sal", "use.clippers.sides.sal"].includes(e.event)), told).toEqual([]);
};

describe("B11190, B11201: Sal, before the tonic, one held stroke of the running clippers over the borders of his bald top, his scalp and his grey while he turns his head: what is heard and played is where the blade is, and a slow stroke is heard as a fast one is", () => {
  const ways = {
    "down from his bald top to his side": (world: World, side: 1 | -1): Vec3[] => [[0, world.men.Sal.headDrawn!.halfM[1] + 0.3, 0], ...[90, 75, 60, 45, 30, 15].map((deg) => onArc(world, "Sal", side, deg, 0.02)), onArc(world, "Sal", side, 15, 0.3)],
    "up from his side to his bald top": (world: World, side: 1 | -1): Vec3[] => {
      const up = (Math.asin(0.08 / world.men.Sal.headDrawn!.halfM[1]) * 180) / Math.PI;
      return [onArc(world, "Sal", side, up, 0.3), onArc(world, "Sal", side, up, 0), ...[35, 50, 65, 80, 90].map((deg) => onArc(world, "Sal", side, deg, 0.02)), [0, world.men.Sal.headDrawn!.halfM[1] + 0.3, 0]];
    },
  } as const;
  type Way = keyof typeof ways;
  /** The ticks after the lead that the row waits for Sal's answer to what was heard (his fine is taken later than the contact). */
  const SETTLE = 600;
  /** One night, one stroke; kept, so that a slow row is held against the fast row of the same way and hand (the engine is deterministic). */
  const kept = new Map<string, ReturnType<typeof stroke>>();
  const stroke = (way: Way, hand: HandSide, ticks: number) => {
    const { n, id } = running(hand);
    const through = ways[way](n.world, nearSide(n.world, "Sal"));
    const got = traced(n, hand, id, through, [...through.map(() => ticks), ticks], [0, 0], SETTLE);
    return { got, cut: n.world.shop.hair.salSidesCut };
  };
  const strokeOf = (way: Way, hand: HandSide, ticks: number) => {
    const key = `${way}|${hand}|${ticks}`;
    if (!kept.has(key)) kept.set(key, stroke(way, hand, ticks));
    return kept.get(key)!;
  };
  /** The part under the blade on a tick, by the row's own sum: his grey, his bald top, else his scalp. */
  const partOf = (r: Row): string => (r.grey ? "sides" : r.part === "bald" ? "bald" : "skin");
  const FAST = 30;
  const SLOW = 90;
  for (const way of Object.keys(ways) as Way[]) for (const hand of ["left", "right"] as const) for (const ticks of [FAST, SLOW]) {
    const when = ticks === FAST ? "on the first tick the blade is on his head over his grey" : "once, on a tick the blade is on his head over his grey";
    it(`the ${hand} hand, ${way}, ${ticks} ticks a place: his grey is heard, and clip.cut plays, ${when}; clip.cut stops on the first tick after it that the blade is not; his bald top, his scalp and his grey are each heard once, at its own part, after the blade has gone on against the seat${ticks === SLOW ? "; Sal's answer and the dollars are those of the same stroke at 30 ticks a place" : ""}`, () => {
      const { got, cut } = strokeOf(way, hand, ticks);
      const grey = got.rows.find((r) => r.on && r.grey);
      const sides = got.events.filter((e) => e.event === "use.clippers.sides.sal");
      const on = got.rows.filter((r) => r.on);
      const mps = median(on.map((r) => r.mps));
      const deg = on.length > 0 ? Math.max(...on.map((r) => turned(on[0]!.q, r.q))) : NaN;
      const off = sides[0] ? got.rows.find((r) => r.tick > sides[0]!.tick && !(r.on && r.grey)) : undefined;
      // Against the seat: how far the blade had gone in the room when each event was heard, since the one before
      // it (the first: since the lead began). His head's turn is no part of it.
      const at = (tick: number) => got.rows.find((r) => r.tick === tick)!;
      const ways2 = got.events.map((e, i) => at(e.tick).seat - (i === 0 ? 0 : at(got.events[i - 1]!.tick).seat));
      const inPass = on.length > 0 ? at(on.at(-1)!.tick).seat - on[0]!.seat : NaN;
      const offBetween = on.length > 0 ? got.rows.filter((r) => r.tick > on[0]!.tick && r.tick < on.at(-1)!.tick && !r.on).length : NaN;
      const paidOf = (g: typeof got) => g.rows.flatMap((r, i) => (i > 0 && r.dollars !== g.rows[i - 1]!.dollars ? [{ from: g.rows[i - 1]!.dollars, to: r.dollars, tick: r.tick }] : []));
      const paid = paidOf(got).map((x) => `${x.from} -> ${x.to} t${x.tick}`);
      const told = `the shop gave ${got.events.map((e, i) => `${e.event} t${e.tick} (the blade ${(ways2[i]! * 1000).toFixed(0)} mm on against the seat; under it by the row's sum: ${partOf(at(e.tick))})`).join(", ") || "nothing"}; other events: ${got.others.map((e) => `${e.event} t${e.tick}`).join(", ") || "none"}; clip.cut ${got.sound.map((s) => `${s.action} t${s.tick}`).join(", ") || "no row"}; by the row's own sum the blade first stood on his head over his grey on t${grey?.tick}, and after his grey was heard first not on t${off?.tick}; on his head t${on[0]?.tick} to t${on.at(-1)?.tick} (off it between on ${offBetween} ticks) the blade went ${(inPass * 1000).toFixed(0)} mm against the seat, the real wrist at ${mps.toFixed(3)} m a second (the median; the hands' rest: ${REST_HAND_MPS}), and his head turned as far as ${deg.toFixed(1)} degrees; dollars ${got.dollars[0]} -> ${got.dollars[1]} (${paid.join(", ") || "none taken"})`;
      console.log(`MEASURED (the ${hand} hand, ${way}, ${ticks} ticks a place) ${told}`);
      // The grounds: the blade came on his head over his grey, he turned his head under it, and the hand went as the row says.
      expect(grey, told).toBeDefined();
      expect(deg, `${told}; he is to turn his head while the blade runs over it, or the row tries nothing`).toBeGreaterThan(0);
      if (ticks === FAST) expect(mps, told).toBeGreaterThan(REST_HAND_MPS);
      else expect(mps, told).toBeLessThan(REST_HAND_MPS);
      atItsOwnPart(got, told);
      // ONE PASS, EACH PART ONCE: his bald top, his scalp, his grey. Not his scalp again for the grey the pass has
      // cut, nor for the scalp on the far side of it (B11201).
      expect(got.events.map((e) => e.event).sort(), told).toEqual(["use.clippers.bald.sal", "use.clippers.sides.sal", "use.clippers.skin.sal"]);
      for (const [i, e] of got.events.entries()) {
        expect(partOf(at(e.tick)), `${e.event} t${e.tick}: the part under the blade by the row's own sum; ${told}`).toBe(e.event.split(".")[2]);
        // THE HAND BROUGHT IT: the blade had gone on against the seat since the event before it.
        expect(ways2[i]!, `${e.event} t${e.tick}: the blade's way against the seat since the event before it; ${told}`).toBeGreaterThan(0);
      }
      // A hand led faster than the hands' rest is the player's stroke whoever turned: heard on the first tick the
      // blade is on his head over his grey. A slower hand under a head that turns may be heard later in the stroke
      // (who led the blade there), not never.
      if (ticks === FAST) expect(sides[0]!.tick, told).toBe(grey!.tick);
      // The cut's voice: from that tick to the first tick after it that the blade is not on his head over his grey;
      // once (his grey once cut is bare: no second voice in the pass).
      expect(off, told).toBeDefined();
      expect(got.sound, told).toEqual([{ action: "play", tick: sides[0]!.tick }, { action: "stop", tick: off!.tick }]);
      expect(cut, told).toBe(true);
      // NO FINE OF THE SLOWNESS: what leaves the card, how often, and the last step of Sal's temper, SETTLE ticks after the lead, are those
      // of the same stroke led fast (what three contacts cost is the shop's: src/shop/temper.ts; no sum is written here).
      if (ticks === SLOW) {
        const fast = strokeOf(way, hand, FAST).got;
        const toldBoth = `${told}; at ${FAST} ticks a place: other events ${fast.others.map((e) => `${e.event} t${e.tick}`).join(", ") || "none"}; dollars ${fast.dollars[0]} -> ${fast.dollars[1]}`;
        expect(paidOf(got).map((x) => [x.from, x.to]), toldBoth).toEqual(paidOf(fast).map((x) => [x.from, x.to]));
        expect(got.dollars, toldBoth).toEqual(fast.dollars);
        const last = (g: typeof got) => g.others.filter((e) => e.event.startsWith("temper.")).at(-1)?.event;
        expect(last(got), toldBoth).toBe(last(fast));
      }
    });
  }
});

describe("B11190: the source loses the hand that holds the running clippers on Sal (HandInput.tracked) and the player takes them again: one contact for each coming, nothing for the loss, on either hand", () => {
  for (const hand of ["left", "right"] as const) {
    it(`the ${hand} hand at his cheek, kept 60 ticks, lost 30 ticks: his skin is heard once and nothing when the hand is lost; taken again by the same hand, switched on over the lap and brought to the same place: his skin is heard as they come, and after that only where the moving hand brings the blade on his head again, never while the wrist rests; no clip.cut`, () => {
      const { n, id } = running(hand);
      const { night, world } = n;
      const h = world.men.Sal.headDrawn!.halfM;
      const z = h[2] * Math.sqrt(Math.max(0, 1 - (0.08 / h[0]) ** 2 - (0.02 / h[1]) ** 2));
      const way: Vec3[] = [[0.08, -0.02, z + 0.3], [0.08, -0.02, z], [0.08, -0.02, z]];
      const first = traced(n, hand, id, [...way, way[2]!, way[2]!], [60, 60, 60, 30, 60, 60], [180, 210]);
      const lostOn = first.rows.filter((r) => !r.tracked);
      // Taken again by the hands' own take, and switched on by the index finger closed once over the lap.
      const onRows = () => world.sound.events.filter((e) => e.id === "clip.on").length;
      const ons = onRows();
      taken(n, hand, id);
      const head = world.hands.head.p;
      const lap: Vec3 = [head[0] + (hand === "left" ? -0.15 : 0.15), head[1] - 0.3, head[2] - 0.3];
      night.engine.step(n.lead(hand, [lap, lap, [...world.hands[hand].wrist.p]], [30, 30, 30], [35, 45]) + 10);
      const second = traced(n, hand, id, way, [60, 60, 60, 60]);
      const turns = second.rows.filter((r, i) => i > 0 && r.on !== second.rows[i - 1]!.on).map((r) => `${r.on ? "on" : "off"} his head t${r.tick} (the real wrist at ${r.mps.toFixed(2)} m a second, his head turned ${turned(second.rows[0]!.q, r.q).toFixed(1)} degrees since the lead began)`);
      const told = `the blade in the second coming: ${turns.join(", ")}; first: the shop gave ${first.events.map((e) => `${e.event} t${e.tick}`).join(", ") || "nothing"}; the hand was lost t${lostOn[0]?.tick} to t${lostOn.at(-1)?.tick} and the clippers left it on t${first.letGo}; clip.on rows before the second switch ${ons}, after ${onRows()}; second: the shop gave ${second.events.map((e) => `${e.event} t${e.tick}`).join(", ") || "nothing"}; clip.cut ${[...first.sound, ...second.sound].map((s) => `${s.action} t${s.tick}`).join(", ") || "no row"}; dollars ${first.dollars[0]} -> ${second.dollars[1]}`;
      console.log(`MEASURED (the ${hand} hand lost at his cheek) ${told}`);
      // The grounds: his skin was heard before the hand was lost; the hands let the clippers go on the loss
      // (src/hands/system.ts, stepHand: "release any held prop cleanly"); they were switched on again.
      expect(lostOn.length, told).toBe(30);
      expect(first.events[0]?.event, told).toBe("use.clippers.skin.sal");
      expect(first.events[0]!.tick, told).toBeLessThan(lostOn[0]!.tick);
      expect(first.letGo, told).toBe(lostOn[0]!.tick);
      expect(onRows(), told).toBe(ons + 1);
      atItsOwnPart(first, told);
      atItsOwnPart(second, told);
      // One contact for the first coming, nothing and no dollar for the loss.
      expect(first.events.map((e) => e.event), told).toEqual(["use.clippers.skin.sal"]);
      expect(first.dollars[1], told).toBe(first.dollars[0]);
      // The second coming: heard as the blade comes on his head. He turns his head under the still blade and off
      // it and on it again: not heard (the wrist rests). Heard again only on a tick the blade comes on his head
      // with the real wrist faster than the hands' rest (MEASURED, the left hand: led home at 0.36 m a second it
      // passes his head, turned 30 degrees since the contact, for 7 ticks). What a contact costs is the shop's.
      expect(second.events[0]?.event, told).toBe("use.clippers.skin.sal");
      for (const e of second.events.slice(1)) {
        const i = second.rows.findIndex((r) => r.tick === e.tick);
        expect(second.rows[i]!.on && !second.rows[i - 1]!.on, `${e.event} t${e.tick}: the blade came on his head on that tick; ${told}`).toBe(true);
        expect(second.rows[i]!.mps, `${e.event} t${e.tick}: the real wrist was not at rest; ${told}`).toBeGreaterThan(REST_HAND_MPS);
      }
      expect([...first.sound, ...second.sound], told).toEqual([]);
      expect(world.shop.hair.salSidesCut, told).toBe(false);
    });
  }
});

describe("B11201: running clippers brought to a man's head and the real wrist kept STILL in the room while he turns another part of his head under the blade: his turn is not heard and nothing is paid; the hand's own stroke on over the same border, fast or very slow, is heard once, and a second coming is heard once", () => {
  /** The ticks the wrist is kept; the ticks more the kept row waits for an answer that must not come; how far the stroke goes on, metres. */
  const HOLD = 500;
  const SETTLE = 600;
  const ON_M = 0.12;
  /** Where the clippers come: degrees up his side and round from his front, on his nearer side to the player (+1) or his farther. Found by a scan of such places, Dec 17, 2026: each row holds its own grounds below. */
  const places: { man: Man; deg: number; round: number; side: 1 | -1; told: string }[] = [
    { man: "Sal", deg: 25, round: 100, side: 1, told: "Sal's scalp by his ear, his grey behind it" },
    { man: "Sal", deg: 45, round: 70, side: -1, told: "Sal's grey on his far side, his scalp and his bald top over it" },
    { man: "Donnie", deg: 25, round: 90, side: -1, told: "Donnie's skin at his far ear, his hair over it" },
  ];
  /** The part under the blade on a tick, by the row's own sum (src/shop/hairmap.json through hairAt, salsPartAt): the name the shop's event has for it. */
  const partOf = (man: Man, r: Row): string => (!r.on ? "off" : man === "Sal" ? (r.grey ? "sides" : r.part === "bald" ? "bald" : "skin") : r.grey ? "mullet" : "skin");
  const runsOf = (man: Man, rows: readonly Row[]): string[] => rows.flatMap((r, i) => (i === 0 || partOf(man, r) !== partOf(man, rows[i - 1]!) ? [`${partOf(man, r)} t${r.tick}`] : []));
  /** The night to the end of the keeping: come in 60 ticks from 0.3 m off, 60 ticks to his head, kept `hold` ticks. */
  const keptAt = (at: (typeof places)[number], hold: number) => {
    const { n, id } = running("left");
    const side = (nearSide(n.world, at.man) * at.side) as 1 | -1;
    const on = onArc(n.world, at.man, side, at.deg, 0, at.round);
    const first = traced(n, "left", id, [onArc(n.world, at.man, side, at.deg, 0.3, at.round), on, on], [60, 60, hold], [0, 0], 0, { man: at.man, stay: true });
    const kept = first.rows.slice(120);
    return { n, id, first, kept, own: on };
  };
  /** The grounds every row stands on: one contact as they came, the real wrist did not move in the room, and he brought another part under the blade. */
  const grounds = (at: (typeof places)[number], got: ReturnType<typeof keptAt>, hold: number) => {
    const { first, kept } = got;
    const came = first.events[0];
    const parts = [...new Set(kept.map((r) => partOf(at.man, r)))];
    const told = `${at.told}: as they came the shop gave ${first.events.map((e) => `${e.event} t${e.tick}`).join(", ") || "nothing"}; kept t${kept[0]?.tick} to t${kept.at(-1)?.tick}: the real wrist went ${((kept.at(-1)!.wrist - kept[0]!.wrist) * 1000).toFixed(3)} mm against the seat and the blade ${((kept.at(-1)!.seat - kept[0]!.seat) * 1000).toFixed(1)} mm, his head turned ${turned(kept[0]!.q, kept.at(-1)!.q).toFixed(1)} degrees (at most ${Math.max(...kept.map((r) => turned(kept[0]!.q, r.q))).toFixed(1)}); under the blade by the row's own sum: ${runsOf(at.man, kept).join(", ")}; clip.cut ${first.sound.map((x) => `${x.action} t${x.tick}`).join(", ") || "no row"}; other events ${first.others.map((e) => `${e.event} t${e.tick}`).join(", ") || "none"}; dollars ${first.dollars.join(" -> ")}`;
    expect(kept.length, told).toBe(hold);
    expect(came, told).toBeDefined();
    const cameRow = first.rows.find((r) => r.tick === came!.tick)!;
    expect(came!.event, `${told}; the part under the blade as they came, by the row's own sum`).toBe(`use.clippers.${partOf(at.man, cameRow)}.${at.man.toLowerCase()}`);
    expect(kept.at(-1)!.wrist - kept[0]!.wrist, `${told}; the real wrist is to stand`).toBe(0);
    expect(parts.filter((x) => x !== "off" && x !== partOf(at.man, cameRow)).length, `${told}; he is to bring another part of his head under the standing blade, or the row tries nothing`).toBeGreaterThan(0);
    // ONE CONTACT, the coming; his turn under the standing blade is no stroke.
    expect(first.events.map((e) => e.event), told).toEqual([came!.event]);
    return { told, came: partOf(at.man, cameRow), last: partOf(at.man, kept.at(-1)!) };
  };
  for (const at of places) {
    it(`${at.told}: kept ${HOLD + SETTLE} ticks: the coming is heard once; no part he turns under the blade is heard, no temper of his moves and no dollar leaves the card`, () => {
      const got = keptAt(at, HOLD + SETTLE);
      const g = grounds(at, got, HOLD + SETTLE);
      console.log(`MEASURED (kept) ${g.told}`);
      // NO FINE OF HIS TURN: no event of the shop but the coming's own, and the card as it was.
      expect(got.first.others.map((e) => e.event), g.told).toEqual([]);
      expect(got.kept.every((r) => r.dollars === got.first.dollars[0]), g.told).toBe(true);
      expect(got.first.dollars[1], g.told).toBe(got.first.dollars[0]);
      // B11215: HIS TURN ENDS THE CUT'S VOICE AT THE HAIR'S OWN BORDER AND STARTS NONE; THE MOTOR RUNS ON. Where they
      // came to his hair, clip.cut plays on the coming and stops on the first tick after it that the blade is not at
      // that hair, by the row's own sum; where they came to his skin, his hair turned under the blade plays nothing.
      const hairName = at.man === "Sal" ? "sides" : "mullet";
      const voice: { action: string; tick: number }[] = [];
      if (g.came === hairName) {
        const cameTick = got.first.events[0]!.tick;
        const left = got.first.rows.find((r) => r.tick > cameTick && partOf(at.man, r) !== hairName);
        voice.push({ action: "play", tick: cameTick });
        if (left) voice.push({ action: "stop", tick: left.tick });
      }
      expect(got.first.sound, `${g.told}; the cut's voice`).toEqual(voice);
      const motor = got.n.world.sound.events.filter((e) => e.id.startsWith("clip.") && e.id !== "clip.cut" && e.tick >= got.first.rows[0]!.tick).map((e) => `${e.id} ${e.action} t${e.tick}`);
      expect(motor, `${g.told}; rows of the clippers' motor in the sound's log from the coming on: it is neither stopped nor started again`).toEqual([]);
    });
    for (const [name, ticks] of [["at 0.18 m a second", 40], ["very slowly, at 0.04 m a second", 180]] as const) {
      it(`${at.told}: kept ${HOLD} ticks, then the hand strokes on ${ON_M} m ${name}, the way his turn carried the blade over his head: each part the blade is then at, not heard before, is heard once, at its own part, after the blade has gone on against the seat`, () => {
        const got = keptAt(at, HOLD);
        const g = grounds(at, got, HOLD);
        const { n, id } = got;
        expect(g.last, `${g.told}; another part is to stand under the blade when the stroke begins`).not.toBe(g.came);
        expect(g.last, g.told).not.toBe("off");
        // On, the way his turn carried the blade over his head: from the place they came to (in his head's own
        // axes, so carried by his head) to where the blade is now; that way, as it lies in the room now, added to
        // the REAL wrist's place: the stroke is the wrist's own, ON_M long against the seat.
        const h = n.world.men[at.man].headDrawn!;
        const more = n.world.hands.more as unknown as Record<HandSide, { real: { p: Vec3 }; thing: { p: Vec3 } }>;
        const now = inDrawnHead(n.world, at.man, more.left.thing.p);
        const d = rot(h.q, [now[0] - got.own[0], now[1] - got.own[1], now[2] - got.own[2]]);
        const len = Math.hypot(d[0], d[1], d[2]);
        const real = more.left.real.p;
        const to: Vec3 = [real[0] + (d[0] / len) * ON_M, real[1] + (d[1] / len) * ON_M, real[2] + (d[2] / len) * ON_M];
        const second = traced(n, "left", id, [to, to], [ticks, 30], [0, 0], 0, { man: at.man, stay: true, room: true });
        const heard = new Set(got.first.events.map((e) => e.event));
        const want: string[] = [];
        let cutBefore = at.man === "Sal" ? heard.has("use.clippers.sides.sal") : heard.has("use.clippers.mullet.donnie");
        // What the stroke is to give: each part under the blade on a tick of the wrist's own way, in the order it comes.
        for (const r of second.rows.slice(0, ticks)) {
          const part = partOf(at.man, r);
          if (part === "off") continue;
          const hairPart = part === "sides" || part === "mullet";
          const event = `use.clippers.${hairPart && cutBefore ? "skin" : part}.${at.man.toLowerCase()}`;
          if (hairPart) cutBefore = true;
          if (!heard.has(event) && !want.includes(event)) want.push(event);
        }
        const mps = median(second.rows.slice(0, ticks).map((r) => r.mps));
        const row = (tick: number) => second.rows.find((r) => r.tick === tick)!;
        const told = `${g.told}; THE STROKE t${second.rows[0]!.tick} to t${second.rows[ticks - 1]!.tick}: the real wrist at ${mps.toFixed(3)} m a second (the median; the hands' rest: ${REST_HAND_MPS}), the real wrist ${(second.rows[ticks - 1]!.wrist * 1000).toFixed(0)} mm and the blade ${(second.rows[ticks - 1]!.seat * 1000).toFixed(0)} mm against the seat; under the blade by the row's own sum: ${runsOf(at.man, second.rows).join(", ")}; the shop gave ${second.events.map((e) => `${e.event} t${e.tick} (the real wrist ${(row(e.tick).wrist * 1000).toFixed(1)} mm on)`).join(", ") || "nothing"}; clip.cut ${second.sound.map((x) => `${x.action} t${x.tick}`).join(", ") || "no row"}; other events ${second.others.map((e) => `${e.event} t${e.tick}`).join(", ") || "none"}; dollars ${second.dollars.join(" -> ")}; by the row's own sum the stroke is to give: ${want.join(", ")}`;
        console.log(`MEASURED (kept, then on ${name}) ${told}`);
        if (ticks === 40) expect(mps, told).toBeGreaterThan(REST_HAND_MPS);
        else expect(mps, told).toBeLessThan(REST_HAND_MPS);
        expect(want.length, `${told}; the row tries nothing`).toBeGreaterThan(0);
        expect(second.events.map((e) => e.event), told).toEqual(want);
        for (const e of second.events) {
          const r = row(e.tick);
          const part = partOf(at.man, r);
          expect([`use.clippers.${part}.${at.man.toLowerCase()}`, ...(part === "sides" || part === "mullet" ? [`use.clippers.skin.${at.man.toLowerCase()}`] : [])], `${e.event} t${e.tick}: the part under the blade on its tick; ${told}`).toContain(e.event);
          expect(r.wrist, `${e.event} t${e.tick}: the real wrist had gone on against the seat; ${told}`).toBeGreaterThan(0);
        }
      });
    }
    it(`${at.told}: kept ${HOLD} ticks, then A SECOND COMING on purpose, the real wrist 0.3 m straight off his head and back to where it stood: THE RETREAT IS NO TOUCH (B11223): as the hand goes straight off his head no part is heard, no temper of his moves, no sound row and no dollar; the second coming is heard once, on the tick the blade comes on his head again, at the part then under it, with the cut's voice if that is his hair; nothing more`, () => {
      const got = keptAt(at, HOLD);
      const g = grounds(at, got, HOLD);
      const { n, id } = got;
      const h = n.world.men[at.man].headDrawn!;
      const more = n.world.hands.more as unknown as Record<HandSide, { real: { p: Vec3 }; thing: { p: Vec3 } }>;
      const blade = more.left.thing.p;
      const out = [blade[0] - h.p[0], blade[1] - h.p[1], blade[2] - h.p[2]];
      const len = Math.hypot(out[0]!, out[1]!, out[2]!);
      const real: Vec3 = [...more.left.real.p];
      const off: Vec3 = [real[0] + (out[0]! / len) * 0.3, real[1] + (out[1]! / len) * 0.3, real[2] + (out[2]! / len) * 0.3];
      const temperBefore = n.world.shop.temper[at.man];
      const second = traced(n, "left", id, [off, real, real], [40, 40, 30], [0, 0], 0, { man: at.man, stay: true, room: true });
      const back = second.rows.findIndex((r, i) => i > 0 && r.on && !second.rows[i - 1]!.on && second.rows.slice(0, i).some((x) => !x.on));
      const told = `${g.told}; THE SECOND COMING t${second.rows[0]!.tick} to t${second.rows.at(-1)!.tick}: the real wrist ${(second.rows.at(-1)!.wrist * 1000).toFixed(0)} mm against the seat, at ${second.rows[0]!.mps.toFixed(2)} m a second on its first tick; under the blade by the row's own sum: ${runsOf(at.man, second.rows).join(", ")}; the shop gave ${second.events.map((e) => `${e.event} t${e.tick}`).join(", ") || "nothing"}; clip.cut ${second.sound.map((x) => `${x.action} t${x.tick}`).join(", ") || "no row"}; other events ${second.others.map((e) => `${e.event} t${e.tick}`).join(", ") || "none"}; dollars ${second.dollars.join(" -> ")}`;
      console.log(`MEASURED (kept, then a second coming) ${told}`);
      expect(g.last, `${g.told}; another part is to stand under the blade when the hand moves`).not.toBe(g.came);
      expect(g.last, g.told).not.toBe("off");
      expect(second.rows[0]!.mps, told).toBeGreaterThan(REST_HAND_MPS);
      expect(second.rows[0]!.on, told).toBe(true);
      expect(back, `${told}; the blade is to leave his head and come on it again`).toBeGreaterThan(0);
      // The names the shop has for the two, by the row's own sum; a man's hair once cut is his skin (src/shop/items.ts).
      let cut = got.first.events.some((e) => e.event === (at.man === "Sal" ? "use.clippers.sides.sal" : "use.clippers.mullet.donnie"));
      const nameOf = (r: Row): string => {
        const part = partOf(at.man, r);
        const hair = part === "sides" || part === "mullet";
        const name = `use.clippers.${hair && cut ? "skin" : part}.${at.man.toLowerCase()}`;
        if (hair) cut = true;
        return name;
      };
      // B11223: "withdrawal straight away from his head alone is NOT a second touch; no new part, temper, sound or
      // charge on retreat. Actual re-entry is." Before B11223 this row held the part he had turned under the blade
      // to be heard on the retreat's first tick (as 7d84687c1 has it).
      const again = { event: nameOf(second.rows[back]!), tick: second.rows[back]!.tick };
      expect(second.events, told).toEqual([again]);
      // THE RETREAT: nothing of the shop, no row of the cut's voice, the card as it was.
      expect(second.others.filter((e) => e.tick < again.tick), told).toEqual([]);
      expect(second.sound.filter((x) => x.tick < again.tick), told).toEqual([]);
      expect(second.rows.slice(0, back).every((r) => r.dollars === second.dollars[0]), told).toBe(true);
      // THE COMING AGAIN: the cut's voice if it is at his hair, uncut: from that tick to the first tick after it
      // that the blade is not at that hair (to the row's end if it stays); else no row of it.
      const hairAgain = again.event === "use.clippers.sides.sal" || again.event === "use.clippers.mullet.donnie";
      const hairName = at.man === "Sal" ? "sides" : "mullet";
      const leftAt = second.rows.slice(back + 1).find((r) => partOf(at.man, r) !== hairName);
      expect(second.sound, told).toEqual(hairAgain ? [{ action: "play", tick: again.tick }, ...(leftAt ? [{ action: "stop", tick: leftAt.tick }] : [])] : []);
      // HIS TEMPER AND THE CARD, BOTH WAYS: the retreat and the coming again are together ONE use at him. His
      // temper (world.shop.temper, the shop's own number) stands one step over what it was before the retreat, not
      // two (a use of the clippers at a man moves it one step: src/shop/temper.ts); whatever the shop says of his
      // temper, it says on the tick of the coming again; and nothing is paid. No name of a temper is written
      // here: his temper cools at a hand's end, and which step the coming again is at is the night's.
      console.log(`MEASURED (second coming, temper) ${at.told}: ${temperBefore} -> ${n.world.shop.temper[at.man]}; the shop said ${second.others.map((e) => `${e.event} t${e.tick}`).join(", ") || "nothing"}`);
      expect(n.world.shop.temper[at.man] - temperBefore, told).toBe(1);
      expect(second.others.filter((e) => e.tick !== again.tick), told).toEqual([]);
      expect(second.dollars[1], told).toBe(second.dollars[0]);
      // THE MOTOR RUNS ON: no row of it from the retreat's first tick on.
      const motor = n.world.sound.events.filter((e) => e.id.startsWith("clip.") && e.id !== "clip.cut" && e.tick >= second.rows[0]!.tick).map((e) => `${e.id} ${e.action} t${e.tick}`);
      expect(motor, told).toEqual([]);
    });
    for (const [name, ticks] of [["at 0.18 m a second", 40], ["very slowly, at 0.04 m a second", 180]] as const) {
      it(`${at.told}: kept ${HOLD} ticks, then the hand strokes BACK ${ON_M} m ${name}, against the way his turn carried the blade over his head (B11215, the reversed stroke): each part the blade is then at, not heard before, is heard once, at its own part, after the blade has gone on against the seat`, () => {
        const got = keptAt(at, HOLD);
        const g = grounds(at, got, HOLD);
        const { n, id } = got;
        expect(g.last, `${g.told}; another part is to stand under the blade when the stroke begins`).not.toBe(g.came);
        expect(g.last, g.told).not.toBe("off");
        // BACK, against the way his turn carried the blade over his head: from the place they came to (in his head's own
        // axes, so carried by his head) to where the blade is now; that way, as it lies in the room now, added to
        // the REAL wrist's place: the stroke is the wrist's own, ON_M long against the seat.
        const h = n.world.men[at.man].headDrawn!;
        const more = n.world.hands.more as unknown as Record<HandSide, { real: { p: Vec3 }; thing: { p: Vec3 } }>;
        const now = inDrawnHead(n.world, at.man, more.left.thing.p);
        const d = rot(h.q, [now[0] - got.own[0], now[1] - got.own[1], now[2] - got.own[2]]);
        const len = Math.hypot(d[0], d[1], d[2]);
        const real = more.left.real.p;
        const to: Vec3 = [real[0] - (d[0] / len) * ON_M, real[1] - (d[1] / len) * ON_M, real[2] - (d[2] / len) * ON_M];
        const second = traced(n, "left", id, [to, to], [ticks, 30], [0, 0], 0, { man: at.man, stay: true, room: true });
        const heard = new Set(got.first.events.map((e) => e.event));
        const want: string[] = [];
        let cutBefore = at.man === "Sal" ? heard.has("use.clippers.sides.sal") : heard.has("use.clippers.mullet.donnie");
        // What the stroke is to give: each part under the blade on a tick of the wrist's own way, in the order it comes.
        for (const r of second.rows.slice(0, ticks)) {
          const part = partOf(at.man, r);
          if (part === "off") continue;
          const hairPart = part === "sides" || part === "mullet";
          const event = `use.clippers.${hairPart && cutBefore ? "skin" : part}.${at.man.toLowerCase()}`;
          if (hairPart) cutBefore = true;
          if (!heard.has(event) && !want.includes(event)) want.push(event);
        }
        const mps = median(second.rows.slice(0, ticks).map((r) => r.mps));
        const row = (tick: number) => second.rows.find((r) => r.tick === tick)!;
        const told = `${g.told}; THE STROKE t${second.rows[0]!.tick} to t${second.rows[ticks - 1]!.tick}: the real wrist at ${mps.toFixed(3)} m a second (the median; the hands' rest: ${REST_HAND_MPS}), the real wrist ${(second.rows[ticks - 1]!.wrist * 1000).toFixed(0)} mm and the blade ${(second.rows[ticks - 1]!.seat * 1000).toFixed(0)} mm against the seat; under the blade by the row's own sum: ${runsOf(at.man, second.rows).join(", ")}; the shop gave ${second.events.map((e) => `${e.event} t${e.tick} (the real wrist ${(row(e.tick).wrist * 1000).toFixed(1)} mm on)`).join(", ") || "nothing"}; clip.cut ${second.sound.map((x) => `${x.action} t${x.tick}`).join(", ") || "no row"}; other events ${second.others.map((e) => `${e.event} t${e.tick}`).join(", ") || "none"}; dollars ${second.dollars.join(" -> ")}; by the row's own sum the stroke is to give: ${want.join(", ")}`;
        console.log(`MEASURED (kept, then BACK ${name}) ${told}`);
        if (ticks === 40) expect(mps, told).toBeGreaterThan(REST_HAND_MPS);
        else expect(mps, told).toBeLessThan(REST_HAND_MPS);
        expect(want.length, `${told}; the row tries nothing`).toBeGreaterThan(0);
        expect(second.events.map((e) => e.event), told).toEqual(want);
        for (const e of second.events) {
          const r = row(e.tick);
          const part = partOf(at.man, r);
          expect([`use.clippers.${part}.${at.man.toLowerCase()}`, ...(part === "sides" || part === "mullet" ? [`use.clippers.skin.${at.man.toLowerCase()}`] : [])], `${e.event} t${e.tick}: the part under the blade on its tick; ${told}`).toContain(e.event);
          expect(r.wrist, `${e.event} t${e.tick}: the real wrist had gone on against the seat; ${told}`).toBeGreaterThan(0);
        }
      });
    }
    for (const [name, acrossMm] of [["9 mm across", 9], ["18 mm across, 9 mm each way from its place", 18]] as const) {
      it(`${at.told}: brought there, then the real wrist TREMBLES ${name} about its place for ${HOLD + SETTLE} ticks, never as fast as the hands' rest (B11215): the coming is heard once; nothing more is heard, no temper of his moves and no dollar leaves the card`, () => {
        const got = keptAt(at, 0);
        const { n, id, first } = got;
        const came = first.events[0];
        expect(came, `${at.told}: the coming is to be heard`).toBeDefined();
        const more = n.world.hands.more as unknown as Record<HandSide, { real: { p: Vec3 }; thing: { p: Vec3 } }>;
        const stand: Vec3 = [...more.left.real.p];
        // The tremor: three sines of unlike periods (60, 76 and 92 ticks), one along each axis of the room, the
        // three together never farther from the place than half of `acrossMm`, all three begun at the place (no jump
        // on the first tick). Sums of the tick alone: no chance in it.
        const a = acrossMm / 2000 / Math.sqrt(3);
        const through: Vec3[] = [];
        for (let k = 1; k <= HOLD + SETTLE; k++) through.push([stand[0] + a * Math.sin((2 * Math.PI * k) / 60), stand[1] + a * Math.sin((2 * Math.PI * k) / 76), stand[2] + a * Math.sin((2 * Math.PI * k) / 92)]);
        let far = 0;
        const dollars = dollarsOf(n.world);
        const second = traced(n, "left", id, through, through.map(() => 1), [0, 0], 0, { man: at.man, stay: true, room: true });
        for (const p of through) far = Math.max(far, Math.hypot(p[0] - stand[0], p[1] - stand[1], p[2] - stand[2]));
        const cameRow = first.rows.find((r) => r.tick === came!.tick)!;
        const parts = [...new Set(second.rows.map((r) => partOf(at.man, r)))];
        const fastest = Math.max(...second.rows.map((r) => r.mps));
        const told = `${at.told}: as they came the shop gave ${first.events.map((e) => `${e.event} t${e.tick}`).join(", ")}; THE TREMOR t${second.rows[0]!.tick} to t${second.rows.at(-1)!.tick}: the real wrist never farther than ${(far * 1000).toFixed(2)} mm from its place, ${(second.rows.at(-1)!.wrist * 1000).toFixed(0)} mm summed against the seat, at most ${fastest.toFixed(3)} m a second (the hands' rest: ${REST_HAND_MPS}); the blade ${(second.rows.at(-1)!.seat * 1000).toFixed(0)} mm against the seat, his head turned at most ${Math.max(...second.rows.map((r) => turned(second.rows[0]!.q, r.q))).toFixed(1)} degrees; under the blade by the row's own sum: ${runsOf(at.man, second.rows).join(", ")}; the shop gave ${second.events.map((e) => `${e.event} t${e.tick}`).join(", ") || "nothing"}; clip.cut ${second.sound.map((x) => `${x.action} t${x.tick}`).join(", ") || "no row"}; other events ${[...first.others, ...second.others].map((e) => `${e.event} t${e.tick}`).join(", ") || "none"}; dollars ${dollars} -> ${second.dollars[1]}`;
        console.log(`MEASURED (tremor ${name}) ${told}`);
        expect(came!.event, `${told}; the part under the blade as they came, by the row's own sum`).toBe(`use.clippers.${partOf(at.man, cameRow)}.${at.man.toLowerCase()}`);
        expect(first.events.map((e) => e.event), told).toEqual([came!.event]);
        expect(far, told).toBeLessThanOrEqual(acrossMm / 2000 + 1e-12);
        expect(fastest, told).toBeLessThan(REST_HAND_MPS);
        expect(second.rows.at(-1)!.wrist, `${told}; the wrist is to tremble`).toBeGreaterThan(0);
        expect(parts.filter((x) => x !== "off" && x !== partOf(at.man, cameRow)).length, `${told}; another part of his head is to come under the blade, or the row tries nothing`).toBeGreaterThan(0);
        // NOTHING OF IT IS A STROKE: no use, no temper, no fine.
        expect(second.events.map((e) => e.event), told).toEqual([]);
        expect([...first.others, ...second.others].map((e) => e.event), told).toEqual([]);
        expect(second.rows.every((r) => r.dollars === dollars), told).toBe(true);
      });
    }
  }
});

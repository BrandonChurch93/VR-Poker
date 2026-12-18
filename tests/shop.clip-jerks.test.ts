// A HAND THAT ONLY TREMBLES AT A MAN'S HEAD, IN SMALL FAST STEPS (the lead's B11215, Dec 17, 2026: "at least test one
// tiny but fast case in each direction, not only slow sine"; B11223: "no repeat fees for jitter").
//
// The rows of tests/shop.clip-borders.test.ts (the fixed 34) try a slow sine. These try steps of the real wrist
// faster than the hands' rest (REST_HAND_MPS), each under the table's band for a hand that jitters
// (HELD_AT_AXIS.nearAxisM) from where the wrist stood, while another part of his head, brought there by his own
// turn, stands under the blade: on along his head, back along it, straight off it and on again, and to and fro.
// None of it is a stroke. Then, in the same night, the hand's real stroke on is heard.
// The helpers are those of tests/shop.clip-borders.test.ts, copied (a test file is not imported by another).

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

describe("B11215, B11223: running clippers kept at a man's head while he turns another part under the blade, then the real wrist JERKS in small fast steps, each faster than the hands' rest and none farther than the jitter band from its place: nothing is heard, no temper moves, no sound row, no dollar; the hand's real stroke on after it is heard", () => {
  /** The ticks the wrist is kept; how far the stroke goes on, metres. */
  const HOLD = 500;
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
  const JERK_M = 0.006;
  const SWING_M = 0.004;
  for (const at of places) {
    it(`${at.told}: kept ${HOLD} ticks, then ${JERK_M * 1000} mm on along his head in one tick, ${JERK_M * 2000} mm back in two, ${JERK_M * 1000} mm straight off his head and on again, and ten swings of ${SWING_M * 2000} mm across: nothing is heard and nothing paid; then the stroke on ${ON_M} m at 0.18 m a second is heard, each new part once`, () => {
      const got = keptAt(at, HOLD);
      const g = grounds(at, got, HOLD);
      const { n, id } = got;
      expect(g.last, `${g.told}; another part is to stand under the blade when the jerks begin`).not.toBe(g.came);
      expect(g.last, g.told).not.toBe("off");
      const h = n.world.men[at.man].headDrawn!;
      const more = n.world.hands.more as unknown as Record<HandSide, { real: { p: Vec3 }; thing: { p: Vec3 } }>;
      // Along his head: the way his turn carried the blade over it (as the stroke rows of the fixed 34 take it).
      const now = inDrawnHead(n.world, at.man, more.left.thing.p);
      const d = rot(h.q, [now[0] - got.own[0], now[1] - got.own[1], now[2] - got.own[2]]);
      const len = Math.hypot(d[0], d[1], d[2]);
      const along: Vec3 = [d[0] / len, d[1] / len, d[2] / len];
      // Straight off his head: from the middle of his head as drawn to the blade.
      const o = [more.left.thing.p[0] - h.p[0], more.left.thing.p[1] - h.p[1], more.left.thing.p[2] - h.p[2]];
      const ol = Math.hypot(o[0]!, o[1]!, o[2]!);
      const off: Vec3 = [o[0]! / ol, o[1]! / ol, o[2]! / ol];
      const stand: Vec3 = [...more.left.real.p];
      const to = (dir: Vec3, m: number): Vec3 => [stand[0] + dir[0] * m, stand[1] + dir[1] * m, stand[2] + dir[2] * m];
      const through: Vec3[] = [];
      const ticks: number[] = [];
      const go = (p: Vec3, t: number, wait: number) => {
        through.push(p, p);
        ticks.push(t, wait);
      };
      go(to(along, JERK_M), 1, 30);
      go(to(along, -JERK_M), 2, 30);
      go(stand, 1, 30);
      go(to(off, JERK_M), 1, 30);
      go(stand, 1, 30);
      go(to(along, SWING_M), 1, 0);
      for (let i = 0; i < 10; i++) {
        go(to(along, -SWING_M), 2, 0);
        go(to(along, SWING_M), 2, 0);
      }
      go(stand, 1, 30);
      const dollars = dollarsOf(n.world);
      const jerks = traced(n, "left", id, through, ticks, [0, 0], 0, { man: at.man, stay: true, room: true });
      const moved = jerks.rows.filter((r) => r.mps > 0);
      const far = Math.max(...through.map((p) => Math.hypot(p[0] - stand[0], p[1] - stand[1], p[2] - stand[2])));
      const parts = [...new Set(jerks.rows.map((r) => partOf(at.man, r)))];
      const motorOf = (from: number) => n.world.sound.events.filter((e) => e.id.startsWith("clip.") && e.id !== "clip.cut" && e.tick >= from).map((e) => `${e.id} ${e.action} t${e.tick}`);
      const told = `${g.told}; THE JERKS t${jerks.rows[0]!.tick} to t${jerks.rows.at(-1)!.tick}: ${moved.length} ticks of the wrist's own way, the slowest of them ${Math.min(...moved.map((r) => r.mps)).toFixed(3)} m a second (the hands' rest: ${REST_HAND_MPS}), never farther than ${(far * 1000).toFixed(1)} mm from its place, ${(jerks.rows.at(-1)!.wrist * 1000).toFixed(0)} mm summed; under the blade by the row's own sum: ${runsOf(at.man, jerks.rows).join(", ")}; the shop gave ${jerks.events.map((e) => `${e.event} t${e.tick}`).join(", ") || "nothing"}; clip.cut ${jerks.sound.map((x) => `${x.action} t${x.tick}`).join(", ") || "no row"}; other events ${jerks.others.map((e) => `${e.event} t${e.tick}`).join(", ") || "none"}; dollars ${dollars} -> ${jerks.dollars[1]}`;
      console.log(`MEASURED (jerks) ${told}`);
      expect(moved.length, told).toBeGreaterThan(0);
      expect(moved.every((r) => r.mps > REST_HAND_MPS), `${told}; every step of the wrist is to be faster than the hands' rest`).toBe(true);
      expect(far, told).toBeLessThanOrEqual(JERK_M + 1e-12);
      expect(parts.filter((x) => x !== "off" && x !== g.came).length, `${told}; another part of his head is to be under the blade, or the row tries nothing`).toBeGreaterThan(0);
      // NO FEE FOR JITTER: no use, no temper, no row of the cut's voice or the motor, no dollar.
      expect(jerks.events.map((e) => e.event), told).toEqual([]);
      expect(jerks.others.map((e) => e.event), told).toEqual([]);
      expect(jerks.sound, told).toEqual([]);
      expect(motorOf(jerks.rows[0]!.tick), told).toEqual([]);
      expect(jerks.rows.every((r) => r.dollars === dollars), told).toBe(true);
      // THE REAL STROKE ON, after it: each part the blade is then at on a tick of the wrist's own way, not heard before.
      const real = more.left.real.p;
      const end: Vec3 = [real[0] + along[0] * ON_M, real[1] + along[1] * ON_M, real[2] + along[2] * ON_M];
      const stroke = traced(n, "left", id, [end, end], [40, 30], [0, 0], 0, { man: at.man, stay: true, room: true });
      const heard = new Set(got.first.events.map((e) => e.event));
      const want: string[] = [];
      let cutBefore = at.man === "Sal" ? heard.has("use.clippers.sides.sal") : heard.has("use.clippers.mullet.donnie");
      for (const r of stroke.rows.slice(0, 40)) {
        const part = partOf(at.man, r);
        if (part === "off") continue;
        const hairPart = part === "sides" || part === "mullet";
        const event = `use.clippers.${hairPart && cutBefore ? "skin" : part}.${at.man.toLowerCase()}`;
        if (hairPart) cutBefore = true;
        if (!heard.has(event) && !want.includes(event)) want.push(event);
      }
      const row = (tick: number) => stroke.rows.find((r) => r.tick === tick)!;
      const told2 = `${told}; THE STROKE t${stroke.rows[0]!.tick} to t${stroke.rows[39]!.tick}: the real wrist ${(stroke.rows[39]!.wrist * 1000).toFixed(0)} mm against the seat; under the blade by the row's own sum: ${runsOf(at.man, stroke.rows).join(", ")}; the shop gave ${stroke.events.map((e) => `${e.event} t${e.tick} (the real wrist ${(row(e.tick).wrist * 1000).toFixed(1)} mm on)`).join(", ") || "nothing"}; clip.cut ${stroke.sound.map((x) => `${x.action} t${x.tick}`).join(", ") || "no row"}; by the row's own sum the stroke is to give: ${want.join(", ")}`;
      console.log(`MEASURED (jerks, then the stroke) ${told2}`);
      expect(want.length, `${told2}; the stroke tries nothing`).toBeGreaterThan(0);
      expect(stroke.events.map((e) => e.event), told2).toEqual(want);
      for (const e of stroke.events) {
        const part = partOf(at.man, row(e.tick));
        expect([`use.clippers.${part}.${at.man.toLowerCase()}`, ...(part === "sides" || part === "mullet" ? [`use.clippers.skin.${at.man.toLowerCase()}`] : [])], `${e.event} t${e.tick}: the part under the blade on its tick; ${told2}`).toContain(e.event);
      }
    });
  }
});

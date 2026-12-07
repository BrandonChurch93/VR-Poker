// A TOUCH THAT IS HELD BACK SAYS BY WHOM (the lead's B2816, 2).
//
// MEASURED before this by the shop's builder (tests/shop.by-hands.test.ts on agent/shop-wire-next21): a bare hand
// led to a man is held back 3 to 77 ticks (world.hands.more.<side>.blocked) and nothing says by whom.
// The five leads of his rows are played here, the right wrist led from where the scripted hands rest it to a place
// given from the man's eyes and back: a slap and a fist at Vince's cheek, a pat on Donnie's shoulder, a hand on
// Sal's crown and on Donnie's crown.
// (Since the head's ball stands at world.men.<man>.head, the lead's B2867, the two leads to a crown are given from
// that place and no longer from the layout's eyes, which lie 0.12 to 0.17 m under it: MEASURED, aimed from the eyes
// they met the face's side of the ball, Sal face 25, head 29, hair 0 and Donnie face 81. The bar is as it was.)
//
// HELD HERE: on every tick the hand is held back within reach of a man, world.hands.more.right.blockedBy is a row
// with that man, a part of the seven, the wrist's speed in metres a second and "fist" or "open"; on every tick it
// is not held back the row is null; the man is the one the hand was led to; the fist's rows say "fist" and the open
// hand's "open"; the speed of the first row is the lead's own speed within SPEED_WITHIN; and the part the hand
// is held back by on the most ticks is the one the lead was aimed at.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import type { HandsMore, HeldBackBy } from "../src/hands/state";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

type Man = HeldBackBy["man"];
const PARTS = ["head", "hair", "face", "shoulder", "chest", "arm", "hand"];
/** The first row's speed is the lead's own (its length over its ticks, at 60 ticks a second) within this share. */
const SPEED_WITHIN = 0.02;
/** In an autoplayed night the felt lifts the clay wrist no farther than this from where the source has it (MEASURED 5.8 mm). */
const REST_LAG_M = 0.01;

interface Row {
  tick: number;
  by: HeldBackBy;
}
const led = (man: Man, off: Vec3, ticks: number, hold: number, fist: boolean, fromHead = false) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let from = -1;
  let to: Vec3 = [0, 0, 0];
  let leadSpeed = 0;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (from >= 0 && n >= from && n < from + 2 * ticks + hold) {
        const k = n - from;
        const u = k < ticks ? (k + 1) / ticks : k < ticks + hold ? 1 : 1 - (k - ticks - hold + 1) / ticks;
        const hand = inputs.hands.right;
        const p = hand.wrist.p;
        // the wrist goes from where the source has it to the place, the same length on each tick of the way in
        if (k === 0) leadSpeed = (Math.hypot(to[0] - p[0], to[1] - p[1], to[2] - p[2]) / ticks) * 60;
        if (fist) hand.curl = [1, 1, 1, 1, 1];
        hand.wrist = { p: [p[0] + (to[0] - p[0]) * u, p[1] + (to[1] - p[1]) * u, p[2] + (to[2] - p[2]) * u], q: hand.wrist.q };
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  night.engine.step(30);
  const eyes = tablePort.layout(world).menEyes[man];
  // a lead to his crown is given from the middle of his head as his own row has it (world.men.<man>.head: the
  // head's ball stands there, the lead's B2867); the others from the layout's eyes, as the shop's rows give them
  const base = fromHead ? (world.men[man].head ?? eyes) : eyes;
  to = [base[0] + off[0], base[1] + off[1], base[2] + off[2]];
  from = n;
  const rows: Row[] = [];
  let heldBack = 0;
  let unsaid = 0;
  let saidFree = 0;
  for (let i = 0; i < 2 * ticks + hold + 120; i++) {
    night.engine.step(1);
    const more = (world.hands as unknown as { more: HandsMore }).more.right;
    const w = world.hands.right.wrist.p;
    const near = Math.hypot(w[0] - eyes[0], w[1] - (eyes[1] - 0.2), w[2] - eyes[2]) < 0.6;
    if (more.blocked && near) {
      heldBack++;
      if (more.blockedBy) rows.push({ tick: i, by: more.blockedBy });
      else unsaid++;
    }
    if (!more.blocked && more.blockedBy !== null && more.blockedBy !== undefined) saidFree++;
  }
  return { rows, heldBack, unsaid, saidFree, leadSpeed };
};

const LEADS: Array<{ name: string; man: Man; off: Vec3; ticks: number; hold: number; fist: boolean; parts: string[]; fromHead?: boolean }> = [
  { name: "a slap on Vince's cheek", man: "Vince", off: [0.06, -0.04, 0], ticks: 8, hold: 2, fist: false, parts: ["face"] },
  { name: "a fist at Vince's face", man: "Vince", off: [0.06, -0.04, 0], ticks: 8, hold: 2, fist: true, parts: ["face"] },
  { name: "a pat on Donnie's shoulder", man: "Donnie", off: [-0.02, -0.28, 0.14], ticks: 40, hold: 30, fist: false, parts: ["shoulder"] },
  { name: "a hand on Sal's crown", man: "Sal", off: [0, 0.1, 0.02], ticks: 50, hold: 40, fist: false, parts: ["hair"], fromHead: true },
  { name: "a hand on Donnie's crown", man: "Donnie", off: [-0.02, 0.1, 0], ticks: 40, hold: 60, fist: false, parts: ["hair"], fromHead: true },
];

describe("a hand held back by a man says by whom", () => {
  it("each tick it is held back has the man, the part, the wrist's speed and fist or open", { timeout: 120_000 }, async () => {
    const read = await readTheList();
    console.log(`[held-back-by] list read: ${read.said.split("\n")[0]}`);
    for (const l of LEADS) {
      const got = led(l.man, l.off, l.ticks, l.hold, l.fist, l.fromHead === true);
      const count = (key: (r: Row) => string) => {
        const c: Record<string, number> = {};
        for (const r of got.rows) c[key(r)] = (c[key(r)] ?? 0) + 1;
        return Object.entries(c).map(([k, v]) => `${k} ${v}`).join(", ");
      };
      const speeds = got.rows.map((r) => r.by.speed);
      const first = got.rows[0];
      console.log(
        `[held-back-by] ${l.name}: held back ${got.heldBack} ticks, a row on ${got.rows.length}, none on ${got.unsaid}; men: ${count((r) => r.by.man)}; parts: ${count((r) => r.by.part)}; hand: ${count((r) => r.by.hand)}; ` +
          `speed ${speeds.length ? Math.min(...speeds).toFixed(2) : "-"} to ${speeds.length ? Math.max(...speeds).toFixed(2) : "-"} m/s; the lead's speed ${got.leadSpeed.toFixed(2)} m/s; the first row: ${first ? `tick ${first.tick}, ${first.by.man}, ${first.by.part}, ${first.by.speed.toFixed(2)} m/s, ${first.by.hand}` : "none"}`,
      );
      expect(got.heldBack, `${l.name}: the hand is held back`).toBeGreaterThan(0);
      expect(got.unsaid, `${l.name}: ticks held back with no row`).toBe(0);
      expect(got.saidFree, `${l.name}: ticks not held back with a row`).toBe(0);
      for (const r of got.rows) {
        expect(r.by.man, `${l.name}, tick ${r.tick}: the man`).toBe(l.man);
        expect(PARTS, `${l.name}, tick ${r.tick}: the part`).toContain(r.by.part);
        expect(r.by.hand, `${l.name}, tick ${r.tick}: fist or open`).toBe(l.fist ? "fist" : "open");
        expect(Number.isFinite(r.by.speed) && r.by.speed >= 0, `${l.name}, tick ${r.tick}: the speed is a number`).toBe(true);
      }
      // the part the hand is on for the most ticks: a hand led to a place inside a man is first met by what is on
      // its way there (MEASURED, the pat on Donnie's shoulder: his chest on the first 10 ticks, his shoulder on 41)
      const tally: Record<string, number> = {};
      for (const r of got.rows) tally[r.by.part] = (tally[r.by.part] ?? 0) + 1;
      const most = Object.entries(tally).sort((x, y) => y[1] - x[1])[0]![0];
      expect(l.parts, `${l.name}: the part it is held back by on the most ticks`).toContain(most);
      expect(Math.abs(first!.by.speed - got.leadSpeed) / got.leadSpeed, `${l.name}: the first row's speed ${first!.by.speed.toFixed(3)} against the lead's ${got.leadSpeed.toFixed(3)} m/s`).toBeLessThanOrEqual(SPEED_WITHIN);
    }
  });
  // WHAT `blocked` MEANS (the lead's B2843, 3; the shop's builder read it true on all 36,000 ticks of three
  // autoplayed nights). It is true on a tick the clay hand was pushed out of ANYTHING it may not enter: the felt and
  // the rail as much as a man or the room's walls. The made-up player's hands (src/hands/player-script.ts) rest
  // with the wrist 30 mm over the felt, the hand's points under its top, so the felt lifts the clay hand on every
  // tick (MEASURED here: 3,000 of 3,000 ticks, each hand, the clay wrist at most 5.8 mm over the source's). True is
  // right by that meaning; it never meant "a man holds the hand back". `blockedBy` is the row for that and is null
  // here. (The scripted hands of a test rest clear of the felt: blocked on 0 of 600 ticks, MEASURED.)
  it("in an autoplayed night `blocked` is the felt's push: no row by a man, and the clay wrist within REST_LAG_M of the source's", { timeout: 120_000 }, async () => {
    const read = await readTheList();
    console.log(`[held-back-by] list read: ${read.said.split("\n")[0]}`);
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const world = night.engine.world;
    const feltY = tablePort.layout(world).feltY;
    const tally = { left: { blocked: 0, rows: 0, lag: 0, up: 0, low: 9, holds: 0 }, right: { blocked: 0, rows: 0, lag: 0, up: 0, low: 9, holds: 0 } };
    const TICKS = 3000;
    for (let i = 0; i < TICKS; i++) {
      night.engine.step(1);
      for (const side of ["left", "right"] as const) {
        const more = (world.hands as unknown as { more: HandsMore }).more[side];
        if (more.blocked) tally[side].blocked++;
        if (more.blockedBy) tally[side].rows++;
        tally[side].lag = Math.max(tally[side].lag, more.lag);
        if (world.hands[side].holds !== null) tally[side].holds++;
        tally[side].low = Math.min(tally[side].low, more.real.p[1] - feltY);
        tally[side].up = Math.max(tally[side].up, world.hands[side].wrist.p[1] - more.real.p[1]);
      }
    }
    for (const side of ["left", "right"] as const) {
      const t = tally[side];
      console.log(`[held-back-by] autoplay, night.first seed 2, ${side}: blocked on ${t.blocked} of ${TICKS} ticks, a row on ${t.rows}; the clay wrist at most ${(t.lag * 1000).toFixed(1)} mm from the source's, at most ${(t.up * 1000).toFixed(1)} mm over it; the source's wrist at the least ${(t.low * 1000).toFixed(1)} mm over the felt; holds a thing on ${t.holds} ticks`);
      expect(t.rows, `${side}: rows by a man in an autoplayed night`).toBe(0);
      expect(t.lag, `${side}: the clay wrist from the source's`).toBeLessThanOrEqual(REST_LAG_M);
    }
  });
});

// WHERE THE POT'S STACKS ARE LAID (the lead's B5086 (3), B5105 (4) and B5126 (2), Dec 9, 2026). The bars of ONE
// trial, written before it is built. Read from the WORLD alone (no drawing): `night.first` played to its end by
// the made-up player on seeds 2, 1987 and 3, the sound's list read first as the page reads it.
//
// What T shows, MEASURED on a copy of the approved picture (scale bar 285 px = 500 mm, the pale disc 245.6 mm
// across): the pot is four banded stacks, their bands' middles 53.3, 59.1, 63.5 and 76.9 mm from the disc's
// middle, and three rolls. The key's 9 is "The pot (rolls, banded stacks, loose bills)". Whether the four lie in
// one layer cannot be read from above: their outlines overlap.
// What the game lays at the antes (MEASURED, 26d2d379, four hands of each seed): four banded stacks 0.0, 18.0,
// 25.5 and 31.2 mm from the middle in three layers (undersides 0, 6, 6 and 12 mm over the felt).
//
//   (1) B5126 (2), the lead's row: no stack is given a place under a stack already at rest whose outline
//       overlaps its own. 0 such. A stack is GIVEN a place on the tick it becomes the pot's with a way to go;
//       the stacks "already at rest" are the pot's stacks at rest on that tick; it is UNDER one of them when,
//       at rest itself, its top is not over that stack's underside (to 0.05 mm) and the two outlines overlap in
//       plan by over 0.05 mm, that stack still lying where it lay.
//   (2) While the pot holds the antes alone (read on the last tick before the hand's first bet with every ante
//       at rest): they lie in ONE layer (no underside over 0.05 mm above the lowest), no two share space
//       (0 pairs, to 0.05 mm), and each middle is 50 to 80 mm from the disc's middle. The turns are not barred.
//       One layer and no sharing are asked because a flat stack that lies over another's corner in this game
//       either shares its space or hangs flat in the air.
//   (3) What is seen on the tick an ante lands and on the tick of the first bet: nothing of the antes that lie.
//       From the tick an ante comes to rest to the tick the pot is taken it does not change its place or its
//       turn (1e-9), and every ante is a stack on every tick (no bill and no roll is made of one, or back).
// The lead's B5137 (3), Dec 9, 2026, three rows more, each seen red or read on 26d2d379 before the build:
//   (4) no pot stack at rest changes its place while it lies, before the pot is taken: 0. (The world lifts a
//       stack at rest in one tick when a later one is laid under its middle: 21, 64 and 50 times a night.)
//   (5) the heap's layers at its fullest (the tick the most stacks lie in the pot, all at rest) are no more
//       than today's 12 (12, 12 and 9 on 26d2d379: this row is green there and is the bar the build keeps).
//   (6) the pairs of pot stacks at rest that share space at the heap's fullest: 0 (27, 26 and 23).
// What is NOT held here: how a stack is drawn on its way (tests/table.touchlate, tests/table.loosesteps); the
// player's own money taken where it lies past the line (it is given no place: counted and printed).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, World } from "../src/core/world";
import { kindOf, yawOf } from "../src/scenes/table/kinds";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [2, 1987, 3] as const;
const FLOOR_M = 0.00005;
const SIZE = kindOf("stack").size;
const HL = SIZE[0] / 2;
const HT = SIZE[1] / 2;
const HW = SIZE[2] / 2;
const ANTE_NEAREST_M = 0.05;
const ANTE_FURTHEST_M = 0.08;

type At = { id: string; x: number; y: number; z: number; yaw: number };
type Read = {
  ticks: number;
  given: number;
  under: number;
  underWorst: string;
  whereItLay: number;
  hands: number;
  layers: number;
  layersAt: string;
  sharing: number;
  sharingAt: string;
  offRing: number;
  offRingAt: string;
  moved: number;
  movedAt: string;
  notStacks: number;
  lifted: number;
  liftedMost: string;
  most: number;
  mostLayers: number;
  mostSharing: number;
};

/** How far two lying stacks' outlines overlap in plan (the least of the four axes); over 0 when they do. */
const overlap = (a: At, b: At): number => {
  const ac = Math.cos(a.yaw);
  const as = Math.sin(a.yaw);
  const bc = Math.cos(b.yaw);
  const bs = Math.sin(b.yaw);
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const c = Math.abs(ac * bc + as * bs);
  const s = Math.abs(ac * bs - as * bc);
  const along = HL * c + HW * s;
  const across = HL * s + HW * c;
  return Math.min(HL + along - Math.abs(dx * ac - dz * as), HW + across - Math.abs(dx * as + dz * ac), HL + along - Math.abs(dx * bc - dz * bs), HW + across - Math.abs(dx * bs + dz * bc));
};
const share = (a: At, b: At): boolean => overlap(a, b) > FLOOR_M && 2 * HT - Math.abs(a.y - b.y) > FLOOR_M;
const atOf = (t: Thing): At => ({ id: t.id, x: t.p[0], y: t.p[1], z: t.p[2], yaw: yawOf(t.q) });
const inPot = (t: Thing): boolean => (t.kind === "stack" || t.kind === "roll" || t.kind === "bill") && !!t.data && t.data.spot === "pot";
const atRest = (t: Thing): boolean => t.data.path !== true && t.where === "table" && t.heldBy === null;
const mm = (v: number): string => (v * 1000).toFixed(2);

const reads = new Map<number, Promise<Read>>();
const readOf = (seed: number): Promise<Read> => {
  let r = reads.get(seed);
  if (!r) {
    r = play(seed);
    reads.set(seed, r);
  }
  return r;
};

const play = async (seed: number): Promise<Read> => {
  await readTheList();
  const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world: World = n.engine.world;
  const out: Read = { ticks: 0, given: 0, under: 0, underWorst: "none", whereItLay: 0, hands: 0, layers: 0, layersAt: "none", sharing: 0, sharingAt: "none", offRing: 0, offRingAt: "none", moved: 0, movedAt: "none", notStacks: 0, lifted: 0, liftedMost: "none", most: 0, mostLayers: 0, mostSharing: 0 };
  // a stack of the pot's that has not come to rest yet: the pot's stacks at rest on the tick it was given its place
  const coming = new Map<string, At[]>();
  const known = new Set<string>();
  let anteStacks = 0;
  let betSeen = false;
  let handRead = false;
  // every ante of the hand, where it first came to rest
  const antes = new Map<string, At>();
  // the antes as they lay on the last tick they were alone and all at rest
  let alone: At[] | null = null;
  // every pot stack at rest, where it lay on the tick before
  const lay = new Map<string, At>();
  let worstDeep = 0;
  let liftMost = 0;
  const readAntes = (list: At[], tick: number) => {
    out.hands += 1;
    const low = Math.min(...list.map((a) => a.y));
    const high = Math.max(...list.map((a) => a.y));
    if (high - low > FLOOR_M) {
      out.layers += 1;
      if (out.layersAt === "none") out.layersAt = `tick ${tick}: the highest ante's underside ${mm(high - low)} mm over the lowest's`;
    }
    let pairs = 0;
    for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) if (share(list[a], list[b])) pairs += 1;
    if (pairs > 0) {
      out.sharing += pairs;
      if (out.sharingAt === "none") out.sharingAt = `tick ${tick}: ${pairs} pairs of antes share space`;
    }
    for (const a of list) {
      const far = Math.sqrt(a.x * a.x + a.z * a.z);
      if (far < ANTE_NEAREST_M || far > ANTE_FURTHEST_M) {
        out.offRing += 1;
        if (out.offRingAt === "none") out.offRingAt = `tick ${tick}: ${a.id} lies ${mm(far)} mm from the disc's middle`;
      }
    }
  };
  for (let i = 0; i < 400000 && !world.game.over; i++) {
    n.engine.step(1);
    out.ticks += 1;
    const tick = world.tick;
    const betBefore = betSeen;
    for (const e of world.game.happenings) {
      if (e.kind === "ante_paid") anteStacks += e.stacks;
      else if (e.kind === "move" && e.move !== "fold" && e.stacks > 0) betSeen = true;
    }
    const pot = (world.things.list as Thing[]).filter(inPot);
    if (!handRead && alone && ((betSeen && !betBefore) || pot.length === 0)) {
      handRead = true;
      readAntes(alone, tick - 1);
    }
    if (pot.length === 0) {
      anteStacks = 0;
      betSeen = false;
      handRead = false;
      alone = null;
      antes.clear();
      lay.clear();
      coming.clear();
      known.clear();
      continue;
    }
    const lying = pot.filter(atRest);
    for (const t of pot) {
      if (!atRest(t) || t.kind !== "stack") {
        lay.delete(t.id);
        continue;
      }
      const was = lay.get(t.id);
      const now = atOf(t);
      if (was) {
        const went = Math.hypot(now.x - was.x, now.y - was.y, now.z - was.z);
        if (went > 1e-9) {
          out.lifted += 1;
          if (went > liftMost) {
            liftMost = went;
            out.liftedMost = `tick ${tick}: ${t.id} at rest went ${mm(went)} mm in the tick (${mm(now.y - was.y)} mm up)`;
          }
        }
      }
      lay.set(t.id, now);
    }
    for (const t of pot) {
      if (known.has(t.id)) continue;
      known.add(t.id);
      if (t.kind !== "stack") continue;
      if (atRest(t)) out.whereItLay += 1;
      else {
        out.given += 1;
        coming.set(
          t.id,
          lying.filter((o) => o !== t && o.kind === "stack").map(atOf),
        );
      }
    }
    for (const id of [...known]) {
      if (!pot.some((t) => t.id === id)) {
        known.delete(id);
        coming.delete(id);
      }
    }
    for (const t of lying) {
      const before = coming.get(t.id);
      if (!before) continue;
      coming.delete(t.id);
      const mine = atOf(t);
      let worst = "";
      let deep = 0;
      for (const b of before) {
        const now = pot.find((o) => o.id === b.id);
        if (!now || !atRest(now) || Math.abs(now.p[0] - b.x) > 1e-9 || Math.abs(now.p[1] - b.y) > 1e-9 || Math.abs(now.p[2] - b.z) > 1e-9) continue;
        const over = overlap(mine, b);
        if (!(over > FLOOR_M)) continue;
        if (mine.y + HT > b.y - HT + FLOOR_M) continue;
        const up = b.y - mine.y;
        if (up > deep) {
          deep = up;
          worst = `tick ${tick}: ${t.id} laid ${mm(up)} mm under ${b.id}, their outlines ${mm(over)} mm in one another in plan`;
        }
      }
      if (deep > 0) {
        out.under += 1;
        if (deep > worstDeep) {
          worstDeep = deep;
          out.underWorst = worst;
        }
      }
    }
    // the antes: each from the tick it first lies; all of them on the last tick they are alone and at rest
    if (!betSeen && anteStacks > 0) {
      for (const t of lying) if (!antes.has(t.id)) antes.set(t.id, atOf(t));
      if (pot.length === anteStacks && lying.length === pot.length) alone = pot.map(atOf);
    }
    for (const a of antes.values()) {
      const t = pot.find((o) => o.id === a.id);
      if (!t) continue;
      if (t.kind !== "stack") {
        out.notStacks += 1;
        continue;
      }
      if (!atRest(t)) continue; // the pot is taken: it is on its way to a winner
      if (Math.abs(t.p[0] - a.x) > 1e-9 || Math.abs(t.p[1] - a.y) > 1e-9 || Math.abs(t.p[2] - a.z) > 1e-9 || Math.abs(yawOf(t.q) - a.yaw) > 1e-9) {
        out.moved += 1;
        if (out.movedAt === "none") out.movedAt = `tick ${tick}: ${a.id} at rest ${mm(Math.hypot(t.p[0] - a.x, t.p[1] - a.y, t.p[2] - a.z))} mm from where it came to rest as an ante`;
        a.x = t.p[0];
        a.y = t.p[1];
        a.z = t.p[2];
        a.yaw = yawOf(t.q);
      }
    }
    if (lying.length > out.most && lying.length === pot.length) {
      out.most = lying.length;
      const all = lying.filter((t) => t.kind === "stack").map(atOf);
      const low = Math.min(...all.map((a) => a.y));
      out.mostLayers = Math.round((Math.max(...all.map((a) => a.y)) - low) / (2 * HT)) + 1;
      let pairs = 0;
      for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) if (share(all[a], all[b])) pairs += 1;
      out.mostSharing = pairs;
    }
  }
  console.info(
    `MEASURED the world alone, night.first to its end, seed ${seed}, ${out.ticks} ticks: ${out.given} stacks given a place in the pot (${out.whereItLay} more became the pot's where they lay); (1) given a place under a stack already at rest whose outline overlaps its own: ${out.under} (the deepest: ${out.underWorst}); (2) ${out.hands} hands read with the antes alone and at rest on the last tick before the first bet: in more than one layer ${out.layers} (${out.layersAt}), pairs of antes sharing space ${out.sharing} (${out.sharingAt}), antes not 50 to 80 mm from the disc's middle ${out.offRing} (${out.offRingAt}); (3) times an ante at rest changed place or turn before the pot was taken ${out.moved} (${out.movedAt}), ticks an ante was no stack ${out.notStacks}. (4), (5), (6): times any pot stack at rest changed its place while it lay ${out.lifted} (the furthest: ${out.liftedMost}); the most stacks in the pot at rest at once ${out.most}, then ${out.mostLayers} layers and ${out.mostSharing} pairs sharing space.`,
  );
  return out;
};

describe("where the pot's stacks are laid (B5086 (3), B5105 (4), B5126 (2), B5137 (3))", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}, the whole night: (1) no stack is given a place under a stack already at rest whose outline overlaps its own`, async () => {
      const r = await readOf(seed);
      expect(r.given).toBeGreaterThan(20);
      expect(r.under, r.underWorst).toBe(0);
    }, 600000);
    it(`seed ${seed}, the whole night: (2) the antes alone lie in one layer, no two sharing space, each 50 to 80 mm from the disc's middle`, async () => {
      const r = await readOf(seed);
      expect(r.hands).toBeGreaterThan(3);
      expect(r.layers, r.layersAt).toBe(0);
      expect(r.sharing, r.sharingAt).toBe(0);
      expect(r.offRing, r.offRingAt).toBe(0);
    }, 600000);
    it(`seed ${seed}, the whole night: (3) no ante changes its place or its turn once it lies, before the pot is taken, and each is a stack on every tick`, async () => {
      const r = await readOf(seed);
      expect(r.hands).toBeGreaterThan(3);
      expect(r.moved, r.movedAt).toBe(0);
      expect(r.notStacks).toBe(0);
    }, 600000);
    it(`seed ${seed}, the whole night: (4) no pot stack at rest changes its place while it lies, before the pot is taken`, async () => {
      const r = await readOf(seed);
      expect(r.given).toBeGreaterThan(20);
      expect(r.lifted, r.liftedMost).toBe(0);
    }, 600000);
    it(`seed ${seed}, the whole night: (5) the heap at its fullest lies in no more than 12 layers`, async () => {
      const r = await readOf(seed);
      expect(r.most).toBeGreaterThan(20);
      expect(r.mostLayers, `${r.most} stacks in the pot at rest`).toBeLessThanOrEqual(12);
    }, 600000);
    it(`seed ${seed}, the whole night: (6) at the heap's fullest no two pot stacks at rest share space`, async () => {
      const r = await readOf(seed);
      expect(r.most).toBeGreaterThan(20);
      expect(r.mostSharing, `${r.most} stacks in the pot at rest`).toBe(0);
    }, 600000);
  }
});

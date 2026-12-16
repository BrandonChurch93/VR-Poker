// NO PILE OR STACK STANDS IN ANOTHER, AND NO BANDED STACK RESTS IN THE AIR (the lead's B8025 item 4 (i), (ii)).
// The two test nights (`night.first` and `night.later`) are stepped tick by tick with the made-up player, the
// world alone (nothing drawn). On every tick every banded stack that lies at rest on the table (not in a hand,
// not on a way) is read against every other one:
//   - IN ONE ANOTHER: two stacks whose heights share more than HEIGHT_SHARED_M and whose outlines from above
//     share more than AREA_SHARED_M2;
//   - IN THE AIR: a stack whose underside is more than AIR_M over the felt and over every flat thing at rest
//     whose outline shares more than AREA_SHARED_M2 with its own;
//   - HALF IN THE AIR: a stack off the felt of whose outline less than CARRIED_SHARE lies on the flat things
//     right under it (their tops within AIR_M of its underside): it rests on a corner or an edge of a heap.
// Asserted by ticks and counts; seconds are printed as measures. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type Thing, type World } from "../src/core/world";
import { SEAT_NAMES, setPictureT } from "../src/scenes/table";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { kindOf, qLying, yawOf as yawOfQ } from "../src/scenes/table/kinds";
import { LINE, ROWS, TABLE, rowPlace } from "../src/scenes/table/layout";
import { makeMoney, pilesApart } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

type Flat = [number, number];
const HEIGHT_SHARED_M = 0.0005;
const AREA_SHARED_M2 = 4e-6;
const AIR_M = 0.0005;
const CARRIED_SHARE = 0.5;
const NIGHTS: readonly { preset: string; seed: number }[] = [
  { preset: "night.first", seed: 2 },
  { preset: "night.later", seed: 1987 },
  // A stack slid back from under three (potTo chose it by its id): they lay on over the gap, tick 48064 on.
  { preset: "night.first", seed: 5 },
  // Donnie held 80 stacks, 40 to a pile, 240 mm (before the reserve piles of layout.ts, RESERVE).
  { preset: "night.first", seed: 9 },
];
/** The most stacks one pile may hold at rest in these nights: 150 mm of stacks (before the reserve piles: 40 stacks, 240 mm). */
const PILE_MOST = 25;

/** The area two convex outlines share, m2 (the first cut by each edge of the second). */
const shared = (a: readonly Flat[], b: readonly Flat[]): number => {
  let sign = 0;
  for (let i = 0; i < b.length; i++) {
    const p = b[i]!, q = b[(i + 1) % b.length]!, r = b[(i + 2) % b.length]!;
    sign += (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]);
  }
  const s = sign >= 0 ? 1 : -1;
  let poly: Flat[] = a.map((c) => [c[0], c[1]] as Flat);
  for (let i = 0; i < b.length && poly.length > 0; i++) {
    const p = b[i]!, q = b[(i + 1) % b.length]!;
    const side = (c: Flat): number => s * ((q[0] - p[0]) * (c[1] - p[1]) - (q[1] - p[1]) * (c[0] - p[0]));
    const out: Flat[] = [];
    for (let k = 0; k < poly.length; k++) {
      const c = poly[k]!, d = poly[(k + 1) % poly.length]!;
      const sc = side(c), sd = side(d);
      if (sc >= 0) out.push(c);
      if (sc >= 0 !== sd >= 0) {
        const u = sc / (sc - sd);
        out.push([c[0] + (d[0] - c[0]) * u, c[1] + (d[1] - c[1]) * u]);
      }
    }
    poly = out;
  }
  let area = 0;
  for (let k = 0; k < poly.length; k++) {
    const c = poly[k]!, d = poly[(k + 1) % poly.length]!;
    area += c[0] * d[1] - d[0] * c[1];
  }
  return Math.abs(area) / 2;
};

const atRest = (t: Thing): boolean => t.where === "table" && t.heldBy === null && t.data.path !== true;
const flat = (t: Thing): boolean => {
  try {
    return kindOf(t.kind).flat === true;
  } catch {
    return false;
  }
};
const whose = (t: Thing): string => (t.data.spot === "pot" ? "pot" : `${t.owner ?? "none"}'s`);

interface Read {
  ticks: number;
  inPairs: Map<string, { ticks: number; first: number; mm2: number; kind: string }>;
  inAir: Map<string, { ticks: number; first: number; mm: number; kind: string }>;
  halfAir: Map<string, { ticks: number; first: number; share: number; kind: string }>;
  manTicks: number;
  seconds: number;
  /** The most stacks at rest in one pile of one seat, which pile, and the most on the reserve piles. */
  most: number;
  mostOf: string;
  reserve: number;
}

const readNight = async (preset: string, seed: number): Promise<Read> => {
  const t0 = Date.now();
  const n = startNight({ preset, seed, mode: "capture", autoplay: true });
  const world: World = n.engine.world;
  const r: Read = { ticks: 0, inPairs: new Map(), inAir: new Map(), halfAir: new Map(), manTicks: 0, seconds: 0, most: 0, mostOf: "", reserve: 0 };
  const half = kindOf("stack").size[1] / 2;
  const STACK_SIZE = kindOf("stack").size;
  for (let i = 0; i < 400000 && !world.game.over; i++) {
    n.engine.step(1);
    r.ticks += 1;
    const flats = world.things.list.filter((t) => t && atRest(t) && flat(t));
    const stacks = flats.filter((t) => t.kind === "stack");
    for (const t of world.things.list) if (t.kind === "stack" && t.where === "man") r.manTicks += 1;
    if (stacks.length === 0) continue;
    if (r.ticks % 20 === 0) {
      const piles = new Map<string, number>();
      let onReserve = 0;
      for (const s of stacks) {
        if (s.data.spot !== "pile" || typeof s.owner !== "string") continue;
        const k = `${s.owner}'s pile ${String(s.data.pile)}`;
        piles.set(k, (piles.get(k) ?? 0) + 1);
        if (Number(s.data.pile) >= 2) onReserve += 1;
      }
      for (const [k, v] of piles) if (v > r.most) { r.most = v; r.mostOf = `${k} at tick ${world.tick}`; }
      r.reserve = Math.max(r.reserve, onReserve);
    }
    const outline = new Map<Thing, Flat[]>();
    const of = (t: Thing): Flat[] => {
      let o = outline.get(t);
      if (!o) outline.set(t, (o = footprintOf(t).map((c) => [c[0], c[1]] as Flat)));
      return o;
    };
    for (let a = 0; a < stacks.length; a++) {
      const s = stacks[a]!;
      // in one another
      for (let b = a + 1; b < stacks.length; b++) {
        const o = stacks[b]!;
        if (Math.abs(s.p[1] - o.p[1]) > 2 * half - HEIGHT_SHARED_M) continue;
        if (Math.hypot(s.p[0] - o.p[0], s.p[2] - o.p[2]) > 0.16) continue;
        const area = shared(of(s), of(o));
        if (area <= AREA_SHARED_M2) continue;
        const key = `${s.id} in ${o.id}`;
        const was = r.inPairs.get(key);
        if (was) { was.ticks += 1; was.mm2 = Math.max(was.mm2, area * 1e6); }
        else r.inPairs.set(key, { ticks: 1, first: world.tick, mm2: area * 1e6, kind: whose(s) !== whose(o) ? `${whose(s)} and ${whose(o)}` : whose(s) === "pot" ? "pot two" : s.data.pile === o.data.pile ? `${whose(s)} two of one pile` : `${whose(s)} two piles` });
      }
      // in the air
      const under = s.p[1] - half;
      // What it lies on with nothing under it: the felt, or the rail's top for a reserve pile (wholly on the rail, the row above).
      const groundY = TABLE.feltY + (Math.hypot(s.p[0], s.p[2]) > TABLE.feltRadius ? TABLE.railRise : 0);
      let top = groundY;
      let carried = 0;
      for (const g of flats) {
        if (g === s || Math.hypot(s.p[0] - g.p[0], s.p[2] - g.p[2]) > 0.2) continue;
        const gTop = g.p[1] + kindOf(g.kind).size[1] / 2;
        if (gTop <= groundY || gTop > under + HEIGHT_SHARED_M) continue;
        const area = shared(of(s), of(g));
        if (area > AREA_SHARED_M2 && gTop > top) top = gTop;
        if (Math.abs(gTop - under) <= AIR_M) carried += area;
      }
      const share = under - groundY <= AIR_M ? 1 : Math.min(1, carried / (STACK_SIZE[0] * STACK_SIZE[2]));
      if (share < CARRIED_SHARE) {
        const was = r.halfAir.get(s.id);
        if (was) { was.ticks += 1; was.share = Math.min(was.share, share); }
        else r.halfAir.set(s.id, { ticks: 1, first: world.tick, share, kind: whose(s) });
      }
      if (under - top > AIR_M) {
        const was = r.inAir.get(s.id);
        if (was) { was.ticks += 1; was.mm = Math.max(was.mm, (under - top) * 1000); }
        else r.inAir.set(s.id, { ticks: 1, first: world.tick, mm: (under - top) * 1000, kind: whose(s) });
      }
    }
  }
  r.seconds = (Date.now() - t0) / 1000;
  return r;
};

const told = (name: string, r: Read): string => {
  const kinds = new Map<string, { pairs: number; ticks: number; mm2: number }>();
  for (const v of r.inPairs.values()) {
    const k = kinds.get(v.kind) ?? { pairs: 0, ticks: 0, mm2: 0 };
    k.pairs += 1; k.ticks += v.ticks; k.mm2 = Math.max(k.mm2, v.mm2);
    kinds.set(v.kind, k);
  }
  const air = new Map<string, { n: number; ticks: number; mm: number }>();
  for (const v of r.inAir.values()) {
    const k = air.get(v.kind) ?? { n: 0, ticks: 0, mm: 0 };
    k.n += 1; k.ticks += v.ticks; k.mm = Math.max(k.mm, v.mm);
    air.set(v.kind, k);
  }
  const lines = [`[piles apart] ${name}: ${r.ticks} ticks, ${r.seconds.toFixed(1)} s (a measure); in one another ${r.inPairs.size} pairs; in the air ${r.inAir.size} stacks; half in the air ${r.halfAir.size} stacks; stack-ticks where "man" ${r.manTicks}`];
  lines.push(`  the most stacks at rest in one pile: ${r.most} (${r.mostOf}), ${(r.most * 6).toFixed(0)} mm; the most on reserve piles at once: ${r.reserve}`);
  for (const [k, v] of [...kinds].sort()) lines.push(`  in one another, ${k}: ${v.pairs} pairs, ${v.ticks} pair-ticks, most ${v.mm2.toFixed(0)} mm2`);
  for (const [k, v] of [...air].sort()) lines.push(`  in the air, ${k}: ${v.n} stacks, ${v.ticks} stack-ticks, most ${v.mm.toFixed(1)} mm`);
  const thin = [...r.halfAir.values()];
  if (thin.length) lines.push(`  half in the air: ${thin.length} stacks (${thin.filter((v) => v.kind === "pot").length} of the pot), ${thin.reduce((a, v) => a + v.ticks, 0)} stack-ticks, the least carried ${(Math.min(...thin.map((v) => v.share)) * 100).toFixed(0)} in 100; first ${[...r.halfAir].sort((a, b) => a[1].first - b[1].first).slice(0, 4).map(([k, v]) => `${k} @${v.first} x${v.ticks} ${(v.share * 100).toFixed(0)}`).join("; ")}`);
  const firstPairs = [...r.inPairs].sort((a, b) => a[1].first - b[1].first).slice(0, 6).map(([k, v]) => `${k} @${v.first} x${v.ticks} ${v.mm2.toFixed(0)}mm2`);
  const firstAir = [...r.inAir].sort((a, b) => a[1].first - b[1].first).slice(0, 6).map(([k, v]) => `${k} @${v.first} x${v.ticks} ${v.mm.toFixed(1)}mm`);
  if (firstPairs.length) lines.push(`  first pairs: ${firstPairs.join("; ")}`);
  if (firstAir.length) lines.push(`  first in the air: ${firstAir.join("; ")}`);
  return lines.join("\n");
};

/** The least room, metres: a seat's piles to one another and to all else on the table. */
const PILES_APART_M = 0.003;
const CLEAR_M = 0.002;
/** As many more stacks as this are laid at each seat on T's lay, so the scatter of many is read. */
const MORE = 120;

describe("a seat's two piles lie apart and clear of what else T lays (B8025 4 i)", () => {
  it(`T's lay with ${MORE} more stacks at each seat: its piles are ${PILES_APART_M * 1000} mm or more apart, and every stack is ${CLEAR_M * 1000} mm or more from the felt's edge and from every other thing and row`, () => {
    const lines: string[] = [];
    for (const seat of SEAT_NAMES) {
      const world = emptyWorld(config, config.seed);
      setPictureT(world.things);
      makeMoney(world.things, seat, MORE, 0);
      const list = world.things.list.filter((t) => t.where === "table");
      const mine = list.filter((t) => t.kind === "stack" && t.owner === seat);
      const card = list.find((t) => t.kind === "card")!;
      const rows: { id: string; o: Flat[] }[] = [];
      for (const man of SEAT_NAMES) for (let slot = 0; slot < 5; slot++) {
        const at = rowPlace(man, slot);
        rows.push({ id: `row.${man}`, o: footprintOf({ ...card, p: [at[0], TABLE.feltY, at[1]], q: qLying(ROWS[man].yaw) } as Thing) as Flat[] });
      }
      let own = Infinity, edge = Infinity, line = Infinity, rail = Infinity, reserve = 0;
      const MIDDLE: Flat[] = [[1e-5, 1e-5], [1e-5, -1e-5], [-1e-5, -1e-5], [-1e-5, 1e-5]];
      const high = new Map<number, number>();
      for (const s of mine) high.set(Number(s.data.pile), (high.get(Number(s.data.pile)) ?? 0) + 1);
      const gaps = new Map<string, number>();
      for (const s of mine) {
        const o = footprintOf(s);
        if (Number(s.data.pile) >= 2) {
          // A RESERVE PILE lies on the rail (layout.ts, RESERVE; the lead's B8045): the whole of it, CLEAR_M inside both of the rail's edges.
          reserve += 1;
          rail = Math.min(rail, gapBetween(o, MIDDLE) - TABLE.feltRadius, ...o.map((c) => TABLE.radius - Math.hypot(c[0], c[1])));
        } else for (const c of o) { edge = Math.min(edge, TABLE.feltRadius - Math.hypot(c[0], c[1])); line = Math.min(line, Math.hypot(c[0], c[1]) - LINE.radius); }
        for (const g of list) {
          if (g === s) continue;
          if (g.kind === "stack" && g.owner === seat) { if (g.data.pile !== s.data.pile) own = Math.min(own, gapBetween(o, footprintOf(g))); continue; }
          const id = g.kind === "card" ? `cards (${String(g.data.spot ?? "")})` : g.id;
          gaps.set(id, Math.min(gaps.get(id) ?? Infinity, gapBetween(o, footprintOf(g))));
        }
        for (const r of rows) gaps.set(r.id, Math.min(gaps.get(r.id) ?? Infinity, gapBetween(o, r.o)));
      }
      const near = [...gaps].sort((a, b) => a[1] - b[1]);
      lines.push(`[piles apart] ${seat}: ${mine.length} stacks; spots' outlines ${(pilesApart(seat).gapM * 1000).toFixed(1)} mm apart; piles ${(own * 1000).toFixed(1)}; felt's edge ${(edge * 1000).toFixed(1)}; the line ${(line * 1000).toFixed(1)}; nearest ${near.slice(0, 4).map(([k, v]) => `${k} ${(v * 1000).toFixed(1)}`).join(", ")}`);
      lines.push(`[piles apart] ${seat}: stacks to a pile ${[...high].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}: ${v}`).join(", ")}; on its reserve piles ${reserve}, the rail's edges ${(rail * 1000).toFixed(1)} mm`);
      // No stack is put away and none refused: every one made lies in a pile, and with ${MORE} more the four piles are within one stack of one another.
      expect([...high.values()].reduce((a, b) => a + b, 0)).toBe(mine.length);
      expect(high.size, `${seat}: piles laid on`).toBe(4);
      expect(Math.max(...high.values()) - Math.min(...high.values()), `${seat}: the piles' heights`).toBeLessThanOrEqual(1);
      expect(rail, `${seat}: a reserve pile on the rail`).toBeGreaterThanOrEqual(CLEAR_M);
      expect(own, `${seat}: the two piles`).toBeGreaterThanOrEqual(PILES_APART_M);
      expect(edge, `${seat}: the felt's edge`).toBeGreaterThanOrEqual(CLEAR_M);
      expect(line, `${seat}: the line`).toBeGreaterThanOrEqual(CLEAR_M);
      expect(near[0]![1], `${seat}: ${near[0]![0]}`).toBeGreaterThanOrEqual(CLEAR_M);
    }
    console.log(lines.join("\n"));
  });

  // A ROLL IS A BOX FROM ABOVE (Dec 15, 2026): it lies on its side, 66 mm long and 54 across. `footprintOf`
  // gives a roll a round, which leaves its four corners out, so the row above passed with Donnie's second pile
  // 0.9 mm in his roll's corner (tests/table.audit read it: 2.9 mm). Each seat's roll is read here as its box.
  it(`T's lay with ${MORE} more stacks at each seat: its roll, read as the box it is from above, is ${CLEAR_M * 1000} mm or more from every stack of its two piles`, () => {
    const size = kindOf("roll").size;
    const lines: string[] = [];
    for (const seat of SEAT_NAMES) {
      const world = emptyWorld(config, config.seed);
      setPictureT(world.things);
      makeMoney(world.things, seat, MORE, 0);
      const list = world.things.list.filter((t) => t.where === "table");
      const roll = list.find((t) => t.kind === "roll" && t.owner === seat)!;
      expect(roll, `${seat}'s roll lies on the table`).toBeDefined();
      // lying along x as the layout lays it (its turn is 0 at every seat): the box's four corners
      expect(Math.abs(Math.sin(yawOfQ(roll.q))), `${seat}'s roll lies along x`).toBeLessThan(1e-6);
      const box: Flat[] = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([x, z]) => [roll.p[0] + (x! * size[0]) / 2, roll.p[2] + (z! * size[2]) / 2] as Flat);
      let least = Infinity;
      let n = 0;
      for (const s of list) {
        if (s.kind !== "stack" || s.owner !== seat) continue;
        n++;
        const o = footprintOf(s).map((c) => [c[0], c[1]] as Flat);
        least = Math.min(least, shared(o, box) > 0 ? 0 : gapBetween(o, box));
      }
      lines.push(`${seat}: ${n} stacks, the nearest ${(least * 1000).toFixed(1)} mm from the roll's box`);
      expect(least, `${seat}: a stack of its piles to its roll's box`).toBeGreaterThanOrEqual(CLEAR_M);
    }
    console.log(`[piles apart] the rolls as boxes: ${lines.join("; ")}`);
  });
});

describe("no pile or stack stands in another and no banded stack rests in the air (B8025 4 i, ii)", () => {
  for (const night of NIGHTS) {
    it(`${night.preset}, seed ${night.seed}, the world alone, every tick: 0 pairs of stacks at rest in one another, 0 stacks at rest in the air or half in the air, no pile over ${PILE_MOST} stacks`, async () => {
      await readTheList();
      const r = await readNight(night.preset, night.seed);
      console.log(told(`${night.preset} seed ${night.seed}`, r));
      expect(r.ticks).toBeGreaterThan(1000);
      expect({ inOneAnother: r.inPairs.size, inTheAir: r.inAir.size, halfInTheAir: r.halfAir.size }).toEqual({ inOneAnother: 0, inTheAir: 0, halfInTheAir: 0 });
      expect(r.most, `the most stacks in one pile (${r.mostOf})`).toBeLessThanOrEqual(PILE_MOST);
    }, 900_000);
  }
});

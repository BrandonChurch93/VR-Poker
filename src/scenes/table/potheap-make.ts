/**
 * THE MAKER OF THE HEAP'S ROW (pot-heap.json; the rules are at the head of potheap.ts).
 * By the pot's rule a piece lies over every piece its outline meets. MEASURED: a heap made piece by piece, each
 * the nearest the middle, is a tower (48 pieces on 46 and 47 levels); two side by side and the next two across
 * them is a tower of two a level (34 pieces on 17 levels); and the ring's felt holds FOUR lying stacks beside the
 * ranking card and no more (a stack is 134 mm long, the pot's reach 156 mm).
 * So the row is A FLOOR AND A HEAP ON IT. THE FLOOR is found as four stacks on the felt about the heap's middle,
 * each a quarter turn on from the last, each at its own distance and its own small turn (`floor`), opposite
 * quarters first; the first three (`stacks`) are the row's, clear of the keys' place, and the fourth quarter is
 * left to the keys (potheap.ts, `KEYS_PLACE`). So the first three of the pot (the men's antes) lie on the felt
 * and the fourth quarter is free for the keys, or for the
 * player's. The floor is MIRRORED (`mirrored`): the free quarter lies on the player's LEFT. MEASURED on the
 * money line's hands (seed 1987, tick 1700) with it on his right: his bet lay at (105, 5) mm and his left hand
 * crossed his body to it, tests/hands.upper-arm red on 12 ticks (1684 to 1687); mirrored it lies at (-115, 40)
 * and the file is green, tests/hands.betpile-men 0 pairs. THE HEAP is made LAYER by layer over it: a layer is up to `perLayer` pieces that meet none of their
 * own layer, each at a place and a turn of its own, each resting well on the layer under it. Of `tries` such
 * layers from the row's seed the one with the most pieces is kept and, of those, the one best carried.
 * Run: npx tsx pipeline/table/make_pot_heap.ts
 */
import { valueAt } from "../../core/random";
import { hyp2 } from "./hyp";
import { kindOf } from "./kinds";
import type { Flat } from "./layout";
import { HEAP, NO_KEYS_PLACE, apartBy, inHeapRoom, keysPlaceOutline, rankingCardOutline, restsOn, stackOutline, type HeapPiece } from "./potheap";

export const HEAP_MAKE = {
  /** The row's own seed (no night's). */
  seed: 8037,
  /** How many places the row has; the pot's next piece after them takes the first again, on top. */
  count: 48,
  /**
   * The floor: a stack lies `alongM` along its own length and `acrossM` across it from the heap's middle (each from,
   * to), turned at the most `turn` from its quarter; the quarters in the order they are laid, the floor mirrored
   * left for right where `mirrored`; the first `stacks` of the four are the row's; the four lie at
   * distances from the table's middle that differ by `stepM` at the least; tries for the four.
   */
  floor: { alongM: [0.033, 0.04] as readonly [number, number], acrossM: [0.061, 0.071] as readonly [number, number], turn: 0.05, order: [0, 2, 1, 3] as readonly number[], mirrored: true, stacks: 3, stepM: 0.003, tries: 200000 },
  /** The most pieces of one layer of the heap. */
  perLayer: 4,
  /** Layers tried for each layer of the heap, and places tried for each piece of a layer tried. */
  tries: 500,
  samples: 300,
  /** A place's middle lies no farther than this from the heap's middle. */
  spreadM: 0.1,
  /** Each piece of a layer of the heap has a turn of its own: this far from every other's of its layer, radians. */
  turnApart: 0.25,
} as const;

/** How far two lying stacks' turns are apart (a stack turned half round lies as it lay). */
export const turnsApart = (a: number, b: number): number => {
  const d = Math.abs(a - b) % Math.PI;
  return Math.min(d, Math.PI - d);
};

export const makeHeapPlaces = (): [number, number, number][] => {
  const height = kindOf("stack").size[1];
  const card = rankingCardOutline();
  const keys = keysPlaceOutline();
  const pieces: HeapPiece[] = [];
  const out: [number, number, number][] = [];
  const round = (v: number): number => Math.round(v * 1e5) / 1e5;
  const lay = (got: readonly HeapPiece[]): void => {
    for (const g of got) {
      if (out.length >= HEAP_MAKE.count) break;
      out.push([g.at[0], g.at[1], g.yaw]);
      pieces.push(g);
    }
  };
  // The floor: the first try whose four keep the room, lie apart, and lie at distances from the table's middle
  // that differ by `stepM` at the least; the row takes the first `stacks` of them.
  const f = HEAP_MAKE.floor;
  let floor: HeapPiece[] | null = null;
  for (let n = 0; n < f.tries && !floor; n++) {
    const got: HeapPiece[] = [];
    const from: number[] = [];
    for (let k = 0; k < 4; k++) {
      const quarter = (f.order[k]! * Math.PI) / 2;
      const along = f.alongM[0] + valueAt(HEAP_MAKE.seed, n * 4 + k, 21) * (f.alongM[1] - f.alongM[0]);
      const across = f.acrossM[0] + valueAt(HEAP_MAKE.seed, n * 4 + k, 22) * (f.acrossM[1] - f.acrossM[0]);
      const c = Math.cos(quarter);
      const s = Math.sin(quarter);
      const side = f.mirrored ? -1 : 1;
      const at: Flat = [round(HEAP.mid[0] + side * (along * c - across * s)), round(HEAP.mid[1] - along * s - across * c)];
      const yaw = round((((side * (quarter + (valueAt(HEAP_MAKE.seed, n * 4 + k, 23) * 2 - 1) * f.turn)) % Math.PI) + Math.PI) % Math.PI);
      const poly = stackOutline(at, yaw);
      if (!inHeapRoom(poly, at, card, k < f.stacks ? keys : NO_KEYS_PLACE)) break;
      if (got.some((g) => apartBy(poly, g.poly) < HEAP.gapM)) break;
      got.push({ poly, at, yaw, bottom: 0, top: height });
      from.push(hyp2(at[0], at[1]));
    }
    // (the fourth is tried with no room kept for the keys: it lies where their place is)
    if (got.length < 4) continue;
    from.sort((a, b) => a - b);
    if (from.some((v, i) => i > 0 && v - from[i - 1]! < f.stepM)) continue;
    floor = got.slice(0, f.stacks);
  }
  if (!floor) throw new Error("the heap's row: no floor of four found");
  lay(floor);
  for (let layer = 1; out.length < HEAP_MAKE.count; layer++) {
    const level = layer * height;
    let best: HeapPiece[] = [];
    let bestCarried = -1;
    for (let n = 0; n < HEAP_MAKE.tries; n++) {
      const got: HeapPiece[] = [];
      let carried = 0;
      for (let k = 0; k < HEAP_MAKE.perLayer; k++) {
        for (let j = 0; j < HEAP_MAKE.samples; j++) {
          const m = ((layer * HEAP_MAKE.tries + n) * HEAP_MAKE.perLayer + k) * HEAP_MAKE.samples + j;
          const from = HEAP_MAKE.spreadM * Math.sqrt(valueAt(HEAP_MAKE.seed, m, 31));
          const about = valueAt(HEAP_MAKE.seed, m, 32) * Math.PI * 2;
          // The file keeps five places after the point: a place is tried as the file will say it.
          const at: Flat = [round(HEAP.mid[0] + from * Math.cos(about)), round(HEAP.mid[1] + from * Math.sin(about))];
          const yaw = round(valueAt(HEAP_MAKE.seed, m, 33) * Math.PI);
          const poly = stackOutline(at, yaw);
          if (!inHeapRoom(poly, at, card, keys)) continue;
          if (got.some((g) => apartBy(poly, g.poly) < HEAP.gapM || turnsApart(yaw, g.yaw) < HEAP_MAKE.turnApart)) continue;
          const rests = restsOn(poly, at, pieces);
          if (!rests.ok || Math.abs(rests.bottom - level) > HEAP.sameM) continue;
          got.push({ poly, at, yaw, bottom: level, top: level + height });
          carried += rests.carried;
          break;
        }
      }
      if (got.length > best.length || (got.length === best.length && got.length > 0 && carried > bestCarried)) {
        best = got;
        bestCarried = carried;
      }
    }
    if (best.length === 0) throw new Error(`the heap's row: no place found for layer ${layer}`);
    lay(best);
  }
  return out;
};

/** The file's text as the maker writes it: one place a line, [x, z, turn], five places after the point. */
export const heapFileText = (places: readonly [number, number, number][]): string =>
  `{\n  "places": [\n${places.map((p) => `    [${p[0]}, ${p[1]}, ${p[2]}]`).join(",\n")}\n  ]\n}\n`;

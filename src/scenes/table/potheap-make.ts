/**
 * THE MAKER OF THE HEAP'S ROW (pot-heap.json; the rules are at the head of potheap.ts).
 * By the pot's rule a piece lies over every piece its outline meets, so a heap made piece by piece, each the
 * nearest the middle, is a tower: MEASURED so, 48 pieces came to 46 and 47 levels. The row is therefore made
 * LAYER by layer: a layer is up to `perLayer` pieces that meet none of their own layer, each at a place and a
 * turn of its own about the heap's middle, each resting well on the layer under it (the felt, for the first).
 * Of `tries` such layers from the row's seed the one with the most pieces is kept and, of those, the one whose
 * pieces lie nearest the heap's middle. So the first pieces lie on the felt at uneven distances and every
 * later layer lies across the one under it. Run: npx tsx pipeline/table/make_pot_heap.ts
 */
import { valueAt } from "../../core/random";
import { hyp2 } from "./hyp";
import { kindOf } from "./kinds";
import type { Flat } from "./layout";
import { HEAP, apartBy, inHeapRoom, keysPlaceOutline, rankingCardOutline, restsOn, stackOutline, type HeapPiece } from "./potheap";

export const HEAP_MAKE = {
  /** The row's own seed (no night's). */
  seed: 8037,
  /** How many places the row has; the pot's next piece after them takes the first again, on top. */
  count: 48,
  /** The most pieces of one layer. */
  perLayer: 4,
  /** Layers tried for each layer of the row, and places tried for each piece of a layer tried. */
  tries: 500,
  samples: 300,
  /** A place's middle lies no farther than this from the heap's middle. */
  spreadM: 0.1,
  /** Each piece of a layer has a turn of its own: this far from every other's of its layer, radians. */
  turnApart: 0.25,
} as const;

/** How far two lying stacks' turns are apart (a stack turned half round lies as it lay). */
const turnsApart = (a: number, b: number): number => {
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
  for (let layer = 0; out.length < HEAP_MAKE.count; layer++) {
    const level = layer * height;
    let best: HeapPiece[] = [];
    let bestFar = Infinity;
    for (let n = 0; n < HEAP_MAKE.tries; n++) {
      const got: HeapPiece[] = [];
      let far = 0;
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
          far += hyp2(at[0] - HEAP.mid[0], at[1] - HEAP.mid[1]);
          break;
        }
      }
      if (got.length > best.length || (got.length === best.length && got.length > 0 && far < bestFar)) {
        best = got;
        bestFar = far;
      }
    }
    if (best.length === 0) throw new Error(`the heap's row: no place found for layer ${layer}`);
    for (const g of best) {
      if (out.length >= HEAP_MAKE.count) break;
      out.push([g.at[0], g.at[1], g.yaw]);
      pieces.push(g);
    }
  }
  return out;
};

/** The file's text as the maker writes it: one place a line, [x, z, turn], five places after the point. */
export const heapFileText = (places: readonly [number, number, number][]): string =>
  `{\n  "places": [\n${places.map((p) => `    [${p[0]}, ${p[1]}, ${p[2]}]`).join(",\n")}\n  ]\n}\n`;

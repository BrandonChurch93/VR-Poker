// NO MAN'S STACK LIES INTO THE PLAYER'S PILE (the lead's B1806, 2, Dec 6, 2026: "the other men's stacks on his pile
// (31 pairs today): say whose mover lays them there, then row first (0 pairs of any man's stack into the player's
// pile on seeds 1987, 2, 5 and 9), then the mend").
//
// The made-up player plays hand.whole on the four seeds. Every 30 ticks, each stack of his that lies still past his
// line is read against every other stack that lies still: its outline from above (the port's flatHalf, turned as
// it lies) against the other's. A pair with a stack that is not his (by its name) and lies INTO_M or more into his
// is counted. WHOSE MOVER, MEASURED: the table's toPot sends each man's stack to potPlace(n) (src/scenes/table/
// money.ts), the n-th place of a loose heap about the centre, whatever lies there: the middle up to 93.5 mm from
// the centre, the outline up to 167.5 mm, where his line's ring is 160 mm. Read against the heap's own places with
// his stack turned 12 ways, his best place in the ring is 7.7 mm clear of the first 16 heap places, 0.8 mm of the
// first 24, and 9.1 mm INTO the first 32.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { rot } from "../src/hands/math";
import type { ThingShape } from "../src/hands/port";
import { tablePort } from "../src/hands/table-port";
import * as table from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
const EVERY = 30;
/** Two outlines this far into each other lie one on the other, metres. */
const INTO_M = 0.0005;
/** Two stacks whose middles are this near across the felt are a pile laid on purpose, metres. */
const PILE_M = 0.003;

type P2 = [number, number];
const rectOf = (o: ThingShape): P2[] => {
  const ax = rot(o.q, [1, 0, 0]);
  const az = rot(o.q, [0, 0, 1]);
  const hx = o.flatHalf?.[0] ?? o.radius;
  const hz = o.flatHalf?.[1] ?? o.halfLength ?? o.radius;
  return ([[1, 1], [1, -1], [-1, -1], [-1, 1]] as P2[]).map(([a, b]): P2 => [o.p[0] + a * hx * ax[0] + b * hz * az[0], o.p[2] + a * hx * ax[2] + b * hz * az[2]]);
};
/** How far two convex outlines lie into each other, metres (0 or less: apart by that much along the best axis). */
const into = (A: P2[], B: P2[]): number => {
  let least = Infinity;
  for (const P of [A, B])
    for (let i = 0; i < P.length; i++) {
      const a = P[i]!;
      const b = P[(i + 1) % P.length]!;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const n: P2 = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
      const span = (Q: P2[]): P2 => {
        let lo = Infinity;
        let hi = -Infinity;
        for (const q of Q) {
          const v = q[0] * n[0] + q[1] * n[1];
          lo = Math.min(lo, v);
          hi = Math.max(hi, v);
        }
        return [lo, hi];
      };
      const [a0, a1] = span(A);
      const [b0, b1] = span(B);
      least = Math.min(least, Math.min(a1, b1) - Math.max(a0, b0));
    }
  return least;
};
describe("no man's stack lies into the player's pile (the lead's B1806, 2)", () => {
  it(
    "on seeds 1987, 2, 5 and 9 no stack that is not his lies into a stack of his that lies past his line",
    { timeout: 600_000 },
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      const own: string[] = [];
      const others: string[] = [];
      for (const seed of SEEDS) {
        const night = startNight({ preset: "hand.whole", seed });
        const w = night.engine.world;
        let before = new Map<string, number[]>();
        const pairs = new Map<string, { t: number; mm: number }>();
        const piled = new Set<string>();
        let read = 0;
        for (let t = EVERY; t <= TICKS; t += EVERY) {
          night.engine.step(EVERY);
          const stacks = tablePort.all(w).filter((o) => o.kind === "stack" && o.where === "table");
          const still = stacks.filter((o) => {
            const p = before.get(o.id);
            return p !== undefined && Math.hypot(o.p[0] - p[0]!, o.p[1] - p[1]!, o.p[2] - p[2]!) < 1e-6;
          });
          before = new Map(stacks.map((o) => [o.id, [...o.p]]));
          for (const a of still) {
            if (!/^stack\.You\./.test(a.id) || !table.isPastLineOf("You", [a.p[0], a.p[2]])) continue;
            read++;
            for (const b of still) {
              if (b.id === a.id) continue;
              const mm = into(rectOf(a), rectOf(b)) * 1000;
              if (mm < INTO_M * 1000) continue;
              if (/^stack\.You\./.test(b.id) && Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) < PILE_M) {
                piled.add([a.id, b.id].sort().join("+"));
                continue;
              }
              const key = [a.id, b.id].sort().join(" on or under ");
              const was = pairs.get(key);
              if (!was || mm > was.mm) pairs.set(key, { t: was?.t ?? t, mm });
            }
          }
        }
        console.log(`[betpile-men] seed ${seed}: pairs of his laid as a pile (middles within ${PILE_M * 1000} mm): ${piled.size}`);
        expect(read, `seed ${seed}: readings of a stack of his lying past his line`).toBeGreaterThan(0);
        for (const [key, v] of pairs) (key.split(" on or under ").every((id) => /^stack\.You\./.test(id)) ? own : others).push(`seed ${seed} ${key}, ${v.mm.toFixed(1)} mm into each other, first read at tick ${v.t}`);
      }
      console.log(`[betpile-men] pairs of his own: ${own.length}${own.length ? `: ${own.join("; ")}` : ""}; pairs with another man's stack: ${others.length}${others.length ? `: ${others.join("; ")}` : ""}`);
      expect(others.length, `pairs of a stack of his past his line with a stack that is not his, lying into each other: ${others.slice(0, 6).join("; ")}`).toBe(0);
    },
  );
});

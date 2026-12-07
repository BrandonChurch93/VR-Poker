// HIS BET'S STACKS LIE BESIDE EACH OTHER PAST HIS LINE (the lead's B1776, 3, Dec 6, 2026: "Row first (no stack of a
// bet ends resting on another unless it is laid as a pile on purpose, seeds 5 and 9), then the spots spaced by the
// stack's own rectangle"). MEASURED before this row, a scratch merge with the table's 0f884438, seed 9: stack.You.13
// ended at (-0.050, 0.755, 0.053), one stack's height up, lying partly on stack.You.12 at (0, 0.749, 0.079); the
// script's spots past the line stood 50 mm apart for stacks 134 by 63 mm.
//
// How it is read, hand.whole on seeds 5 and 9 up to TICKS, every EVERY ticks: each stack of his that lies on the
// table past his line and has not moved since the reading before, its own rectangle as the port says it (flatHalf,
// turned as it lies) against the rectangle of every other stack on the table that has not moved either. Two that
// lie INTO_M or more into each other rest one on the other. A PILE LAID ON PURPOSE is two whose middles are
// within PILE_M of each other across the felt: those are let through and counted. A pair with another man's
// stack is printed and counted apart: his own pairs are the row's.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { rot } from "../src/hands/math";
import type { ThingShape } from "../src/hands/port";
import { tablePort } from "../src/hands/table-port";
import * as table from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [5, 9];
const TICKS = 7100;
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
describe("his bet's stacks lie beside each other past his line (the lead's B1776, 3)", () => {
  it(
    "on seeds 5 and 9 no stack of his that lies past his line rests on another stack of his, but in a pile laid on purpose",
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
        console.log(`[betspots] seed ${seed}: pairs of his laid as a pile (middles within ${PILE_M * 1000} mm): ${piled.size}`);
        expect(read, `seed ${seed}: readings of a stack of his lying past his line`).toBeGreaterThan(0);
        for (const [key, v] of pairs) (key.split(" on or under ").every((id) => /^stack\.You\./.test(id)) ? own : others).push(`seed ${seed} ${key}, ${v.mm.toFixed(1)} mm into each other, first read at tick ${v.t}`);
      }
      console.log(`[betspots] pairs of his own: ${own.length}${own.length ? `: ${own.join("; ")}` : ""}; pairs with another man's stack: ${others.length}${others.length ? `: ${others.join("; ")}` : ""}`);
      expect(own, "stacks of his past his line that rest on another stack of his").toEqual([]);
    },
  );
});

// HIS BET IS LAID AS ITS PLACE WAS SEARCHED (the lead's B5190, Dec 9, 2026: "ONE print of the script's searched turns
// and its laid turn on the line, bars to me, and ONE mend trial, red first"). MEASURED before this row, hand.whole,
// seeds 1987, 2, 5 and 9, 9300 ticks: the place of his bet past his line is searched with the stack's rectangle
// turned -10, 0, +10 and +20 degrees about how the stack lies in his piles (-1.9 to 13.2 degrees), 5 mm clear of
// every thing's outline at each; the stack is then laid turned as the laying hand is at that place, -19.9 or -19.8
// degrees at (110, 45) and (110, 40) mm: outside the searched turns on 7 first stacks of 7, by 8.0 to 23.0 degrees,
// and on 2 of the 7 (seed 1987 stack.You.12, seed 2 stack.You.13) 3.4 mm from stack.Vince.12.
//
// How it is read, every tick: a stack a hand of his takes from the table (the port: where "hand") and that then lies
// still STILL ticks inside the ring of his line with no stack under it within PILE_M is THE FIRST OF A PILE (the one a place is searched for). Its turn is
// that of its own x axis about the up axis, atan2(-x.z, x.x), read mod 180 degrees (a rectangle). (1) The turn it
// lies at is inside the turns the script says it searched for that stack at that place (betTurnsAt, from the stack
// as it last lay on the table before the hand took it). (2) Its rectangle as it lies (the port's flatHalf) is
// CLEAR_M or more from the outline of every thing that lay on the table within NEAR_M of the centre at the tick
// before the hand took it: the script's own BET_CLEAR_M, 5 mm.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { rot } from "../src/hands/math";
import { betTurnsAt } from "../src/hands/player-script";
import type { ThingShape } from "../src/hands/port";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
const STILL = 10;
const CLEAR_M = 0.005;
const NEAR_M = 0.45;
/** Two stacks whose middles are this near across the felt are a pile laid on purpose, metres (tests/hands.betspots). */
const PILE_M = 0.003;

type P2 = [number, number];
const deg = (r: number): number => (r * 180) / Math.PI;
/** An angle folded to -90..90 degrees: a rectangle turned half round is the same rectangle. */
const fold = (d: number): number => ((((d + 90) % 180) + 180) % 180) - 90;
const yawOf = (q: readonly number[]): number => {
  const x = rot(q as [number, number, number, number], [1, 0, 0]);
  return Math.atan2(-x[2], x[0]);
};
const rectOf = (o: ThingShape): P2[] => {
  const ax = rot(o.q, [1, 0, 0]);
  const az = rot(o.q, [0, 0, 1]);
  const hx = o.flatHalf?.[0] ?? o.radius;
  const hz = o.flatHalf?.[1] ?? o.halfLength ?? o.radius;
  return ([[1, 1], [1, -1], [-1, -1], [-1, 1]] as P2[]).map(([a, b]): P2 => [o.p[0] + a * hx * ax[0] + b * hz * az[0], o.p[2] + a * hx * ax[2] + b * hz * az[2]]);
};
const segOff = (p: P2, a: P2, b: P2): number => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
};
const inOutline = (p: P2, P: P2[]): boolean => {
  let side = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[i]!;
    const b = P[(i + 1) % P.length]!;
    const c = Math.sign((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
    if (c === 0) continue;
    if (side === 0) side = c;
    else if (c !== side) return false;
  }
  return true;
};
/** How far apart two convex outlines are, metres (0: they touch or one lies into the other). */
const outlinesOff = (A: P2[], B: P2[]): number => {
  if (A.some((p) => inOutline(p, B)) || B.some((p) => inOutline(p, A))) return 0;
  const turn = (p: P2, q: P2, r: P2): number => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  let d = Infinity;
  for (let i = 0; i < A.length; i++)
    for (let j = 0; j < B.length; j++) {
      const a0 = A[i]!;
      const a1 = A[(i + 1) % A.length]!;
      const b0 = B[j]!;
      const b1 = B[(j + 1) % B.length]!;
      if (turn(a0, a1, b0) !== turn(a0, a1, b1) && turn(b0, b1, a0) !== turn(b0, b1, a1)) return 0;
      d = Math.min(d, segOff(a0, b0, b1), segOff(a1, b0, b1), segOff(b0, a0, a1), segOff(b1, a0, a1));
    }
  return d;
};
const roundOff = (c: P2, r: number, P: P2[]): number => {
  if (inOutline(c, P)) return 0;
  let d = Infinity;
  for (let i = 0; i < P.length; i++) d = Math.min(d, segOff(c, P[i]!, P[(i + 1) % P.length]!));
  return Math.max(0, d - r);
};
const copy = (o: ThingShape): ThingShape => ({ ...o, p: [...o.p] as ThingShape["p"], q: [...o.q] as ThingShape["q"] });

describe("his bet is laid as its place was searched (the lead's B5190)", () => {
  it(
    "on seeds 1987, 2, 5 and 9 the first stack of each pile past his line lies inside the searched turns and 5 mm clear",
    { timeout: 600_000 },
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      const outside: string[] = [];
      const near: string[] = [];
      let firsts = 0;
      for (const seed of SEEDS) {
        const night = startNight({ preset: "hand.whole", seed });
        const w = night.engine.world;
        /** Each stack as it last lay on the table, and all that lay on the table at the tick before. */
        const lay = new Map<string, ThingShape>();
        let before: ThingShape[] = [];
        const ring = tablePort.layout(w).lineRadius;
        const held = new Map<string, { was: ThingShape; things: ThingShape[] }>();
        const down = new Map<string, { was: ThingShape; things: ThingShape[]; since: number; p: number[] }>();
        let own = 0;
        for (let t = 1; t <= TICKS; t++) {
          night.engine.step(1);
          const all = tablePort.all(w).map(copy);
          // a stack in a hand is not among the things on the table: the port says it by its name
          const stacks = all.filter((o) => o.kind === "stack");
          for (const id of lay.keys()) {
            if (stacks.some((o) => o.id === id)) continue;
            const o = tablePort.shape(w, id);
            if (o) stacks.push(copy(o));
          }
          for (const o of stacks) {
            if (o.where === "hand") {
              if (!held.has(o.id) && lay.has(o.id)) held.set(o.id, { was: lay.get(o.id)!, things: before.filter((x) => x.id !== o.id && x.where === "table" && Math.hypot(x.p[0], x.p[2]) < NEAR_M) });
              down.delete(o.id);
            } else if (o.where !== "table") {
              continue; // in the air on its way down
            } else if (held.has(o.id)) {
              down.set(o.id, { ...held.get(o.id)!, since: t, p: [...o.p] });
              held.delete(o.id);
            } else if (!down.has(o.id)) {
              lay.set(o.id, o);
            } else {
              const d = down.get(o.id)!;
              if (Math.hypot(o.p[0] - d.p[0]!, o.p[1] - d.p[1]!, o.p[2] - d.p[2]!) > 1e-6) {
                d.since = t;
                d.p = [...o.p];
                continue;
              }
              if (t - d.since < STILL) continue;
              down.delete(o.id);
              lay.set(o.id, o);
              if (Math.hypot(o.p[0], o.p[2]) >= ring) continue;
              // a stack laid on a pile: no place was searched for it
              if (all.some((x) => x.id !== o.id && x.kind === "stack" && x.where === "table" && x.p[1] < o.p[1] - 1e-4 && Math.hypot(x.p[0] - o.p[0], x.p[2] - o.p[2]) < PILE_M)) continue;
              own++;
              const turns = betTurnsAt(config, d.was, o.p[0], o.p[2]).map(deg);
              const laid = deg(yawOf(o.q));
              const mid = (Math.min(...turns) + Math.max(...turns)) / 2;
              const halfSpan = (Math.max(...turns) - Math.min(...turns)) / 2;
              const off = Math.abs(fold(laid - mid)) - halfSpan;
              const P = rectOf(o);
              let least = { mm: Infinity, of: "" };
              for (const x of d.things) {
                const mm = (x.flat ? outlinesOff(P, rectOf(x)) : roundOff([x.p[0], x.p[2]], x.radius, P)) * 1000;
                if (mm < least.mm) least = { mm, of: x.id };
              }
              const said = `seed ${seed} ${o.id}, tick ${t}, at (${(o.p[0] * 1000).toFixed(0)}, ${(o.p[2] * 1000).toFixed(0)}) mm: searched ${turns.map((v) => fold(v).toFixed(1)).join(", ")}, laid ${fold(laid).toFixed(1)} degrees; ${least.mm.toFixed(1)} mm from ${least.of}`;
              console.log(`[betturn] ${said}`);
              if (off > 0) outside.push(`${said}: ${off.toFixed(1)} degrees outside`);
              if (least.mm < CLEAR_M * 1000) near.push(said);
            }
          }
          before = all;
        }
        expect(own, `seed ${seed}: first stacks of a pile of his past his line`).toBeGreaterThan(0);
        firsts += own;
      }
      console.log(`[betturn] first stacks ${firsts}; laid outside the searched turns ${outside.length}; under ${CLEAR_M * 1000} mm ${near.length}`);
      expect(outside, "first stacks laid outside the turns their place was searched in").toEqual([]);
      expect(near, `first stacks laid under ${CLEAR_M * 1000} mm from a thing that lay on the table when they were taken`).toEqual([]);
    },
  );
});

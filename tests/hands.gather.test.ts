// HIS BET'S GATHERED PILE LIES WHERE IT IS LAID (the lead's B1747, 3, Dec 6, 2026): "his bet's place becomes one
// set place, clear of the house card and of the fan's row by 3 mm or more with the widest stack's outline ...
// the second and later stacks are laid on the pile where it stands, not at the asked place. Rows: on seeds 5 and
// 9 each stack of the bet moves 0.5 mm or less in the 60 ticks after it lands; no stack of the bet ends over the
// house card or in the fan's row."
// STATED by the lead before this row: his bet's place (-0.090, 0.340) lays a stack 22.6 mm over the house card
// and 13.3 mm inside the fan's row, and the table's own rule (no thing ends on the house card) slides it off.
//
// How it is read, on every tick of hand.whole on seeds 5 and 9 up to TICKS:
//   - a stack of his LANDS on the tick a hand that held it holds it no longer and it is on the table, when it is
//     then on his side of his line (a stack LAID: the hand is still, and so must the stack be); a stack that is
//     then past his line, or on its way there, was SENT, is let go moving, and lands on the first tick it is
//     under STILL_M from where it was the tick before;
//   - how far it moves, over the ticks up to AFTER_TICKS after it lands or up to the tick a hand takes it again:
//     the greater of the distance across the felt of its middle from where it landed, and the distance on all
//     three axes from where it was SETTLE_TICKS after it landed (the drop of a few millimetres from the fingers
//     onto the felt or the pile is the landing itself and is not counted);
//   - where it ends: at the last of those ticks, its own rectangle as the port says it (flatHalf, turned as it
//     lies) against the house card's rectangle and the rectangle about his five card places (the table's
//     fanRowOutline where the table has it, else his row's places with a lying card's halves).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { rot } from "../src/hands/math";
import type { ThingShape } from "../src/hands/port";
import { tablePort } from "../src/hands/table-port";
import * as table from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [5, 9];
const TICKS = 7100;
/** The lead's bar: a landed stack moves this much or less, metres, in AFTER_TICKS. */
const MOVES_M = 0.0005;
const AFTER_TICKS = 60;
/** The landing itself (the drop from the fingers) is over by this many ticks after the let-go. */
const SETTLE_TICKS = 6;
/** A stack let go on his side that came under this far across the felt in the tick before was laid, not sent, metres. */
const LAID_M = 0.005;
/** A stack that moves less than this in a tick lies still, metres. */
const STILL_M = 0.00001;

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
const fanRow = (): P2[] => {
  const own = (table as unknown as { fanRowOutline?: () => P2[] }).fanRowOutline;
  if (typeof own === "function") return own();
  const xs = [0, 1, 2, 3, 4].map((slot) => table.rowPlace("You", slot));
  const x0 = Math.min(...xs.map((p) => p[0])) - 0.0315;
  const x1 = Math.max(...xs.map((p) => p[0])) + 0.0315;
  const z = xs[0]![1];
  return [[x0, z - 0.0445], [x1, z - 0.0445], [x1, z + 0.0445], [x0, z + 0.0445]];
};

describe("his bet's gathered pile lies where it is laid (the lead's B1747, 3)", () => {
  it(
    "on seeds 5 and 9 each stack of his moves 0.5 mm or less in the 60 ticks after it lands, and none ends over the house card or in the fan's row",
    { timeout: 600_000 },
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      const row = fanRow();
      const moved: string[] = [];
      const over: string[] = [];
      for (const seed of SEEDS) {
        const night = startNight({ preset: "hand.whole", seed });
        const w = night.engine.world;
        const was = new Map<string, boolean>();
        const before = new Map<string, number[]>();
        const seen = new Map<string, ThingShape>();
        const open: { id: string; t: number; let: number[] | null; from: number[] | null; mm: number; done: boolean }[] = [];
        const landed: { id: string; t: number; mm: number; cardMm: number; rowMm: number; at: string }[] = [];
        const close = (l: (typeof open)[number], s: ThingShape, card: ThingShape | undefined): void => {
          l.done = true;
          const r = rectOf(s);
          landed.push({ id: l.id, t: l.t, mm: l.mm * 1000, cardMm: card ? into(r, rectOf(card)) * 1000 : -Infinity, rowMm: into(r, row) * 1000, at: `${s.p[0].toFixed(4)}, ${s.p[2].toFixed(4)}` });
        };
        for (let t = 1; t <= TICKS; t++) {
          night.engine.step(1);
          const all = tablePort.all(w);
          const card = all.find((o) => o.kind === "house_card" && o.where === "table");
          // a stack in a hand is not among the table's things: every stack seen so far is read, as it was last seen
          for (const o of all) if (/^stack\.You\./.test(o.id)) seen.set(o.id, o);
          for (const [id, lastSeen] of seen) {
            const now = all.find((o) => o.id === id);
            const held = !now || now.where !== "table";
            const s = now ?? lastSeen;
            if (was.get(s.id) === true && !held) open.push({ id: s.id, t, let: null, from: null, mm: 0, done: false });
            const l = open.find((o) => o.id === s.id && !o.done);
            const prev = before.get(s.id);
            before.set(s.id, [...s.p]);
            if (l) {
              if (held) close(l, s, card);
              else if (!l.let) {
                const laid = t === l.t && !table.isPastLineOf("You", [s.p[0], s.p[2]]) && (!prev || Math.hypot(s.p[0] - prev[0]!, s.p[2] - prev[2]!) < LAID_M);
                if (laid || (prev && Math.hypot(s.p[0] - prev[0]!, s.p[1] - prev[1]!, s.p[2] - prev[2]!) < STILL_M)) {
                  l.let = [...s.p];
                  l.t = t;
                }
              } else {
                if (t - l.t === SETTLE_TICKS) l.from = [...s.p];
                l.mm = Math.max(l.mm, Math.hypot(s.p[0] - l.let[0]!, s.p[2] - l.let[2]!));
                if (l.from) l.mm = Math.max(l.mm, Math.hypot(s.p[0] - l.from[0]!, s.p[1] - l.from[1]!, s.p[2] - l.from[2]!));
                if (t - l.t >= AFTER_TICKS) close(l, s, card);
              }
            }
            was.set(s.id, held);
          }
        }
        console.log(`seed ${seed}: ${landed.length} landings; ${landed.map((l) => `${l.id}@${l.t} (${l.at}) moved ${l.mm.toFixed(3)} mm, into the card ${l.cardMm.toFixed(1)} mm, into the row ${l.rowMm.toFixed(1)} mm`).join("; ")}`);
        expect(landed.length, `seed ${seed}: stacks of his that land`).toBeGreaterThan(1);
        for (const l of landed) {
          if (l.mm > MOVES_M * 1000) moved.push(`seed ${seed} ${l.id}@${l.t} ${l.mm.toFixed(3)} mm`);
          if (l.cardMm > 0 || l.rowMm > 0) over.push(`seed ${seed} ${l.id}@${l.t} card ${l.cardMm.toFixed(1)} mm row ${l.rowMm.toFixed(1)} mm`);
        }
      }
      expect(moved, `stacks that move over ${MOVES_M * 1000} mm in the ${AFTER_TICKS} ticks after they land`).toEqual([]);
      expect(over, "stacks that end over the house card or in the fan's row").toEqual([]);
    },
  );
});

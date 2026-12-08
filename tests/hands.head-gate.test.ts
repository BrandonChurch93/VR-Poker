// THE HANDS READ A MAN'S HEAD ONLY WHERE A HAND CAN REACH IT (the lead's B3099, Dec 7, 2026).
//
// WHY: world.men.<man>.headDrawn may be a sum made when it is read (Sal's second: one whole sum 0.07 to 0.08 ms), and
// the port's solids were asked 6,000 times on 3,000 ticks of a plain night (twice a tick, once for each hand), on
// which no wrist comes nearer a man's eyes than 0.89 m (MEASURED here, the fifth row's print).
//
// THE GATE: a man's row is read on a call on which one of the player's two wrists, as it stands in the world, is
// within HEAD_GATE_M (0.6 m) of that man's eyes of the layout. On any other call nothing of his row is read and his
// head's solid stays at its last place.
//
// HELD HERE:
//   1. outside the gate neither headDrawn nor head of a man's row is read, for all three men, and his head's solid
//      stays where it stood, though his row has moved; a wrist inside the gate of one man opens his alone;
//   2. inside the gate the solid is what it was before the gate, written out here the long way from the row: the
//      ellipsoid at headDrawn.next where that is written, at headDrawn where it is not; the ball for p and radiusM
//      alone; the ball at world.men.<man>.head with neither; for each man, with the left wrist and with the right
//      (this row passes before the gate and after it); and, a row of its own, headDrawn is asked once on a call and
//      its next once, p and q only where next does not carry them (Sal's second, 7:56 PM MT: on his row p, q or
//      mouth make one sum, next makes its own, halfM and radiusM none);
//   3. the gate's edge: open 1 micrometre inside 0.6 m, shut 1 micrometre outside;
//   4. a night does not begin with the last one's places: on the first call of another world, or of the same world at
//      an earlier tick, the three heads' solids stand as they are first made (balls of the men's radii at the
//      layout's eyes);
//   5. on a plain night (night.later, seed 1987, 600 ticks) the port's solids are asked twice a tick and no man's row
//      is read by them on any tick.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Quat, Vec3, World } from "../src/core/world";
import { HEAD_BALL_MEN, HEAD_BALL_R, HEAD_GATE_M } from "../src/hands/head-ball";
import type { Solid } from "../src/hands/port";
import { tablePort } from "../src/hands/table-port";
import { eyesOf } from "../src/scenes/table/layout";
import { readTheList } from "../src/sound/testing/listread";

type Man = (typeof HEAD_BALL_MEN)[number];
type Ball = Extract<Solid, { kind: "ball" }>;
type Made = { p: Vec3; q?: Quat; halfM?: Vec3; radiusM?: number; next?: { p: Vec3; q?: Quat } };
type Row = { headDrawn?: Made; head?: Vec3 };

const HALF: Vec3 = [0.1643, 0.2429, 0.1821];
const Q1: Quat = [0.2567, 0.1227, -0.0329, 0.9581];
const Q2: Quat = [0.1, -0.2, 0.05, 0.97];
const unit = (q: Quat): Quat => {
  const l = Math.hypot(q[0], q[1], q[2], q[3]);
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};
const dist = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** The player's eyes in the seat: the gate's places lie on the line from a man's eyes toward them. */
const SEAT: Vec3 = eyesOf("You");
/** A place `m` metres from the man's eyes of the layout, toward the seat. */
const fromEyes = (man: Man, m: number): Vec3 => {
  const e = eyesOf(man);
  const d = dist(SEAT, e);
  return [e[0] + ((SEAT[0] - e[0]) / d) * m, e[1] + ((SEAT[1] - e[1]) / d) * m, e[2] + ((SEAT[2] - e[2]) / d) * m];
};
/** Far from every man's eyes: behind the player's seat. */
const AWAY: Vec3 = [SEAT[0], SEAT[1] - 0.3, SEAT[2] + 0.3];

/** A night's world a few ticks in, each man's row with headDrawn and head read through a counter. */
const made = async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", seed: 1987 });
  night.engine.step(5);
  const world = night.engine.world;
  const reads: Record<Man, { headDrawn: number; head: number; next: number; p: number; q: number }> = {
    Sal: { headDrawn: 0, head: 0, next: 0, p: 0, q: 0 },
    Vince: { headDrawn: 0, head: 0, next: 0, p: 0, q: 0 },
    Donnie: { headDrawn: 0, head: 0, next: 0, p: 0, q: 0 },
  };
  const rows = {} as Record<Man, Row>;
  for (const man of HEAD_BALL_MEN) {
    const row = world.men[man] as unknown as Row;
    let drawn: Made | undefined;
    let head = row.head;
    Object.defineProperty(row, "headDrawn", {
      configurable: true,
      enumerable: true,
      get: () => {
        reads[man].headDrawn++;
        return drawn;
      },
      set: (v: Made | undefined) => {
        drawn = v;
      },
    });
    Object.defineProperty(row, "head", {
      configurable: true,
      enumerable: true,
      get: () => {
        reads[man].head++;
        return head;
      },
      set: (v: Vec3 | undefined) => {
        head = v;
      },
    });
    rows[man] = row;
  }
  const put = (side: "left" | "right", p: Vec3) => {
    world.hands[side].wrist = { p: [p[0], p[1], p[2]], q: [0, 0, 0, 1] };
  };
  const headOf = (man: Man): Ball => tablePort.solids(world).find((s) => s.name === `${man}.head`) as Ball;
  /** headDrawn with its `next`, its p and its q read through the man's counters (Sal's is summed when p, q or next is asked). */
  const counted = (man: Man, m: Made): Made => {
    const out = { ...m } as Made;
    for (const key of ["next", "p", "q"] as const) {
      const value = m[key];
      Object.defineProperty(out, key, {
        enumerable: true,
        get: () => {
          reads[man][key]++;
          return value;
        },
      });
    }
    return out;
  };
  const sum = () => HEAD_BALL_MEN.map((man) => reads[man].headDrawn + reads[man].head);
  return { night, world, reads, rows, put, headOf, counted, sum };
};

const shown = (b: Ball) => ({ c: [...b.c], r: b.r, q: b.q ? [...b.q] : undefined, half: b.half ? [...b.half] : undefined });

describe("the hands read a man's head only where a hand can reach it (the lead's B3099)", () => {
  it("the gate is 0.6 m", () => {
    expect(HEAD_GATE_M).toBe(0.6);
  });

  it("outside the gate nothing of any man's row is read and his head's solid stays at its last place; a wrist inside one man's gate opens his alone", async () => {
    const { world, reads, rows, put, headOf, sum } = await made();
    put("left", AWAY);
    put("right", AWAY);
    for (const man of HEAD_BALL_MEN) expect(dist(AWAY, eyesOf(man)), `${man}: the place away is outside his gate`).toBeGreaterThan(HEAD_GATE_M + 0.2);
    for (const man of HEAD_BALL_MEN) rows[man].headDrawn = { p: [9, 9, 9], q: Q1, halfM: HALF, radiusM: 0.1643 };
    for (let i = 0; i < 10; i++) tablePort.solids(world);
    expect(sum(), "reads of headDrawn and head by ten calls with both wrists outside every gate: Sal, Vince, Donnie").toEqual([0, 0, 0]);
    for (const man of HEAD_BALL_MEN) expect(shown(headOf(man)), `${man}: the solid as it was first made`).toEqual({ c: eyesOf(man), r: HEAD_BALL_R[man], q: undefined, half: undefined });

    for (const side of ["right", "left"] as const) {
      const other = side === "right" ? "left" : "right";
      for (const man of HEAD_BALL_MEN) {
        put(other, AWAY);
        const inside = fromEyes(man, HEAD_GATE_M - 0.01);
        const outside = fromEyes(man, HEAD_GATE_M + 0.01);
        for (const o of HEAD_BALL_MEN) if (o !== man) expect(dist(inside, eyesOf(o)), `${man}: the place inside his gate is outside ${o}'s`).toBeGreaterThan(HEAD_GATE_M);
        const first: Made = { p: [eyesOf(man)[0] + 0.02, eyesOf(man)[1] + 0.1, eyesOf(man)[2] + 0.05], q: Q1, halfM: HALF, radiusM: 0.1643 };
        const second: Made = { p: [first.p[0] - 0.15, first.p[1] - 0.05, first.p[2] + 0.2], q: Q2, halfM: HALF, radiusM: 0.1643 };
        rows[man].headDrawn = first;
        put(side, inside);
        const before = { ...reads[man] };
        const others = HEAD_BALL_MEN.filter((o) => o !== man).map((o) => reads[o].headDrawn + reads[o].head);
        const open = shown(headOf(man));
        expect(reads[man].headDrawn - before.headDrawn, `${man}, the ${side} wrist inside his gate: reads of his headDrawn by one call`).toBe(1);
        expect(HEAD_BALL_MEN.filter((o) => o !== man).map((o) => reads[o].headDrawn + reads[o].head), `${man}, the ${side} wrist inside his gate: the other men's rows are not read`).toEqual(others);
        expect(open.c).toEqual(first.p);
        expect(open.half).toEqual(HALF);
        // outside again: his row moves, nothing of it is read, the solid stays
        put(side, outside);
        rows[man].headDrawn = second;
        rows[man].head = [1, 2, 3];
        const at = { ...reads[man] };
        for (let i = 0; i < 10; i++) expect(shown(headOf(man)), `${man}, the ${side} wrist 10 mm outside his gate: the solid at its last place`).toEqual(open);
        expect(reads[man], `${man}, the ${side} wrist 10 mm outside his gate: reads of his row by ten calls`).toEqual(at);
        // inside again: the row as it stands now
        put(side, inside);
        expect(shown(headOf(man)).c).toEqual(second.p);
      }
    }
  });

  /** The eight forms of a row for each man and each wrist: the solid against the long way, or the count of reads. */
  const inside = async (what: "solid" | "reads") => {
    const { reads, rows, put, headOf, counted } = await made();
    for (const side of ["right", "left"] as const) {
      put(side === "right" ? "left" : "right", AWAY);
      for (const man of HEAD_BALL_MEN) {
        put(side, fromEyes(man, 0.3));
        const e = eyesOf(man);
        const C: Vec3 = [e[0] - 0.03, e[1] + 0.09, e[2] + 0.12];
        const C2: Vec3 = [C[0] + 0.03, C[1] - 0.01, C[2] + 0.02];
        const HEAD: Vec3 = [e[0] + 0.05, e[1] + 0.15, e[2] - 0.02];
        rows[man].head = HEAD;
        const cases: { name: string; row: Made | undefined; want: { c: Vec3; r: number; q: Quat | undefined; half: Vec3 | undefined } }[] = [
          { name: "p, q, halfM", row: { p: C, q: [Q1[0] * 2, Q1[1] * 2, Q1[2] * 2, Q1[3] * 2], halfM: HALF, radiusM: 0.1643 }, want: { c: C, r: 0.1643, q: unit(Q1), half: HALF } },
          { name: "p, q, halfM and next p, q", row: { p: C, q: Q1, halfM: HALF, radiusM: 0.1643, next: { p: C2, q: Q2 } }, want: { c: C2, r: 0.1643, q: unit(Q2), half: HALF } },
          { name: "p, q, halfM and next p alone", row: { p: C, q: Q1, halfM: HALF, radiusM: 0.1643, next: { p: C2 } }, want: { c: C2, r: 0.1643, q: unit(Q1), half: HALF } },
          { name: "p, q, halfM and a next that is not a number", row: { p: C, q: Q1, halfM: HALF, radiusM: 0.1643, next: { p: [NaN, 0, 0], q: Q2 } }, want: { c: C, r: 0.1643, q: unit(Q1), half: HALF } },
          { name: "p and radiusM alone", row: { p: C, radiusM: 0.15 }, want: { c: C, r: 0.15, q: undefined, half: undefined } },
          { name: "p and radiusM with next", row: { p: C, radiusM: 0.15, next: { p: C2 } }, want: { c: C2, r: 0.15, q: undefined, half: undefined } },
          { name: "no headDrawn", row: undefined, want: { c: HEAD, r: HEAD_BALL_R[man], q: undefined, half: undefined } },
          { name: "a headDrawn that is not a number", row: { p: [NaN, 0, 0], q: Q1, halfM: HALF, radiusM: 0.1643 }, want: { c: HEAD, r: HEAD_BALL_R[man], q: undefined, half: undefined } },
        ];
        for (const c of cases) {
          rows[man].headDrawn = c.row ? counted(man, c.row) : undefined;
          const before = { ...reads[man] };
          const got = shown(headOf(man));
          const where = `${man}, the ${side} wrist 0.3 m from his eyes, a row with ${c.name}`;
          if (what === "solid") {
            expect(got.c, `${where}: the middle`).toEqual(c.want.c);
            expect(got.r, `${where}: the radius`).toBe(c.want.r);
            expect(got.half, `${where}: the half sizes`).toEqual(c.want.half);
            if (c.want.q) for (let i = 0; i < 4; i++) expect(got.q![i], `${where}: the turn`).toBeCloseTo(c.want.q[i]!, 12);
            else expect(got.q, `${where}: no turn`).toBeUndefined();
          } else {
            expect(reads[man].headDrawn - before.headDrawn, `${where}: reads of headDrawn by one call`).toBe(1);
            if (!c.row) continue;
            expect(reads[man].next - before.next, `${where}: reads of headDrawn.next by one call`).toBe(1);
            // p and q are asked only where next does not carry them (each is a sum of its own on Sal's row)
            const nextP = c.row.next !== undefined && Number.isFinite(c.row.next.p[0]);
            const nextQ = nextP && c.row.next!.q !== undefined;
            expect(reads[man].p - before.p, `${where}: reads of headDrawn.p by one call`).toBe(nextP ? 0 : 1);
            const egg = c.row.halfM !== undefined && (nextP || Number.isFinite(c.row.p[0]));
            expect(reads[man].q - before.q, `${where}: reads of headDrawn.q by one call`).toBe(egg && !nextQ ? 1 : 0);
          }
        }
      }
    }
  };

  it("inside the gate the solid is what it was before the gate: the ellipsoid at headDrawn.next, the ball for p and radiusM alone, the ball at his head with neither", async () => {
    await inside("solid");
  });

  it("inside the gate headDrawn is asked once on a call and its next once, p and q only where next does not carry them", async () => {
    await inside("reads");
  });

  it("the gate's edge: open 1 micrometre inside 0.6 m of his eyes, shut 1 micrometre outside", async () => {
    const { reads, rows, put, headOf } = await made();
    put("left", AWAY);
    for (const man of HEAD_BALL_MEN) {
      rows[man].headDrawn = { p: [eyesOf(man)[0], eyesOf(man)[1] + 0.1, eyesOf(man)[2]], q: Q1, halfM: HALF, radiusM: 0.1643 };
      put("right", fromEyes(man, HEAD_GATE_M + 1e-6));
      let was = reads[man].headDrawn;
      headOf(man);
      expect(reads[man].headDrawn - was, `${man}: reads with the wrist 1 micrometre outside`).toBe(0);
      put("right", fromEyes(man, HEAD_GATE_M - 1e-6));
      was = reads[man].headDrawn;
      headOf(man);
      expect(reads[man].headDrawn - was, `${man}: reads with the wrist 1 micrometre inside`).toBe(1);
    }
  });

  it("a night does not begin with the last one's places: another world, or the same world at an earlier tick, starts with the heads' solids as they are first made", async () => {
    const one = await made();
    one.put("left", AWAY);
    one.put("right", fromEyes("Sal", 0.3));
    one.rows.Sal.headDrawn = { p: [0.03, 1.3, -0.6], q: Q1, halfM: HALF, radiusM: 0.1643 };
    expect(shown(one.headOf("Sal")).c).toEqual([0.03, 1.3, -0.6]);
    one.put("right", AWAY);
    expect(shown(one.headOf("Sal")).c, "the same night, the wrist gone away: the last place").toEqual([0.03, 1.3, -0.6]);
    const first = { c: eyesOf("Sal"), r: HEAD_BALL_R.Sal, q: undefined, half: undefined };
    // another world
    const two = await made();
    two.put("left", AWAY);
    two.put("right", AWAY);
    expect(shown(two.headOf("Sal")), "another night, both wrists away").toEqual(first);
    // the same world at an earlier tick (a reset in place, a take read back)
    one.put("right", fromEyes("Sal", 0.3));
    expect(shown(one.headOf("Sal")).c).toEqual([0.03, 1.3, -0.6]);
    one.put("right", AWAY);
    (one.world as { tick: number }).tick -= 2;
    expect(shown(one.headOf("Sal")), "the same world two ticks earlier, both wrists away").toEqual(first);
  });

  it("on a plain night the port's solids are asked twice a tick and read no man's row on any tick", async () => {
    const { night, world, reads } = await made();
    const TICKS = 600;
    const port = tablePort as { solids: (w: Readonly<World>) => Solid[] };
    const solids = port.solids;
    let calls = 0;
    let readInCalls = 0;
    let ticksRead = 0;
    let nearest = 9;
    const total = () => HEAD_BALL_MEN.reduce((n, man) => n + reads[man].headDrawn + reads[man].head, 0);
    port.solids = (w) => {
      calls++;
      const before = total();
      const out = solids(w);
      readInCalls += total() - before;
      return out;
    };
    try {
      for (let t = 0; t < TICKS; t++) {
        const before = readInCalls;
        night.engine.step(1);
        if (readInCalls > before) ticksRead++;
        for (const man of HEAD_BALL_MEN) for (const side of ["left", "right"] as const) nearest = Math.min(nearest, dist(world.hands[side].wrist.p, eyesOf(man)));
      }
    } finally {
      port.solids = solids;
    }
    console.log(
      `[head-gate] night.later, seed 1987, ${TICKS} ticks: the port's solids asked ${calls} times; reads of a man's headDrawn or head inside those calls ${readInCalls}, on ${ticksRead} ticks; ` +
        `the nearest a wrist came to a man's eyes of the layout ${nearest.toFixed(3)} m (the gate ${HEAD_GATE_M} m)`,
    );
    expect(calls, "calls of the port's solids").toBe(2 * TICKS);
    expect(nearest, "the nearest a wrist came to a man's eyes, metres").toBeGreaterThan(HEAD_GATE_M);
    expect(readInCalls, "reads of a man's headDrawn or head by the port's solids").toBe(0);
  });
});

// THE HANDS READ A MAN'S HEAD ONLY WHERE A HAND CAN REACH IT (the lead's B3099, Dec 7, 2026).
//
// WHY: world.men.<man>.headDrawn may be a sum made when it is read (Sal's second: one whole sum 0.07 to 0.08 ms), and
// the port's solids were asked 6,000 times on 3,000 ticks of a plain night (twice a tick, once for each hand), on
// which no wrist comes nearer a man's eyes than 0.89 m (MEASURED here, the fifth row's print).
//
// THE GATE: a man's row is read on a call on which one of the player's two wrists, as it stands in the world, is
// within HEAD_GATE_M (0.84 m) of that man's eyes of the layout. On any other call nothing of his row is read and his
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
//   3. the gate's edge: open 1 micrometre inside 0.84 m, shut 1 micrometre outside;
//   4. a night does not begin with the last one's places: on the first call of another world, or of the same world at
//      an earlier tick, the three heads' solids stand as they are first made (balls of the men's radii at the
//      layout's eyes);
//   5. on a plain night (night.later, seed 1987, 600 ticks) the port's solids are asked twice a tick and no man's row
//      is read by them on any tick.
//
// THE GATE'S REACH (the lead's B3142 (1), Dec 7, 2026). The gate must be open on every call on which a hand can
// touch the head's solid: its reach is at least the farthest point of that solid from the man's eyes of the layout
// plus the open hand's reach from its wrist (the farthest fingertip's ball, 0.155 m).
//   The reach was 0.6 m up to the lead's B3142 (1) and rows 6 and 7 were seen red on it (2af1d8f8); then 0.76 m.
//   ON THE LIVE GAME (lead/gameplay 505ad5ed, Dec 16, 2026, the lead's B8273 and B8276) both rows were seen red on
//   0.76 m: the serve 0.6220 m with the hand 0.7768 m (tick 247), the take-off 0.6106 m with the hand 0.7654 m
//   (tick 649). It is 0.84 m. Row 6 keeps a far and a near case at the serve's extreme: 1 micrometre outside the
//   gate nothing is read and the fingertip is clear of the drawn head; 2 mm in its skin the hand is pushed out.
//   6. THE SERVE (night.later, seed 1987, Buy for the clippers pressed on tick 30, through settled delivery): Sal leans to the
//      felt, and the solid the hands hold for his head goes with him where his row carries headDrawn. The solid is
//      taken the long way from his row on every tick (the ellipsoid at headDrawn.next, else at headDrawn; the ball for
//      p and radiusM alone; the ball at his head with neither). MEASURED on a tree with Sal's second's 80f8c892:
//      0.596 m on tick 248, with the hand 0.751 m. On a tree where no man writes headDrawn the solid is the ball at
//      his head and the row says so in its print. With the hair's box of places.json (half sizes 0.1643, 0.2471,
//      0.2041 m) in place of headDrawn's halfM (0.1643, 0.2429, 0.1821 m) the same serve gives 0.75999 m: 0.01 mm of
//      room under 0.76 m (MEASURED on 80f8c892; the lead's B3173 (2): said in the row's name, the bar not moved).
//   7. THE LEAN AT THE TAKE-OFF (world.shop.takeOff named for the clippers after a full second at rest, 260 ticks):
//      Sal is drawn from the files on disk on every tick, and the ellipsoid of his head's box (places.json, hair and
//      all) is taken at the drawn head. headDrawn does not carry this lean (Sal's second: his take-off's plan keeps a
//      state of its own from draw to draw), so the row holds the reach against the head as it is drawn.
//      MEASURED: 0.598 m on tick 703, with the hand 0.753 m; headDrawn's middle stands up to 261 mm from the drawn
//      head's on those ticks (80f8c892). The row runs where Sal's take-off is on the tree (src/scenes/sal/built/
//      takeoff.ts: the join; the hands' own branch stands before it) and is skipped where it is not.
import { existsSync, readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Quat, Vec3, World } from "../src/core/world";
import { eggDepth } from "../src/hands/egg";
import { HEAD_BALL_MEN, HEAD_BALL_R, HEAD_GATE_LEAN, HEAD_GATE_M, headDrawnKind, headDrawnMiddle, headDrawnOf, headDrawnTurn } from "../src/hands/head-ball";
import { rot } from "../src/hands/math";
import type { Solid } from "../src/hands/port";
import { HAND, handPoints } from "../src/hands/skeleton";
import { scriptedHands } from "../src/hands/sources/scripted";
import { keepOut } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { seatSal } from "../src/scenes/sal/built/man";
import salPlaces from "../src/scenes/sal/built/places.json";
import { placesOf } from "../src/scenes/sal/built/places.tool";
import { builtOnDisk, joinFromDisk, repoPath } from "../src/scenes/sal/built/testing";
import { eyesOf } from "../src/scenes/table/layout";
import { KINDS } from "../src/scenes/table/kinds";
import { readTheList } from "../src/sound/testing/listread";

type Man = (typeof HEAD_BALL_MEN)[number];
type Ball = Extract<Solid, { kind: "ball" }>;
type Made = { p: Vec3; q?: Quat; halfM?: Vec3; radiusM?: number; next?: { p: Vec3; q?: Quat } };
type Row = { headDrawn?: Made; head?: Vec3; action?: string };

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
  it("the gate is 0.84 m", () => {
    expect(HEAD_GATE_M).toBe(0.84);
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

  it("the gate's edge: open 1 micrometre inside 0.84 m of his eyes, shut 1 micrometre outside", async () => {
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

// ---------------------------------------------------------------------------------------------------------------
// THE GATE'S REACH (rows 6 and 7 of the list above).

/** 2,000 directions spread over the ball. */
const DIRS: Vec3[] = [];
for (let i = 0; i < 2000; i++) {
  const y = 1 - (2 * (i + 0.5)) / 2000;
  const r = Math.sqrt(1 - y * y);
  DIRS.push([r * Math.cos(i * 2.399963), y, r * Math.sin(i * 2.399963)]);
}
/** The farthest point of an ellipsoid's skin from a place, metres. */
const farOf = (from: Readonly<Vec3>, c: Readonly<Vec3>, q: Readonly<Quat>, half: Readonly<Vec3>): number => {
  let far = 0;
  for (const u of DIRS) {
    const s = rot(q as Quat, [u[0] * half[0], u[1] * half[1], u[2] * half[2]]);
    far = Math.max(far, Math.hypot(c[0] + s[0] - from[0], c[1] + s[1] - from[1], c[2] + s[2] - from[2]));
  }
  return far;
};
/** That farthest point itself. */
const farPointOf = (from: Readonly<Vec3>, c: Readonly<Vec3>, q: Readonly<Quat>, half: Readonly<Vec3>): Vec3 => {
  let far = 0;
  let at: Vec3 = [c[0], c[1], c[2]];
  for (const u of DIRS) {
    const s = rot(q as Quat, [u[0] * half[0], u[1] * half[1], u[2] * half[2]]);
    const p: Vec3 = [c[0] + s[0], c[1] + s[1], c[2] + s[2]];
    const d = Math.hypot(p[0] - from[0], p[1] - from[1], p[2] - from[2]);
    if (d > far) {
      far = d;
      at = p;
    }
  }
  return at;
};
/** The open hand's reach from its wrist: the farthest fingertip's ball. */
const handReach = (): number =>
  Math.max(...handPoints("right", { p: [0, 0, 0], q: [0, 0, 0, 1] }, 0, [0, 0, 0, 0, 0]).tips.map((t: Readonly<Vec3>) => Math.hypot(t[0], t[1], t[2]) + HAND.tipRadius));
/** night.later, seed 1987, the made-up player, Buy for the clippers pressed on the 31st call. */
const serveNight = async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", seed: 1987 });
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []) as unknown as { at(tick: number, w: Readonly<World>): Inputs };
  let n = 0;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = hands.at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:clippers");
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  return night;
};
// B9630: the first order includes payment and the ante. At 600 Sal is still serving.
// Step the witness on EVERY tick, including payment and the uninterrupted second of rest.
const REST_TICKS = config.clock.tickHz;
function* throughServe(night: Awaited<ReturnType<typeof serveNight>>) {
  const world = night.engine.world;
  const deadline = 30 + 14 * config.clock.tickHz;
  let landed = 0, rested = 0, serving = 0;
  while (world.tick < deadline + 4 * REST_TICKS && rested < REST_TICKS) {
    night.engine.step(1);
    const action = (world.men.Sal as unknown as Row).action;
    if (action === "serve") serving++;
    const uid = world.shop.bought[0]?.uid;
    const tool = uid && world.things.list.find(t => t.id === uid);
    const settled = tool && tool.kind === "clippers" && tool.where === "table" && tool.asleep && !tool.heldBy;
    if (settled && !landed) {
      landed = world.tick;
      expect(landed, "the first order lands within 14 seconds of Buy").toBeLessThanOrEqual(deadline);
      expect(tool.p[1], "the clippers lie on the felt").toBeCloseTo(tablePort.layout(world).feltY + KINDS.clippers!.size[1] / 2, 5);
      const view = gameViews["room.v1"]!;
      const camera = new THREE.PerspectiveCamera(eyesFovDegrees(config, 16 / 9), 16 / 9, 0.01, 10);
      camera.position.set(...view.from);
      camera.lookAt(...view.aim);
      camera.updateMatrixWorld();
      const p = new THREE.Vector3(...tool.p).project(camera);
      expect(Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)), "the delivered tool is in the seated view").toBeLessThan(1);
    }
    rested = settled && action === "idle" ? rested + 1 : 0;
    yield rested;
  }
  expect(world.shop.bought.map(b => b.item)).toEqual(["clippers"]);
  expect(serving, "Sal actually served the tool").toBeGreaterThan(0);
  expect(landed, "a real, released tool settled on the table").toBeGreaterThan(0);
  expect(rested, "the tool settled and Sal rested for a full second").toBe(REST_TICKS);
  console.log(`[head-gate] clippers settled ${landed}, serve ${serving} ticks, idle through ${world.tick}`);
}
const TAKE_OFF_TICKS = 260;
/** Sal's take-off is on the tree (the join has it; the hands' own branch stands before it). */
const TAKE_OFF_ON_TREE = existsSync(repoPath("src", "scenes", "sal", "built", "takeoff.ts"));

describe("the gate reaches as far as a hand can touch Sal's head (the lead's B3142 (1))", () => {
  it("the serve: on every tick the farthest point of the solid the hands hold for his head, with the open hand's reach, lies inside the gate; a far and a near case at the extreme", async () => {
    const night = await serveNight();
    const world = night.engine.world as World;
    const eyes = eyesOf("Sal");
    const reach = handReach();
    let far = 0;
    let farTick = -1;
    let lean = 0;
    let extreme: { c: Vec3; q: Quat; half: Vec3; at: Vec3 } | null = null;
    const forms = new Set<string>();
    // OUT OF HIS CHAIR (the lead's B8392; src/hands/head-ball.ts, HEAD_GATE_LEAN). While his row names the action
    // "take the money" the gate has a second middle over the felt; on those ticks the solid's farthest point is
    // measured from whichever of the gate's two middles holds the whole of it nearer, and the reach is the same
    // 0.84 m. On every other tick it is measured from his eyes as before. What it is from his eyes alone on those
    // ticks is printed (it is what failed this row: 0.8451 m, with the hand 0.9999 m).
    const leanGate = HEAD_GATE_LEAN.Sal!;
    const second: Vec3 = [eyes[0] + leanGate.fromEyes[0], eyes[1] + leanGate.fromEyes[1], eyes[2] + leanGate.fromEyes[2]];
    expect(readFileSync(repoPath("src", "scenes", "sal", "built", "fine.ts"), "utf8"), "the action named is the one Sal's take is played under").toContain(`export const TAKE_ACTION = "${leanGate.action}";`);
    let outFar = 0;
    let outTicks = 0;
    let outFromEyes = 0;
    let outTick = -1;
    let outLean = 0;
    let outSum = 0;
    let outExtreme: { c: Vec3; q: Quat; half: Vec3; at: Vec3; far: number } | null = null;
    for (const _rested of throughServe(night)) {
      const row = world.men.Sal as unknown as Row;
      const drawn = headDrawnOf(row);
      const kind = headDrawnKind(drawn);
      if (row.action === leanGate.action) {
        expect(drawn && kind === "egg", `tick ${world.tick}: his head is an ellipsoid while he takes the money`).toBe(true);
        const c = headDrawnMiddle(drawn!);
        const q = unit(headDrawnTurn(drawn!) as Quat);
        const half = drawn!.halfM!;
        const fromEyes = farOf(eyes, c, q, half);
        outTicks++;
        outFar = Math.max(outFar, Math.min(fromEyes, farOf(second, c, q, half)));
        outLean = Math.max(outLean, dist(c, eyes));
        outSum = Math.max(outSum, Math.min(dist(c, eyes), dist(c, second)) + Math.max(half[0], half[1], half[2]));
        if (fromEyes > outFromEyes) {
          outFromEyes = fromEyes;
          outTick = world.tick;
          outExtreme = { c: [c[0], c[1], c[2]], q, half: [half[0], half[1], half[2]], at: farPointOf(eyes, c, q, half), far: fromEyes };
        }
        continue;
      }
      let f: number;
      if (drawn && kind === "egg") f = farOf(eyes, headDrawnMiddle(drawn), headDrawnTurn(drawn)!, drawn.halfM!);
      else if (drawn && kind === "ball") f = dist(headDrawnMiddle(drawn), eyes) + drawn.radiusM!;
      else f = dist(row.head ?? eyes, eyes) + HEAD_BALL_R.Sal;
      forms.add(kind ?? "the ball at his head (no headDrawn on this tree)");
      if (drawn && kind) lean = Math.max(lean, dist(headDrawnMiddle(drawn), eyes));
      if (f > far) {
        far = f;
        farTick = world.tick;
        if (drawn && kind === "egg") {
          const c = headDrawnMiddle(drawn);
          const q = unit(headDrawnTurn(drawn) as Quat);
          const half = drawn.halfM!;
          extreme = { c: [c[0], c[1], c[2]], q, half: [half[0], half[1], half[2]], at: farPointOf(eyes, c, q, half) };
        } else extreme = null;
      }
    }
    expect(world.shop.bought.map((b) => b.item), "the clippers were served").toEqual(["clippers"]);
    console.log(
      `[head-gate] the serve, ${world.tick} ticks: the solid is ${[...forms].join(", ")}; its farthest point from Sal's eyes of the layout ${far.toFixed(4)} m on tick ${farTick}; ` +
        `the open hand's reach ${reach.toFixed(4)} m; together ${(far + reach).toFixed(4)} m against the gate's ${HEAD_GATE_M} m`,
    );
    expect(far + reach, "the solid's farthest point from his eyes plus the open hand's reach, metres").toBeLessThanOrEqual(HEAD_GATE_M);
    console.log(
      `[head-gate] out of his chair, ${outTicks} ticks under "${leanGate.action}": the solid's farthest point from the nearer of the gate's two middles ${outFar.toFixed(4)} m, ` +
        `with the open hand's reach ${(outFar + reach).toFixed(4)} m against the gate's ${HEAD_GATE_M} m; from his eyes alone ${outFromEyes.toFixed(4)} m on tick ${outTick} (with the hand ${(outFromEyes + reach).toFixed(4)} m), ` +
        `the middle ${outLean.toFixed(4)} m from his eyes; the second middle stands ${dist(second, eyes).toFixed(4)} m from his eyes`,
    );
    expect(outTicks, "ticks of the serve on which he took the money").toBeGreaterThan(100);
    expect(outFar + reach, "out of his chair: the solid's farthest point from the nearer middle of the gate plus the open hand's reach, metres").toBeLessThanOrEqual(HEAD_GATE_M);
    expect(outSum + reach, "out of his chair: the middle's distance to the nearer middle of the gate, the largest half size and the reach, metres").toBeLessThanOrEqual(HEAD_GATE_M);

    // THE NEAR AND THE FAR CASE AT THE EXTREME (the lead's B8273: "keep a near and far case to prove it"). His head
    // as it stood on the farthest tick is written into a counted row of another night. FAR: a wrist 1 micrometre
    // outside the gate, its open hand turned straight at the head's farthest point: his row is not read, the hands'
    // own keepOut does not move the wrist, and the fingertip is clear of the head as drawn. NEAR: the wrist where
    // that fingertip stands 2 mm in the head's skin at its farthest point: inside the gate, his row is read once,
    // the solid is the head as drawn and keepOut moves the wrist out, held back by "Sal.head".
    expect(extreme, "the head was an ellipsoid on the farthest tick").not.toBeNull();
    const ex = extreme!;
    const other = await made();
    other.rows.Sal.headDrawn = { p: ex.c, q: ex.q, halfM: ex.half, radiusM: Math.min(ex.half[0], ex.half[1], ex.half[2]) };
    other.put("left", AWAY);
    const u: Vec3 = [(ex.at[0] - eyes[0]) / far, (ex.at[1] - eyes[1]) / far, (ex.at[2] - eyes[2]) / far];
    const tips = handPoints("right", { p: [0, 0, 0], q: [0, 0, 0, 1] }, 0, [0, 0, 0, 0, 0]).tips as Readonly<Vec3>[];
    const tip = tips.reduce((a, b) => (Math.hypot(b[0], b[1], b[2]) > Math.hypot(a[0], a[1], a[2]) ? b : a));
    const tipLen = Math.hypot(tip[0], tip[1], tip[2]);
    const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(tip[0] / tipLen, tip[1] / tipLen, tip[2] / tipLen), new THREE.Vector3(-u[0], -u[1], -u[2]));
    const d: Vec3 = rot([turn.x, turn.y, turn.z, turn.w], [tip[0], tip[1], tip[2]]);
    const layout = tablePort.layout(other.world);
    const out: Vec3 = [0, 0, 1];
    const tried = (wrist: Vec3) => {
      other.put("right", wrist);
      const was = other.reads.Sal.headDrawn;
      const solids = tablePort.solids(other.world);
      const read = other.reads.Sal.headDrawn - was;
      const kept = keepOut(wrist, [{ d, r: HAND.tipRadius }], layout.feltY, layout.tableRadius, solids, { feltRadius: layout.feltRadius ?? layout.tableRadius, railRise: layout.railRise ?? 0 });
      const depth = eggDepth(ex.c, ex.q, ex.half, [wrist[0] + d[0], wrist[1] + d[1], wrist[2] + d[2]], HAND.tipRadius, out);
      return { read, kept, depth, from: dist(wrist, eyes), head: solids.find((s) => s.name === "Sal.head") as Ball };
    };
    const farCase = tried([eyes[0] + u[0] * (HEAD_GATE_M + 1e-6), eyes[1] + u[1] * (HEAD_GATE_M + 1e-6), eyes[2] + u[2] * (HEAD_GATE_M + 1e-6)]);
    expect(farCase.read, "far: reads of his row with the wrist outside the gate").toBe(0);
    expect(farCase.kept.moved, "far: the hands' keepOut moves the wrist").toBe(false);
    expect(farCase.depth, "far: the fingertip's depth in the head as drawn, metres").toBeLessThan(0);
    const nearAt = far + reach - 0.002;
    const nearCase = tried([eyes[0] + u[0] * nearAt, eyes[1] + u[1] * nearAt, eyes[2] + u[2] * nearAt]);
    expect(nearCase.from, "near: the wrist is inside the gate, metres").toBeLessThan(HEAD_GATE_M);
    expect(nearCase.read, "near: reads of his row").toBe(1);
    expect(nearCase.head.half, "near: the solid is the head as drawn").toEqual(ex.half);
    expect(dist(nearCase.head.c, ex.c), "near: the solid's middle from the drawn head's, metres").toBeLessThan(1e-9);
    expect(nearCase.depth, "near: the fingertip's depth in the head as drawn, metres").toBeGreaterThan(0.001);
    expect(nearCase.depth, "near: the fingertip's depth in the head as drawn, metres").toBeLessThan(0.003);
    expect(nearCase.kept.moved, "near: the hands' keepOut moves the wrist out").toBe(true);
    expect(nearCase.kept.by?.name, "near: what held the hand back").toBe("Sal.head");
    // The sum that needs no night: the farthest the head's middle went, its largest half size and the hand's reach.
    const sum = lean + Math.max(ex.half[0], ex.half[1], ex.half[2]) + reach;
    expect(sum, "the middle's farthest lean, the largest half size and the open hand's reach together, metres").toBeLessThanOrEqual(HEAD_GATE_M);
    // OUT OF HIS CHAIR, THE SAME THREE CASES (B8392). His head as it stood farthest from his eyes while he took the
    // money, in the same counted row. The wrist where the open hand's fingertip stands 2 mm in the skin at the
    // head's farthest point from his eyes: outside the gate at his eyes. PLAIN: his row names another action: his
    // head is not read (the head is not there on such a tick). TAKING: his row names the action: read once, the
    // solid is the head as drawn and keepOut moves the wrist out, held back by "Sal.head". FAR: the action named
    // and the wrist 1 micrometre outside the second middle's reach, on the side away from his eyes: not read.
    expect(outExtreme, "he took the money within the serve's ticks").not.toBeNull();
    const ox = outExtreme!;
    const ou: Vec3 = [(ox.at[0] - eyes[0]) / ox.far, (ox.at[1] - eyes[1]) / ox.far, (ox.at[2] - eyes[2]) / ox.far];
    const oturn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(tip[0] / tipLen, tip[1] / tipLen, tip[2] / tipLen), new THREE.Vector3(-ou[0], -ou[1], -ou[2]));
    const od: Vec3 = rot([oturn.x, oturn.y, oturn.z, oturn.w], [tip[0], tip[1], tip[2]]);
    other.rows.Sal.headDrawn = { p: ox.c, q: ox.q, halfM: ox.half, radiusM: Math.min(ox.half[0], ox.half[1], ox.half[2]) };
    const outTried = (wrist: Vec3, action: string) => {
      other.rows.Sal.action = action;
      other.put("right", wrist);
      const was = other.reads.Sal.headDrawn + other.reads.Sal.head;
      const solids = tablePort.solids(other.world);
      const read = other.reads.Sal.headDrawn + other.reads.Sal.head - was;
      const kept = keepOut(wrist, [{ d: od, r: HAND.tipRadius }], layout.feltY, layout.tableRadius, solids, { feltRadius: layout.feltRadius ?? layout.tableRadius, railRise: layout.railRise ?? 0 });
      const depth = eggDepth(ox.c, ox.q, ox.half, [wrist[0] + od[0], wrist[1] + od[1], wrist[2] + od[2]], HAND.tipRadius, out);
      return { read, kept, depth, from: dist(wrist, eyes), fromSecond: dist(wrist, second), head: solids.find((s) => s.name === "Sal.head") as Ball };
    };
    const touchAt = ox.far + reach - 0.002;
    const touch: Vec3 = [eyes[0] + ou[0] * touchAt, eyes[1] + ou[1] * touchAt, eyes[2] + ou[2] * touchAt];
    const was = other.rows.Sal.action ?? "idle";
    expect(was, "the counted night's Sal is not taking money").not.toBe(leanGate.action);
    const plainCase = outTried(touch, was);
    expect(plainCase.from, "plain: the wrist is outside the gate at his eyes, metres").toBeGreaterThan(HEAD_GATE_M);
    expect(plainCase.fromSecond, "plain: the wrist is inside the second middle's reach, metres").toBeLessThan(HEAD_GATE_M);
    expect(plainCase.read, "plain: reads of his head with another action named").toBe(0);
    const takingCase = outTried(touch, leanGate.action);
    expect(takingCase.read, "taking: reads of his head").toBe(1);
    expect(takingCase.head.half, "taking: the solid is the head as drawn").toEqual(ox.half);
    expect(dist(takingCase.head.c, ox.c), "taking: the solid's middle from the drawn head's, metres").toBeLessThan(1e-9);
    expect(takingCase.depth, "taking: the fingertip's depth in the head as drawn, metres").toBeGreaterThan(0.001);
    expect(takingCase.depth, "taking: the fingertip's depth in the head as drawn, metres").toBeLessThan(0.003);
    expect(takingCase.kept.moved, "taking: the hands' keepOut moves the wrist out").toBe(true);
    expect(takingCase.kept.by?.name, "taking: what held the hand back").toBe("Sal.head");
    const away = dist(second, eyes);
    const ov: Vec3 = [(second[0] - eyes[0]) / away, (second[1] - eyes[1]) / away, (second[2] - eyes[2]) / away];
    const farOut = outTried([second[0] + ov[0] * (HEAD_GATE_M + 1e-6), second[1] + ov[1] * (HEAD_GATE_M + 1e-6), second[2] + ov[2] * (HEAD_GATE_M + 1e-6)], leanGate.action);
    expect(farOut.read, "far, taking: reads of his head with the wrist outside both").toBe(0);
    const justIn = outTried([second[0] + ov[0] * (HEAD_GATE_M - 1e-6), second[1] + ov[1] * (HEAD_GATE_M - 1e-6), second[2] + ov[2] * (HEAD_GATE_M - 1e-6)], leanGate.action);
    expect(justIn.from, "just inside the second middle's reach: outside the gate at his eyes, metres").toBeGreaterThan(HEAD_GATE_M);
    expect(justIn.read, "just inside the second middle's reach, taking: reads of his head").toBe(1);
    other.rows.Sal.action = was;
    console.log(
      `[head-gate] out of his chair, the extreme, tick ${outTick}: the wrist ${(plainCase.from * 1000).toFixed(1)} mm from his eyes and ${(plainCase.fromSecond * 1000).toFixed(1)} mm from the second middle; ` +
        `plain ("${was}"): reads ${plainCase.read}; taking: reads ${takingCase.read}, the fingertip ${(takingCase.depth * 1000).toFixed(2)} mm in, pushed out by ${takingCase.kept.by?.name}; ` +
        `1 micrometre outside the second reach, taking: reads ${farOut.read}; 1 micrometre inside: reads ${justIn.read}`,
    );
    // The hands' gate names nothing of the shop: its look is the shop's own (the lead's B8276).
    expect(/from "\.\.\/shop/.test(readFileSync(repoPath("src", "hands", "head-ball.ts"), "utf8")), "src/hands/head-ball.ts reads the shop").toBe(false);
    console.log(
      `[head-gate] the extreme, tick ${farTick}: far case, wrist ${(farCase.from * 1000).toFixed(3)} mm from his eyes: reads ${farCase.read}, moved ${farCase.kept.moved}, the fingertip ${(-farCase.depth * 1000).toFixed(1)} mm clear of the drawn head; ` +
        `near case, wrist ${(nearCase.from * 1000).toFixed(1)} mm: reads ${nearCase.read}, the fingertip ${(nearCase.depth * 1000).toFixed(2)} mm in, pushed out ${(dist(nearCase.kept.p, [eyes[0] + u[0] * nearAt, eyes[1] + u[1] * nearAt, eyes[2] + u[2] * nearAt]) * 1000).toFixed(2)} mm by ${nearCase.kept.by?.name}; ` +
        `the middle's farthest lean ${(lean * 1000).toFixed(1)} mm, with the largest half size and the reach ${(sum * 1000).toFixed(1)} mm`,
    );
  });

  for (const tier of ["rough", "film"] as const) it.skipIf(!builtOnDisk(tier) || !TAKE_OFF_ON_TREE)(`${tier}: the lean at the take-off: on every tick the farthest point of his head as it is drawn, with the open hand's reach, lies inside the gate`, async () => {
    const sal = await joinFromDisk(tier);
    placesOf(sal, { body: "", head: "" });
    sal.root.updateMatrixWorld(true);
    const own = sal.head.root.worldToLocal(new THREE.Vector3(salPlaces.head.centre[0], salPlaces.head.centre[1], salPlaces.head.centre[2]));
    const ownQ = new THREE.Quaternion();
    sal.head.root.matrixWorld.decompose(new THREE.Vector3(), ownQ, new THREE.Vector3());
    ownQ.invert();
    const half: Vec3 = [salPlaces.head.halfSize[0]!, salPlaces.head.halfSize[1]!, salPlaces.head.halfSize[2]!];
    seatSal(sal, config);
    const night = await serveNight();
    const world = night.engine.world as World;
    const eyes = eyesOf("Sal");
    const reach = handReach();
    const c = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const scratch = new THREE.Vector3();
    const drawnFar = (): number => {
      sal.drawAt(world as never, world.tick);
      sal.root.updateMatrixWorld(true);
      c.copy(own).applyMatrix4(sal.head.root.matrixWorld);
      sal.head.root.matrixWorld.decompose(scratch, q, scratch);
      q.multiply(ownQ);
      return farOf(eyes, [c.x, c.y, c.z], [q.x, q.y, q.z, q.w], half);
    };
    let rest = 0;
    for (const rested of throughServe(night)) {
      const f = drawnFar();
      rest = rested ? Math.max(rest, f) : 0;
    }
    const thing = world.shop.bought[0]?.uid;
    expect(thing, "the clippers were served and stand on the table").toBeDefined();
    const since = world.tick + 1;
    let far = 0;
    let farTick = -1;
    for (let t = 0; t < TAKE_OFF_TICKS; t++) {
      night.engine.step(1);
      // the shop's field, named here: the shop's own step clears it where no order waits, so it is put before each draw
      (world.shop as unknown as { takeOff: { thing: string; since: number } | null }).takeOff = { thing: thing!, since };
      const f = drawnFar();
      if (f > far) {
        far = f;
        farTick = world.tick;
      }
    }
    console.log(
      `[head-gate] the take-off of ${thing}, ${TAKE_OFF_TICKS} ticks: the drawn head's farthest point from Sal's eyes of the layout ${far.toFixed(4)} m on tick ${farTick} ` +
        `(${rest.toFixed(4)} m on the 60 ticks before it); the open hand's reach ${reach.toFixed(4)} m; together ${(far + reach).toFixed(4)} m against the gate's ${HEAD_GATE_M} m`,
    );
    expect(far, "he leans at the take-off: the drawn head goes farther from his eyes of the layout than at rest, metres").toBeGreaterThan(rest + 0.05);
    expect(far + reach, "the drawn head's farthest point from his eyes plus the open hand's reach, metres").toBeLessThanOrEqual(HEAD_GATE_M);
  }, 120000);
});

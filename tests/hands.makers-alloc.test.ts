// B2023 (3): the four makers of the hands (rot and qAxis of src/hands/math.ts, fingerChain and thumbChain of
// src/hands/skeleton.ts) write into kept arrays instead of new ones, and their answers stay the same bit for bit.
//
// HOW IT COUNTS: the counting harness of tests/ui.steady-alloc (the page's builder, agent/ui-b1659-trial-e 58c1d720):
// the two files are turned to JavaScript, every array and every object written in them is wrapped in a counter, and
// the counted copies are loaded beside the real ones. What is counted is therefore every `[...]` and `{...}` that
// runs inside these two files, and nothing made outside them.
//
// HOW IT COMPARES: the makers as they stood before this row (commit d96f7f73) are written out below, and every number
// of every answer is held against them with Object.is over a grid of sides, fingers, curls and turns.
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type {
  FiveFingers,
  HandSide,
  Pose,
  Quat,
  Vec3,
} from "../src/core/world";
import { qAxis, rot } from "../src/hands/math";
import {
  fingerAdductAngle,
  fingerChain,
  fingerJointAngles,
  HAND,
  THUMB_SIDE,
  thumbChain,
  thumbJointAngles,
} from "../src/hands/skeleton";

const req = createRequire(import.meta.url);
type Counts = { arr: number; obj: number };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Counted = {
  math: any;
  skeleton: any;
  counts: Counts;
  cleanup: () => void;
};

const loadCounted = async (): Promise<Counted> => {
  const esbuild = req("esbuild");
  const { parseSync } = await import("rolldown/experimental");
  const { walk } = await import("estree-walker");
  const MagicString = (await import("magic-string")).default;
  const root = path.resolve(
    path.dirname(new URL(import.meta.url).pathname),
    "..",
  );
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vrpoker-hands-alloc-"));
  const counts: Counts = { arr: 0, obj: 0 };
  const g = globalThis as unknown as Record<string, unknown>;
  g.__handsCArr = (v: unknown) => {
    counts.arr++;
    return v;
  };
  g.__handsCObj = (v: unknown) => {
    counts.obj++;
    return v;
  };
  const instrument = (name: string) => {
    const raw = fs.readFileSync(
      path.join(root, "src/hands", `${name}.ts`),
      "utf8",
    );
    const { code } = esbuild.transformSync(raw, {
      loader: "ts",
      target: "es2022",
      format: "esm",
    });
    const ast = parseSync(`${name}.mjs`, code).program;
    const ms = new MagicString(code);
    for (const stmt of ast.body as Array<{
      type: string;
      source?: { type: string; value: string; start: number; end: number };
    }>) {
      if (stmt.type !== "ImportDeclaration" || stmt.source?.type !== "Literal")
        continue;
      if (stmt.source.value === "./math")
        ms.overwrite(stmt.source.start, stmt.source.end, `"./math.mjs"`);
      else
        throw new Error(
          `src/hands/${name}.ts imports ${stmt.source.value}: the row counts only math.ts and skeleton.ts`,
        );
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    walk(ast as any, {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      enter(node: any) {
        if (node.type === "ArrayExpression") {
          ms.prependLeft(node.start, "globalThis.__handsCArr((");
          ms.appendRight(node.end, "))");
        } else if (node.type === "ObjectExpression") {
          ms.prependLeft(node.start, "globalThis.__handsCObj((");
          ms.appendRight(node.end, "))");
        } else if (
          node.type === "NewExpression" ||
          (node.type === "CallExpression" &&
            node.callee?.type === "MemberExpression" &&
            !node.callee.computed &&
            ["map", "filter", "slice", "concat"].includes(
              node.callee.property?.name,
            ))
        ) {
          ms.prependLeft(node.start, "globalThis.__handsCArr((");
          ms.appendRight(node.end, "))");
        }
      },
    });
    fs.writeFileSync(path.join(dir, `${name}.mjs`), ms.toString());
  };
  instrument("math");
  instrument("skeleton");
  const skeleton = await import(path.join(dir, "skeleton.mjs"));
  const math = await import(path.join(dir, "math.mjs"));
  return {
    math,
    skeleton,
    counts,
    cleanup: () => fs.rmSync(dir, { recursive: true, force: true }),
  };
};

// ---- the makers as they stood at d96f7f73, written out ----
const oAdd = (a: Vec3, b: Vec3): Vec3 => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];
const oSub = (a: Vec3, b: Vec3): Vec3 => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
];
const oScale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const oDot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const oCross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const oNorm = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return Number.isFinite(l) && l > 1e-12 ? oScale(a, 1 / l) : [0, 0, 0];
};
const oQMul = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const oQAxis = (axis: Vec3, angle: number): Quat => {
  const n = oNorm(axis);
  const s = Math.sin(angle / 2);
  return [n[0] * s, n[1] * s, n[2] * s, Math.cos(angle / 2)];
};
const oRot = (q: Quat, v: Vec3): Vec3 => {
  const u: Vec3 = [q[0], q[1], q[2]];
  const t = oScale(oCross(u, v), 2);
  return oAdd(oAdd(v, oScale(t, q[3])), oCross(u, t));
};
const oFingerChain = (side: HandSide, finger: number, curl: number): Vec3[] => {
  const t = THUMB_SIDE(side);
  const i = finger - 1;
  const b = HAND.bones[i];
  const knuckle: Vec3 = [t * HAND.knuckleX[i], 0, HAND.knuckleZ];
  const qAdd = oQAxis([0, t, 0], fingerAdductAngle(finger, curl));
  const seg = (a: number, length: number): Vec3 =>
    oRot(oQAxis([-1, 0, 0], a), oRot(qAdd, [0, 0, -length]));
  const [j1a, j2a, j3a] = fingerJointAngles(finger, curl);
  const a1 = j1a;
  const a2 = a1 + j2a;
  const a3 = a2 + j3a;
  const j1 = oAdd(knuckle, seg(a1, b[0]));
  const j2 = oAdd(j1, seg(a2, b[1]));
  return [knuckle, j1, j2, oAdd(j2, seg(a3, b[2]))];
};
const oThumbChain = (side: HandSide, curl: number, around = 0): Vec3[] => {
  const t = THUMB_SIDE(side);
  const d0 = oNorm([
    t * HAND.thumbStraight[0],
    HAND.thumbStraight[1],
    HAND.thumbStraight[2],
  ]);
  const base: Vec3 = [
    t * HAND.thumbBase[0],
    HAND.thumbBase[1],
    HAND.thumbBase[2],
  ];
  const a = thumbJointAngles(curl, around);
  const q1 = oQMul(oQAxis([-1, 0, 0], a.cmcX), oQAxis([0, t, 0], a.cmcY));
  const q2 = oQMul(
    oQMul(oQAxis([-1, 0, 0], a.mcpX), oQAxis([0, t, 0], a.mcpY)),
    q1,
  );
  const q3 = oQMul(
    oQMul(oQAxis([-1, 0, 0], a.ipX), oQAxis([0, t, 0], a.ipY)),
    q2,
  );
  const j1 = oAdd(base, oScale(oRot(q1, d0), HAND.thumbBones[0]));
  const j2 = oAdd(j1, oScale(oRot(q2, d0), HAND.thumbBones[1]));
  return [base, j1, j2, oAdd(j2, oScale(oRot(q3, d0), HAND.thumbBones[2]))];
};
void oSub;
void oDot;

/** How many numbers of `got` are not the very number of `want` (Object.is, so -0 is not 0). */
const off = (
  got: readonly (number | readonly number[])[],
  want: readonly (number | readonly number[])[],
): number => {
  let n = got.length === want.length ? 0 : 1;
  for (let i = 0; i < want.length; i++) {
    const a = got[i];
    const b = want[i];
    if (typeof b === "number") n += Object.is(a, b) ? 0 : 1;
    else n += Array.isArray(a) ? off(a as number[], b as number[]) : 1;
  }
  return n;
};
/** A fixed row of numbers in -1 to 1 (a counting rule, no chance in it). */
const numbers = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2147483648 - 1;
  };
};
const SIDES: HandSide[] = ["left", "right"];
const chain4 = (): Vec3[] => [
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
];

describe("the four makers of the hands: rot, qAxis, fingerChain, thumbChain", () => {
  let c: Counted;
  const made = (f: () => unknown): Counts => {
    c.counts.arr = 0;
    c.counts.obj = 0;
    f();
    return { arr: c.counts.arr, obj: c.counts.obj };
  };
  beforeAll(async () => {
    c = await loadCounted();
  });
  afterAll(() => c?.cleanup());

  it("make no array where a kept one is handed to them, and only the answer's own where none is", () => {
    const q: Quat = [0.1, -0.2, 0.3, 0.9273618495495703];
    const v: Vec3 = [0.3, -0.4, 0.5];
    const axis: Vec3 = [0, 1, 0];
    const keptV: Vec3 = [0, 0, 0];
    const keptQ: Quat = [0, 0, 0, 1];
    const kept = chain4();
    const rows: string[] = [];
    const worst = {
      keptArr: 0,
      bareRot: 0,
      bareAxis: 0,
      bareFinger: 0,
      bareThumb: 0,
    };
    const see = (name: string, withKept: Counts, bare: Counts) => {
      rows.push(
        `${name}: arrays made with a kept one handed in ${withKept.arr}, with none ${bare.arr}; objects ${withKept.obj} and ${bare.obj}`,
      );
      worst.keptArr = Math.max(worst.keptArr, withKept.arr);
    };
    {
      const a = made(() => c.math.rot(q, v, keptV));
      const b = made(() => c.math.rot(q, v));
      see("rot", a, b);
      worst.bareRot = b.arr;
    }
    {
      const a = made(() => c.math.qAxis(axis, 0.7, keptQ));
      const b = made(() => c.math.qAxis(axis, 0.7));
      see("qAxis", a, b);
      worst.bareAxis = b.arr;
    }
    for (const side of SIDES) {
      for (let f = 1; f <= 4; f++)
        for (const curl of [0, 0.31, 0.62, 1]) {
          const a = made(() => c.skeleton.fingerChain(side, f, curl, kept));
          const b = made(() => c.skeleton.fingerChain(side, f, curl));
          if (f === 1 && curl === 0.31) see(`fingerChain ${side}`, a, b);
          worst.keptArr = Math.max(worst.keptArr, a.arr);
          worst.bareFinger = Math.max(worst.bareFinger, b.arr);
        }
      for (const curl of [0, 0.31, 0.5, 0.62, 1])
        for (const around of [0, 0.5, 1]) {
          const a = made(() => c.skeleton.thumbChain(side, curl, around, kept));
          const b = made(() => c.skeleton.thumbChain(side, curl, around));
          if (curl === 0.31 && around === 0) see(`thumbChain ${side}`, a, b);
          worst.keptArr = Math.max(worst.keptArr, a.arr);
          worst.bareThumb = Math.max(worst.bareThumb, b.arr);
        }
    }
    for (const r of rows) console.log(r);
    console.log(
      `the most arrays one call made: with a kept one ${worst.keptArr} (bar 0); with none: rot ${worst.bareRot} (bar 1), qAxis ${worst.bareAxis} (bar 1), fingerChain ${worst.bareFinger} (bar 5), thumbChain ${worst.bareThumb} (bar 5)`,
    );
    expect(
      worst.keptArr,
      "arrays made by a maker that was handed a kept one",
    ).toBe(0);
    expect(
      worst.bareRot,
      "arrays made by rot with none handed in: its answer",
    ).toBe(1);
    expect(
      worst.bareAxis,
      "arrays made by qAxis with none handed in: its answer",
    ).toBe(1);
    expect(
      worst.bareFinger,
      "arrays made by fingerChain with none handed in: its four points and their row",
    ).toBe(5);
    expect(
      worst.bareThumb,
      "arrays made by thumbChain with none handed in: its four points and their row",
    ).toBe(5);
  });

  // Before the kept arrays (MEASURED by this row on d96f7f73): shownCurls 123, pinchPointLocal 123, handPoints 647,
  // jointsOf 1065. What jointsOf still makes is its own (each joint's place and the turn of its bone, 25 joints):
  // none of it comes from the four makers.
  it("the hand's readers make these arrays a call and no more: shownCurls 1, pinchPointLocal 1, handPoints 16, jointsOf 308", () => {
    const wrist: Pose = { p: [0.1, 0.9, 0.4], q: oQAxis([0.2, 1, 0.1], 0.6) };
    const curl: FiveFingers = [0.3, 0.45, 0.2, 0.25, 0.3];
    const pinched: FiveFingers = [0.5, 0.8, 0.2, 0.25, 0.3];
    const k = c.skeleton;
    const got = {
      shownCurls: Math.max(
        made(() => k.shownCurls(0, curl)).arr,
        made(() => k.shownCurls(1, pinched)).arr,
        made(() => k.shownCurls(0.4, pinched)).arr,
      ),
      pinchPointLocal: Math.max(
        made(() => k.pinchPointLocal("left")).arr,
        made(() => k.pinchPointLocal("right")).arr,
      ),
      handPoints: Math.max(
        made(() => k.handPoints("left", wrist, 0, curl)).arr,
        made(() => k.handPoints("right", wrist, 1, pinched, 0.5)).arr,
      ),
      jointsOf: Math.max(
        made(() => k.jointsOf("left", wrist, 0, curl)).arr,
        made(() => k.jointsOf("right", wrist, 1, pinched, 0.5)).arr,
      ),
    };
    console.log(
      `arrays made in math.ts and skeleton.ts by one call: shownCurls ${got.shownCurls}, pinchPointLocal ${got.pinchPointLocal}, handPoints ${got.handPoints}, jointsOf ${got.jointsOf}`,
    );
    expect(got.shownCurls, "shownCurls: its answer").toBeLessThanOrEqual(1);
    expect(
      got.pinchPointLocal,
      "pinchPointLocal: its answer",
    ).toBeLessThanOrEqual(1);
    expect(got.handPoints, "handPoints").toBeLessThanOrEqual(BAR_HAND_POINTS);
    expect(got.jointsOf, "jointsOf").toBeLessThanOrEqual(BAR_JOINTS_OF);
  });

  it("answer the same bit for bit as before, with a kept array and without", () => {
    const next = numbers(20261206);
    let differ = 0;
    let read = 0;
    const keptV: Vec3 = [0, 0, 0];
    const keptQ: Quat = [0, 0, 0, 1];
    for (let i = 0; i < 20000; i++) {
      const q: Quat = [next(), next(), next(), next()];
      const v: Vec3 = [next() * 3, next() * 3, next() * 3];
      const want = oRot(q, v);
      differ += off(rot(q, v), want);
      const out = (rot as (q: Quat, v: Vec3, out?: Vec3) => Vec3)(q, v, keptV);
      differ += out === keptV ? off(out, want) : 3;
      // the kept one may be the very vector that is turned
      const same: Vec3 = [v[0], v[1], v[2]];
      differ += off(
        (rot as (q: Quat, v: Vec3, out?: Vec3) => Vec3)(q, same, same),
        want,
      );
      const axis: Vec3 = i % 97 === 0 ? [0, 0, 0] : [next(), next(), next()];
      const angle = next() * 7;
      const wantQ = oQAxis(axis, angle);
      differ += off(qAxis(axis, angle), wantQ);
      const outQ = (qAxis as (a: Vec3, angle: number, out?: Quat) => Quat)(
        axis,
        angle,
        keptQ,
      );
      differ += outQ === keptQ ? off(outQ, wantQ) : 4;
      read += 5;
    }
    const kept = chain4();
    type Chain = (side: HandSide, a: number, b: number, out?: Vec3[]) => Vec3[];
    for (const side of SIDES) {
      for (let f = 1; f <= 4; f++)
        for (let n = -100; n <= 1200; n++) {
          const curl = n / 1000;
          const want = oFingerChain(side, f, curl);
          differ += off(fingerChain(side, f, curl), want);
          const out = (fingerChain as Chain)(side, f, curl, kept);
          differ += out === kept ? off(out, want) : 12;
          read += 2;
        }
      for (const around of [0, 0.25, 0.5, 1, 1.5])
        for (let n = -20; n <= 240; n++) {
          const curl = n / 200;
          const want = oThumbChain(side, curl, around);
          differ += off(thumbChain(side, curl, around), want);
          const out = (thumbChain as unknown as Chain)(
            side,
            curl,
            around,
            kept,
          );
          differ += out === kept ? off(out, want) : 12;
          read += 2;
        }
    }
    console.log(
      `answers read against the makers as they stood: ${read}; numbers that differ: ${differ}`,
    );
    expect(
      differ,
      "numbers that are not the very number the maker gave before",
    ).toBe(0);
  });

  it("an answer given without a kept array is the caller's own: a later call does not change it", () => {
    const a = thumbChain("left", 0.2);
    const was = JSON.stringify(a);
    const b = fingerChain("left", 1, 0.3);
    const wasB = JSON.stringify(b);
    thumbChain("left", 0.9, 1);
    thumbChain("right", 0.5);
    for (let f = 1; f <= 4; f++) fingerChain("left", f, 0.8);
    const r = rot([0, 0.6, 0, 0.8], [1, 2, 3]);
    const wasR = JSON.stringify(r);
    rot([0.6, 0, 0, 0.8], [3, 2, 1]);
    expect(JSON.stringify(a)).toBe(was);
    expect(JSON.stringify(b)).toBe(wasB);
    expect(JSON.stringify(r)).toBe(wasR);
    expect(a[0]).not.toBe(thumbChain("left", 0.2)[0]);
  });
});

const BAR_HAND_POINTS = 16;
const BAR_JOINTS_OF = 308;

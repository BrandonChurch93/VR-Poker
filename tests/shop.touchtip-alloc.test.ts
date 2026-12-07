// THE FINGERTIP OF THE SHOP'S TOUCH MAKES NO CHAIN (the lead's B2045, 4).
//
// src/shop/touch.ts asks on every tick, for each hand, where the index fingertip is (`indexTipOf`). It asked the
// hands for a new chain of four points each time: 4.98 MB over a night of 7,200 ticks, MEASURED by the hands'
// builder on the scratch merge 8061ccd4. From the hands' 3c9413ca on, `fingerChain` writes into four kept points
// handed to it as its 4th argument; `indexTipOf` hands it the shop's own four.
//
// HOW IT COUNTS: the counting harness of tests/ui.steady-alloc (the page's builder), as tests/hands.makers-alloc
// carries it: src/hands/math.ts, src/hands/skeleton.ts and src/shop/touch.ts are turned to JavaScript, every array
// and every object written in them is wrapped in a counter, and the counted copies are loaded beside the real ones.
// What touch.ts takes from any other file it takes from the real file. What is counted is every `[...]`, `{...}`,
// `new`, map, filter, slice and concat that runs inside the three files, and nothing made outside them.
//
// What one call still makes, and why: the hands' `shownCurls` makes its answer (1 array, the hands' own), and the
// fingertip itself is 1 new array (made in the hands' `rot`, for `toRoom`) where the caller hands it no array to
// write into. The reader hands it one from B2078 (4) on (tests/shop.finger-alloc.test.ts), and copies the
// fingertip into its latch for the next tick. The chain's 5 (four points and their list)
// are the ones that go: 7 arrays a call before, 2 after. The hands' `shownCurls` also makes objects of its own (the
// thumb's angles, one to each curl it tries); they are the hands' and this row reads them without holding them.
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FiveFingers, HandSide, Pose, Vec3 } from "../src/core/world";
import { handPoints } from "../src/hands/skeleton";
import { indexTipOf } from "../src/shop/touch";

const req = createRequire(import.meta.url);
/** Arrays and objects made, by the file they are written in: the shop's touch.ts, and the hands' two together. */
type Counts = { touchArr: number; touchObj: number; handsArr: number; handsObj: number };
type IndexTipOf = (side: HandSide, wrist: Pose, pinch: number, curl: FiveFingers) => Vec3;
interface Counted { touch: { indexTipOf: IndexTipOf }; counts: Counts; cleanup: () => void }

const HANDS = ["../hands/math", "../hands/skeleton", "./math"];

const loadCounted = async (): Promise<Counted> => {
  const esbuild = req("esbuild");
  const { parseSync } = await import("rolldown/experimental");
  const { walk } = await import("estree-walker");
  const MagicString = (await import("magic-string")).default;
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vrpoker-shop-touch-alloc-"));
  const counts: Counts = { touchArr: 0, touchObj: 0, handsArr: 0, handsObj: 0 };
  const g = globalThis as unknown as Record<string, unknown>;
  g.__shopTouchCArr = (v: unknown, touch: boolean) => { if (touch) counts.touchArr++; else counts.handsArr++; return v; };
  g.__shopTouchCObj = (v: unknown, touch: boolean) => { if (touch) counts.touchObj++; else counts.handsObj++; return v; };
  // The real files touch.ts takes from, other than the hands' two: loaded here and handed to the counted copy.
  const real: Record<string, Record<string, unknown>> = {
    "../core/config": await import("../src/core/config"),
    "./card": await import("../src/shop/card"),
    "./catalog": await import("../src/shop/catalog"),
  };
  g.__shopTouchReal = real;
  const instrument = (file: string, name: string): void => {
    const raw = fs.readFileSync(path.join(root, file), "utf8");
    const { code } = esbuild.transformSync(raw, { loader: "ts", target: "es2022", format: "esm" });
    const ast = parseSync(`${name}.mjs`, code).program;
    const ms = new MagicString(code);
    for (const stmt of ast.body as Array<{ type: string; start: number; end: number; source?: { type: string; value: string; start: number; end: number }; specifiers?: Array<{ type: string; imported?: { name: string }; local: { name: string } }> }>) {
      if (stmt.type !== "ImportDeclaration" || stmt.source?.type !== "Literal") continue;
      const from = stmt.source.value;
      if (HANDS.includes(from)) {
        ms.overwrite(stmt.source.start, stmt.source.end, `"./${from.endsWith("math") ? "math" : "skeleton"}.mjs"`);
        continue;
      }
      if (!(from in real)) throw new Error(`${file} imports ${from}: the row hands it only ${Object.keys(real).join(", ")} and the hands' two files`);
      const takes = (stmt.specifiers ?? []).map((s) => {
        if (s.type !== "ImportSpecifier" || !s.imported) throw new Error(`${file}: an import of ${from} that is not by name`);
        if (!(s.imported.name in real[from])) throw new Error(`${file}: ${from} has no ${s.imported.name}`);
        return `${JSON.stringify(s.imported.name)}: ${s.local.name}`;
      });
      ms.overwrite(stmt.start, stmt.end, `const { ${takes.join(", ")} } = globalThis.__shopTouchReal[${JSON.stringify(from)}];`);
    }
    walk(ast as never, {
      enter(node: { type: string; start: number; end: number; callee?: { type: string; computed?: boolean; property?: { name?: string } } }) {
        if (node.type === "ArrayExpression") {
          ms.prependLeft(node.start, "globalThis.__shopTouchCArr((");
          ms.appendRight(node.end, `), ${name === "touch"})`);
        } else if (node.type === "ObjectExpression") {
          ms.prependLeft(node.start, "globalThis.__shopTouchCObj((");
          ms.appendRight(node.end, `), ${name === "touch"})`);
        } else if (
          node.type === "NewExpression" ||
          (node.type === "CallExpression" && node.callee?.type === "MemberExpression" && !node.callee.computed && ["map", "filter", "slice", "concat"].includes(node.callee.property?.name ?? ""))
        ) {
          ms.prependLeft(node.start, "globalThis.__shopTouchCArr((");
          ms.appendRight(node.end, `), ${name === "touch"})`);
        }
      },
    } as never);
    fs.writeFileSync(path.join(dir, `${name}.mjs`), ms.toString());
  };
  instrument("src/hands/math.ts", "math");
  instrument("src/hands/skeleton.ts", "skeleton");
  instrument("src/shop/touch.ts", "touch");
  const touch = (await import(path.join(dir, "touch.mjs"))) as { indexTipOf: IndexTipOf };
  return { touch, counts, cleanup: () => fs.rmSync(dir, { recursive: true, force: true }) };
};

/** A small seeded generator (mulberry32), so the poses are the same on every run. */
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const poses = (n: number, seed: number): { wrist: Pose; pinch: number; curl: FiveFingers }[] => {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const q = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1, r() * 2 - 1];
    const len = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
    return {
      wrist: { p: [r() * 2 - 1, r() * 2, r() * 2 - 1], q: [q[0] / len, q[1] / len, q[2] / len, q[3] / len] } as Pose,
      pinch: r(),
      curl: [r(), r(), r(), r(), r()] as unknown as FiveFingers,
    };
  });
};

describe("the index fingertip of the shop's touch makes no chain of its own (B2045, 4)", () => {
  let c: Counted;
  beforeAll(async () => { c = await loadCounted(); });
  afterAll(() => { c?.cleanup(); delete (globalThis as unknown as Record<string, unknown>).__shopTouchReal; });

  it("one call of indexTipOf makes no array and no object in the shop's touch, and 2 arrays in the hands' two files: the shown curls and the fingertip itself, and no point of a chain", () => {
    const made: string[] = [];
    const objects = new Map<number, number>();
    const arrays = new Set<string>();
    for (const [i, p] of poses(200, 2045).entries()) {
      for (const side of ["left", "right"] as const) {
        Object.assign(c.counts, { touchArr: 0, touchObj: 0, handsArr: 0, handsObj: 0 });
        c.touch.indexTipOf(side, p.wrist, p.pinch, p.curl);
        objects.set(c.counts.handsObj, (objects.get(c.counts.handsObj) ?? 0) + 1);
        arrays.add(`touch.ts ${c.counts.touchArr} arrays and ${c.counts.touchObj} objects, the hands' two files ${c.counts.handsArr} arrays`);
        if (c.counts.touchArr !== 0 || c.counts.touchObj !== 0 || c.counts.handsArr !== 2) made.push(`${side} pose ${i}: touch.ts ${c.counts.touchArr} arrays and ${c.counts.touchObj} objects, the hands' files ${c.counts.handsArr} arrays`);
      }
    }
    // The hands' objects are the hands' own (the thumb's angles, one to each curl shownCurls tries): read, not held.
    console.log(`MEASURED one call of indexTipOf over 400 calls (tests/shop.touchtip-alloc.test.ts): ${[...arrays].join("; ")}; objects in the hands' two files, and in how many calls: ${[...objects].sort((a, b) => a[0] - b[0]).map(([n, calls]) => `${n} in ${calls}`).join(", ")}`);
    expect(made.slice(0, 3), `${made.length} of 400 calls`).toEqual([]);
  });

  it("the fingertip is a new array each call where none is handed to it, and the earlier ones stand", () => {
    const ps = poses(50, 20451);
    const kept: { tip: Vec3; was: Vec3 }[] = [];
    for (const p of ps) for (const side of ["left", "right"] as const) {
      const tip = indexTipOf(side, p.wrist, p.pinch, p.curl);
      kept.push({ tip, was: [tip[0], tip[1], tip[2]] });
    }
    expect(new Set(kept.map((k) => k.tip)).size).toBe(kept.length);
    expect(kept.filter((k) => !Object.is(k.tip[0], k.was[0]) || !Object.is(k.tip[1], k.was[1]) || !Object.is(k.tip[2], k.was[2])).length).toBe(0);
  });

  it("the counted copy and the real one give handPoints' own fingertip, every number the same bits, the two hands asked turn about", () => {
    let differ = 0;
    for (const p of poses(2000, 20452)) {
      for (const side of ["left", "right", "left"] as const) {
        const want = handPoints(side, p.wrist, p.pinch, p.curl).tips[1];
        for (const got of [indexTipOf(side, p.wrist, p.pinch, p.curl), c.touch.indexTipOf(side, p.wrist, p.pinch, p.curl)]) {
          if (got.length !== 3 || !Object.is(got[0], want[0]) || !Object.is(got[1], want[1]) || !Object.is(got[2], want[2])) differ += 1;
        }
      }
    }
    expect(differ).toBe(0);
  });
});

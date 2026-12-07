// THE CARD'S HIT TEST KEEPS THE REGIONS OF THE CARD IT WAS LAST ASKED ABOUT.
//
// The shop's touch asks on every tick, for each hand whose fingertip is over the card's face, what is printed
// under it (`hitTestHouseCardUv`, from `fingerOnCard`). The hit test laid the whole card out anew each time: the
// tabs, the tiles, a box of four numbers and a press name to each. MEASURED by the shop's builder on the scratch
// merge c832752d with HeapProfiler sampling every 4096 bytes, collected objects counted, night.first seed 2,
// captions, autoplay, capture, 7,200 ticks, one reading: `getHouseCardLayout` 15.05 MB and the two makers of its
// tabs and tiles 2.51 and 1.04 MB, of 70.12 MB made in src/shop and 2,273.80 MB in all.
//
// HOW IT COUNTS: the counting harness of tests/ui.steady-alloc (the page's builder), as tests/hands.makers-alloc
// carries it: src/shop/card.ts and src/shop/catalog.ts are turned to JavaScript, every array and every object
// written in them is wrapped in a counter, and the counted copies are loaded beside the real ones. What the two
// take from any other file they take from the real file. What is counted is every `[...]`, `{...}`, `new`, map,
// filter, slice and concat that runs inside the two files, and nothing made outside them. A template string is
// not counted.
//
// THE KEY (the lead's B2078, 3): the regions are kept by everything the layout reads. The last row changes each of
// the five in place between two hit tests on one card and wants the new layout's answer, and for each it loads a
// copy of the file that keeps the regions without that key and sees the old answer come back there.
//
// What one hit test still makes: nothing. Its answer is kept with the region it is the answer for, made when the
// card is laid out and under the same key, and it cannot be written to, nor can its box; off the face and outside
// every region the answer is one kept answer for "nothing". Until Dec 7, 2026 each hit test made its answer anew, 1
// object, because the touch's reader kept it; the reader's answers are kept ones now (tests/shop.finger-alloc) and
// read the hit without writing to it.
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { config, type ShowcaseConfig } from "../src/core/config";
import { getHouseCardLayout, hitTestHouseCardUv, type HouseCardHitResult } from "../src/shop/card";
import { itemsInCategory, SHOP_CATEGORIES } from "../src/shop/catalog";
import { createHouseCardState, type HouseCardState } from "../src/shop/menu";

const req = createRequire(import.meta.url);
type Counts = { arrays: number; objects: number };
type HitTest = (u: number, v: number, state: Readonly<HouseCardState>, c?: ShowcaseConfig) => HouseCardHitResult;
/** One count for every counted copy this file loads. */
const counts: Counts = { arrays: 0, objects: 0 };
interface Counted { card: { hitTestHouseCardUv: HitTest }; counts: Counts; cleanup: () => void }

/**
 * The counted copy of the card's file. With `without`, the copy is the file with that one piece of the key taken
 * out of the kept regions' test (the words are swapped for `true`): a card that keeps its regions without that key.
 */
const loadCounted = async (without?: string): Promise<Counted> => {
  const esbuild = req("esbuild");
  const { parseSync } = await import("rolldown/experimental");
  const { walk } = await import("estree-walker");
  const MagicString = (await import("magic-string")).default;
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vrpoker-shop-hit-alloc-"));
  const g = globalThis as unknown as Record<string, unknown>;
  g.__shopHitCArr = (v: unknown) => { counts.arrays++; return v; };
  g.__shopHitCObj = (v: unknown) => { counts.objects++; return v; };
  // The real files the two take from: loaded here and handed to the counted copies.
  const real: Record<string, Record<string, unknown>> = {
    "../core/config": await import("../src/core/config"),
    "../talk/data": await import("../src/talk/data"),
  };
  g.__shopHitReal = real;
  const instrument = (file: string, name: string): void => {
    let raw = fs.readFileSync(path.join(root, file), "utf8");
    if (without !== undefined && name === "card") {
      if (raw.split(without).length !== 2) throw new Error(`${file} does not hold "${without}" exactly once: the row cannot take that key out`);
      raw = raw.replace(without, "true");
    }
    const { code } = esbuild.transformSync(raw, { loader: "ts", target: "es2022", format: "esm" });
    const ast = parseSync(`${name}.mjs`, code).program;
    const ms = new MagicString(code);
    for (const stmt of ast.body as Array<{ type: string; start: number; end: number; source?: { type: string; value: string; start: number; end: number }; specifiers?: Array<{ type: string; imported?: { name: string }; local: { name: string } }> }>) {
      if (stmt.type !== "ImportDeclaration" || stmt.source?.type !== "Literal") continue;
      const from = stmt.source.value;
      if (from === "./catalog") {
        ms.overwrite(stmt.source.start, stmt.source.end, `"./catalog.mjs"`);
        continue;
      }
      if (!(from in real)) throw new Error(`${file} imports ${from}: the row hands it only ${Object.keys(real).join(", ")} and the counted catalog`);
      const takes = (stmt.specifiers ?? []).map((s) => {
        if (s.type !== "ImportSpecifier" || !s.imported) throw new Error(`${file}: an import of ${from} that is not by name`);
        if (!(s.imported.name in real[from])) throw new Error(`${file}: ${from} has no ${s.imported.name}`);
        return `${JSON.stringify(s.imported.name)}: ${s.local.name}`;
      });
      ms.overwrite(stmt.start, stmt.end, `const { ${takes.join(", ")} } = globalThis.__shopHitReal[${JSON.stringify(from)}];`);
    }
    walk(ast as never, {
      enter(node: { type: string; start: number; end: number; callee?: { type: string; computed?: boolean; property?: { name?: string } } }) {
        if (node.type === "ArrayExpression") {
          ms.prependLeft(node.start, "globalThis.__shopHitCArr((");
          ms.appendRight(node.end, "))");
        } else if (node.type === "ObjectExpression") {
          ms.prependLeft(node.start, "globalThis.__shopHitCObj((");
          ms.appendRight(node.end, "))");
        } else if (
          node.type === "NewExpression" ||
          (node.type === "CallExpression" && node.callee?.type === "MemberExpression" && !node.callee.computed && ["map", "filter", "slice", "concat"].includes(node.callee.property?.name ?? ""))
        ) {
          ms.prependLeft(node.start, "globalThis.__shopHitCArr((");
          ms.appendRight(node.end, "))");
        }
      },
    } as never);
    fs.writeFileSync(path.join(dir, `${name}.mjs`), ms.toString());
  };
  instrument("src/shop/catalog.ts", "catalog");
  instrument("src/shop/card.ts", "card");
  const card = (await import(path.join(dir, "card.mjs"))) as { hitTestHouseCardUv: HitTest };
  return { card, counts, cleanup: () => fs.rmSync(dir, { recursive: true, force: true }) };
};

/** A small seeded generator (mulberry32), so the points are the same on every run. */
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** The hit test as it stood: the card laid out anew for each point. What every answer is held against. */
const asItStood = (u: number, v: number, state: Readonly<HouseCardState>, c: ShowcaseConfig = config): HouseCardHitResult => {
  if (!Number.isFinite(u) || !Number.isFinite(v) || u < 0 || u > 1 || v < 0 || v > 1) return { kind: "none" };
  for (const region of getHouseCardLayout(state, c).regions) {
    const [u0, v0, u1, v1] = region.uv;
    if (u >= u0 && u <= u1 && v >= v0 && v <= v1) return region.id !== undefined ? { kind: region.kind, id: region.id, press: region.press, uv: region.uv } : { kind: region.kind, press: region.press, uv: region.uv };
  }
  return { kind: "none" };
};

/** Every card the shop shows: each category's grid, and each thing's opened tile. */
const cards = (): HouseCardState[] => {
  const out: HouseCardState[] = [];
  for (const category of SHOP_CATEGORIES) {
    out.push({ ...createHouseCardState(), open: true, category, view: "grid", selectedItemId: null });
    for (const it of itemsInCategory(category, config)) out.push({ ...createHouseCardState(), open: true, category, view: "detail", selectedItemId: it.id });
  }
  return out;
};

describe("the card's hit test keeps the regions of the card it was last asked about", () => {
  let c: Counted;
  beforeAll(async () => { c = await loadCounted(); });
  afterAll(() => { c?.cleanup(); delete (globalThis as unknown as Record<string, unknown>).__shopHitReal; });

  it("a hit test of the same card as the one before makes no array and no object: its answer is the kept one, and nothing of the card is laid out again", () => {
    const r = rng(2045);
    const made: string[] = [];
    const seen = new Map<string, number>();
    let asked = 0;
    for (const [i, state] of cards().entries()) {
      // The first of a card may lay it out; it is not counted.
      c.card.hitTestHouseCardUv(0.5, 0.5, state);
      for (let k = 0; k < 40; k++) {
        const u = r() * 1.2 - 0.1;
        const v = r() * 1.2 - 0.1;
        c.counts.arrays = 0;
        c.counts.objects = 0;
        c.card.hitTestHouseCardUv(u, v, state);
        asked += 1;
        const what = `${c.counts.arrays} arrays and ${c.counts.objects} objects`;
        seen.set(what, (seen.get(what) ?? 0) + 1);
        if (c.counts.arrays !== 0 || c.counts.objects !== 0) made.push(`card ${i} (${state.view}, ${state.category}, ${state.selectedItemId}) at ${u.toFixed(3)}, ${v.toFixed(3)}: ${what}`);
      }
    }
    console.log(`MEASURED one hit test of the card asked about before, over ${asked} hit tests (tests/shop.hit-alloc.test.ts), made in src/shop/card.ts and src/shop/catalog.ts, and in how many: ${[...seen].sort((a, b) => b[1] - a[1]).map(([what, n]) => `${what} in ${n}`).join("; ")}`);
    expect(made.slice(0, 3), `${made.length} of ${asked} hit tests`).toEqual([]);
  });

  it("every answer is the one the hit test gave when it laid the card out for each point: the cards asked in turn, one card changed in place between two points, a config of fewer things, a card that names a thing not sold", () => {
    const r = rng(20451);
    const all = cards();
    const fewer: ShowcaseConfig = { ...config, shop: { ...config.shop, items: config.shop.items.slice(0, 5) } } as ShowcaseConfig;
    const oneCard: HouseCardState = { ...createHouseCardState(), open: true };
    let differ = 0;
    let asked = 0;
    let hits = 0;
    const same = (state: Readonly<HouseCardState>, cfg: ShowcaseConfig | undefined, u: number, v: number): void => {
      const want = asItStood(u, v, state, cfg);
      for (const got of [hitTestHouseCardUv(u, v, state, cfg), c.card.hitTestHouseCardUv(u, v, state, cfg)]) {
        asked += 1;
        if (got.kind !== "none") hits += 1;
        try {
          expect(got).toEqual(want);
          expect(Object.keys(got)).toEqual(Object.keys(want));
        } catch {
          differ += 1;
        }
      }
    };
    for (let k = 0; k < 4000; k++) {
      const u = r() * 1.1 - 0.05;
      const v = r() * 1.1 - 0.05;
      // the cards in turn: the card asked about is another one at each point
      same(all[k % all.length], undefined, u, v);
      // one card, changed in place between two points
      const pick = all[Math.floor(r() * all.length)];
      oneCard.view = pick.view;
      oneCard.category = pick.category;
      oneCard.selectedItemId = pick.selectedItemId;
      same(oneCard, undefined, u, v);
      // the same card under a config of fewer things, then under the whole one again
      same(oneCard, fewer, u, v);
      same(oneCard, config, u, v);
      // a card opened on a thing that is not sold: it is laid out as its category's grid
      same({ ...oneCard, view: "detail", selectedItemId: "no such thing" as never }, k % 2 ? fewer : undefined, u, v);
    }
    for (const bad of [Number.NaN, Infinity, -0.001, 1.001]) same(all[0], undefined, bad, 0.5);
    expect(hits).toBeGreaterThan(asked / 10);
    expect(differ, `${differ} of ${asked} answers differ`).toBe(0);
  });

  it("the answer is the kept region's own: the same answer and the same box for the same region again, and neither can be written to; off the face and between the regions the answer is one kept answer for nothing, which cannot be written to either", () => {
    const grid: HouseCardState = { ...createHouseCardState(), open: true, category: SHOP_CATEGORIES[0], view: "grid", selectedItemId: null };
    const tile = getHouseCardLayout(grid).tiles[0];
    const u = (tile.uv[0] + tile.uv[2]) / 2;
    const v = (tile.uv[1] + tile.uv[3]) / 2;
    const a = hitTestHouseCardUv(u, v, grid);
    const b = hitTestHouseCardUv(u, v, grid);
    expect(a).toEqual({ kind: "tile", id: tile.id, press: tile.press, uv: tile.uv });
    expect(b).toBe(a);
    expect(b.uv).toBe(a.uv);
    expect(Object.isFrozen(a)).toBe(true);
    expect(Object.isFrozen(a.uv)).toBe(true);
    expect(() => { (a as { press?: string }).press = "shop.buy"; }).toThrow();
    expect(() => { (a.uv as unknown as number[])[0] = 9; }).toThrow();
    expect(hitTestHouseCardUv(u, v, grid)).toEqual({ kind: "tile", id: tile.id, press: tile.press, uv: tile.uv });
    // Another card, then this one again: the answer is this card's, with the same words in it.
    const other = hitTestHouseCardUv(u, v, { ...grid, category: SHOP_CATEGORIES[1] });
    expect(other).not.toBe(a);
    expect(hitTestHouseCardUv(u, v, grid)).toEqual({ kind: "tile", id: tile.id, press: tile.press, uv: tile.uv });
    expect(a).toEqual({ kind: "tile", id: tile.id, press: tile.press, uv: tile.uv });
    // Nothing there: off the face, a number that is not one, and a point of the face no region holds.
    const off = hitTestHouseCardUv(1.2, 0.5, grid);
    const none: HouseCardHitResult[] = [off, hitTestHouseCardUv(Number.NaN, 0.5, grid)];
    for (let k = 0; k < 400 && none.length < 3; k++) {
      const got = hitTestHouseCardUv((k % 20) / 20 + 0.001, Math.floor(k / 20) / 20 + 0.001, grid);
      if (got.kind === "none") none.push(got);
    }
    expect(none.length).toBe(3);
    for (const n of none) {
      expect(n).toEqual({ kind: "none" });
      expect(n).toBe(off);
    }
    expect(Object.isFrozen(off)).toBe(true);
    expect(() => { (off as { kind: string }).kind = "tile"; }).toThrow();
    // The layout asked for by name is a new one each time, and open to its caller as before.
    expect(Object.isFrozen(getHouseCardLayout(grid).tiles[0].uv)).toBe(false);
    expect(Object.isFrozen(getHouseCardLayout(grid).regions[0])).toBe(false);
  });

  it("two hit tests on one card with something the layout reads changed between them give the new layout's answer; a copy that keeps the regions without that key gives the old one", async () => {
    type Mutable = { shop: { items: Array<{ id: string; category: string }>; categories: string[] } };
    /** A config of its own, so its lists and things can be written in place. */
    const own = (): ShowcaseConfig => ({ ...config, shop: { ...config.shop, items: config.shop.items.map((it) => ({ ...it })), categories: [...config.shop.categories] } }) as ShowcaseConfig;
    const grid0 = (): HouseCardState => ({ ...createHouseCardState(), open: true, category: SHOP_CATEGORIES[0], view: "grid", selectedItemId: null });
    const mid = (uv: readonly number[]): [number, number] => [(uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2];
    const firstThing = itemsInCategory(SHOP_CATEGORIES[0], config)[0];
    const firstTile = mid(getHouseCardLayout(grid0()).tiles[0].uv);
    const firstTab = mid(getHouseCardLayout(grid0()).tabs[0].uv);
    const detail = (): HouseCardState => ({ ...grid0(), view: "detail", selectedItemId: firstThing.id });
    const buy = mid(getHouseCardLayout(detail()).buy!.uv);
    const changes: Array<{ what: string; key: string; state: () => HouseCardState; at: [number, number]; change: (state: HouseCardState, cfg: ShowcaseConfig) => void }> = [
      { what: "the card's view", key: "k.view === state.view", state: detail, at: buy, change: (state) => { state.view = "grid"; } },
      { what: "the card's category", key: "k.category === state.category", state: grid0, at: firstTile, change: (state) => { state.category = SHOP_CATEGORIES[1]; } },
      { what: "the card's selected thing", key: "k.selectedItemId === state.selectedItemId", state: detail, at: buy, change: (state) => { state.selectedItemId = "no such thing" as never; } },
      { what: "a thing's category, written in the same list", key: "sameThings(k, items)", state: grid0, at: firstTile, change: (_s, cfg) => { const items = (cfg as unknown as Mutable).shop.items; items.find((it) => it.id === firstThing.id)!.category = SHOP_CATEGORIES[1]; } },
      { what: "two tabs' names, swapped in the same list", key: "sameTabs(k, categories)", state: grid0, at: firstTab, change: (_s, cfg) => { const cats = (cfg as unknown as Mutable).shop.categories; [cats[0], cats[1]] = [cats[1], cats[0]]; } },
    ];
    const lines: string[] = [];
    for (const ch of changes) {
      const copy = await loadCounted(ch.key);
      try {
        const run = (hit: HitTest): { before: HouseCardHitResult; after: HouseCardHitResult; wantBefore: HouseCardHitResult; wantAfter: HouseCardHitResult } => {
          const state = ch.state();
          const cfg = own();
          const wantBefore = asItStood(ch.at[0], ch.at[1], state, cfg);
          const before = hit(ch.at[0], ch.at[1], state, cfg);
          ch.change(state, cfg);
          const wantAfter = asItStood(ch.at[0], ch.at[1], state, cfg);
          const after = hit(ch.at[0], ch.at[1], state, cfg);
          return { before, after, wantBefore, wantAfter };
        };
        for (const [name, hit] of [["the file", hitTestHouseCardUv], ["its counted copy", c.card.hitTestHouseCardUv]] as Array<[string, HitTest]>) {
          const r = run(hit);
          // The change moves the answer at this point, or the row reads nothing.
          expect(r.wantAfter, `${ch.what}: the point's answer is the same before and after`).not.toEqual(r.wantBefore);
          expect(r.before, `${ch.what}, ${name}, before`).toEqual(r.wantBefore);
          expect(r.after, `${ch.what}, ${name}, after`).toEqual(r.wantAfter);
        }
        const stale = run(copy.card.hitTestHouseCardUv);
        expect(stale.before, `${ch.what}, the copy without the key, before`).toEqual(stale.wantBefore);
        expect(stale.after, `${ch.what}: the copy without "${ch.key}" was to give the old answer`).toEqual(stale.wantBefore);
        lines.push(`${ch.what}: ${JSON.stringify(stale.wantBefore.kind)} ${JSON.stringify((stale.wantBefore as { id?: string }).id ?? "")} then ${JSON.stringify(stale.wantAfter.kind)} ${JSON.stringify((stale.wantAfter as { id?: string }).id ?? "")}; the copy without the key answers ${JSON.stringify(stale.after.kind)} ${JSON.stringify((stale.after as { id?: string }).id ?? "")}`);
      } finally {
        copy.cleanup();
      }
    }
    console.log(`MEASURED the kept regions' key (tests/shop.hit-alloc.test.ts), ${changes.length} changes in place between two hit tests on one card: ${lines.join(" | ")}`);
  });
});

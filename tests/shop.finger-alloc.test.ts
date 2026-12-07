// THE READ OF A FINGERTIP AGAINST THE CARD WRITES INTO A KEPT ANSWER (the lead's B2078, 4).
//
// src/shop/touch.ts asks on every tick, for each hand that does not hold the card, where its index fingertip is
// against the card (`fingerOnCard`). Each call made its answer, a second answer for "nothing there", the fingertip,
// three arrays to turn the fingertip into the card's own frame, the card's point and the u and v: `fingerOnCard`
// stood at 10.47 MB of the 70.12 MB made in src/shop in a night of 7,200 ticks (MEASURED by the shop's builder on
// the scratch merge c832752d with HeapProfiler sampling every 4096 bytes, one reading). The reader now hands it a
// kept answer for each hand (`keptFinger`), and the call writes into that.
//
// HOW IT COUNTS: the counting harness of tests/ui.steady-alloc (the page's builder), as tests/shop.touchtip-alloc
// carries it: src/hands/math.ts, src/hands/skeleton.ts and src/shop/touch.ts are turned to JavaScript, every array
// and every object written in them is wrapped in a counter, and the counted copies are loaded beside the real ones.
// What touch.ts takes from any other file it takes from the real file. What is counted is every `[...]`, `{...}`,
// `new`, map, filter, slice and concat that runs inside the three files, and nothing made outside them.
//
// WHAT ONE CALL STILL MAKES, and where: the hands' `shownCurls` makes its answer (1 array and its own objects, in
// the hands' file), and the card's hit test makes its answer where the fingertip is over the face (1 object, in
// src/shop/card.ts, held by tests/shop.hit-alloc and not counted here). Nothing in touch.ts.
//
// WHAT HAS TO OUTLAST THE TICK IS COPIED (the last row): the reader's latch copies the fingertip into its own
// array, and `last()` gives copies of the answers. For each of the two the row loads a copy of the file without
// that copy and sees the fault there: an answer given out changes on the next tick; no tap is read.
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { FiveFingers, HandSide, Pose, Quat, Vec3, World } from "../src/core/world";
import { qConj, rot, sub } from "../src/hands/math";
import { HAND, handPoints } from "../src/hands/skeleton";
import { hitTestHouseCardUv } from "../src/shop/card";
import type { ShopCategory } from "../src/shop/catalog";
import type { HouseCardState } from "../src/shop/menu";
import * as realTouch from "../src/shop/touch";
import { CARD_HEIGHT_M, CARD_THICKNESS_M, CARD_WIDTH_M, cardLocal, cardPointOfUv, cardPoseOfWorld, createCardTouchReader, fingerOnCard, indexTipOf, quatOfEulerXYZ, TOUCH, type CardPose, type FingerOnCard } from "../src/shop/touch";

const req = createRequire(import.meta.url);
/** Arrays and objects made, by the file they are written in: the shop's touch.ts, and the hands' two together. */
type Counts = { touchArr: number; touchObj: number; handsArr: number; handsObj: number };
/** The kept answer as src/shop/touch.ts holds it. Written out here so that the rows run on a file that has none. */
interface Kept { f: FingerOnCard; uv: [number, number]; tip: Vec3; local: Vec3 }
const keptFinger = (side: HandSide): Kept => ({ f: { side, uv: null, gapM: Infinity, touching: false, hit: { kind: "none" }, tip: null }, uv: [0, 0], tip: [0, 0, 0], local: [0, 0, 0] });
type FingerOnCardKept = (world: Readonly<World>, side: HandSide, pose: CardPose, state: Readonly<HouseCardState>, c?: typeof config, kept?: Kept) => FingerOnCard;
type CardLocalOut = (pose: CardPose, room: Vec3, out?: Vec3) => Vec3;
interface Touch { fingerOnCard: FingerOnCardKept; cardLocal: CardLocalOut; createCardTouchReader: typeof createCardTouchReader }
interface Counted { touch: Touch; counts: Counts; copy: (name: string, mend: (raw: string) => string) => Promise<Touch>; cleanup: () => void }

const HANDS = ["../hands/math", "../hands/skeleton", "./math"];

const loadCounted = async (): Promise<Counted> => {
  const esbuild = req("esbuild");
  const { parseSync } = await import("rolldown/experimental");
  const { walk } = await import("estree-walker");
  const MagicString = (await import("magic-string")).default;
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vrpoker-shop-finger-alloc-"));
  const counts: Counts = { touchArr: 0, touchObj: 0, handsArr: 0, handsObj: 0 };
  const g = globalThis as unknown as Record<string, unknown>;
  g.__shopFingerCArr = (v: unknown, touch: boolean) => { if (touch) counts.touchArr++; else counts.handsArr++; return v; };
  g.__shopFingerCObj = (v: unknown, touch: boolean) => { if (touch) counts.touchObj++; else counts.handsObj++; return v; };
  // The real files touch.ts takes from, other than the hands' two: loaded here and handed to the counted copy.
  const real: Record<string, Record<string, unknown>> = {
    "../core/config": await import("../src/core/config"),
    "./card": await import("../src/shop/card"),
    "./catalog": await import("../src/shop/catalog"),
  };
  g.__shopFingerReal = real;
  const instrument = (file: string, name: string, isTouch: boolean, mend?: (raw: string) => string): void => {
    const read = fs.readFileSync(path.join(root, file), "utf8");
    const raw = mend ? mend(read) : read;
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
      ms.overwrite(stmt.start, stmt.end, `const { ${takes.join(", ")} } = globalThis.__shopFingerReal[${JSON.stringify(from)}];`);
    }
    walk(ast as never, {
      enter(node: { type: string; start: number; end: number; callee?: { type: string; computed?: boolean; property?: { name?: string } } }) {
        if (node.type === "ArrayExpression") {
          ms.prependLeft(node.start, "globalThis.__shopFingerCArr((");
          ms.appendRight(node.end, `), ${isTouch})`);
        } else if (node.type === "ObjectExpression") {
          ms.prependLeft(node.start, "globalThis.__shopFingerCObj((");
          ms.appendRight(node.end, `), ${isTouch})`);
        } else if (
          node.type === "NewExpression" ||
          (node.type === "CallExpression" && node.callee?.type === "MemberExpression" && !node.callee.computed && ["map", "filter", "slice", "concat"].includes(node.callee.property?.name ?? ""))
        ) {
          ms.prependLeft(node.start, "globalThis.__shopFingerCArr((");
          ms.appendRight(node.end, `), ${isTouch})`);
        }
      },
    } as never);
    fs.writeFileSync(path.join(dir, `${name}.mjs`), ms.toString());
  };
  instrument("src/hands/math.ts", "math", false);
  instrument("src/hands/skeleton.ts", "skeleton", false);
  instrument("src/shop/touch.ts", "touch", true);
  const touch = (await import(path.join(dir, "touch.mjs"))) as Touch;
  const copy = async (name: string, mend: (raw: string) => string): Promise<Touch> => {
    instrument("src/shop/touch.ts", name, true, mend);
    return (await import(path.join(dir, `${name}.mjs`))) as Touch;
  };
  return { touch, counts, copy, cleanup: () => fs.rmSync(dir, { recursive: true, force: true }) };
};

/** A small seeded generator (mulberry32), so the poses are the same on every run. */
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
interface HandPose { wrist: Pose; pinch: number; curl: FiveFingers }
const unitQuat = (r: () => number): Quat => {
  const q = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1, r() * 2 - 1];
  const len = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / len, q[1] / len, q[2] / len, q[3] / len];
};
const handPose = (r: () => number): HandPose => ({ wrist: { p: [r() * 2 - 1, r() * 2, r() * 2 - 1], q: unitQuat(r) }, pinch: r(), curl: [r(), r(), r(), r(), r()] as unknown as FiveFingers });

const STATE: HouseCardState = { open: true, pickedUpTonight: true, category: config.shop.categories[0] as ShopCategory, view: "grid", selectedItemId: null, hoveredItemId: null, detailFocus: null };
/** The same hand, moved without turning so that the middle of its index fingertip stands at `at`. */
const handWithTipAt = (h: HandPose, side: HandSide, at: Vec3): HandPose => {
  const tip = indexTipOf(side, h.wrist, h.pinch, h.curl);
  return { ...h, wrist: { p: [h.wrist.p[0] + at[0] - tip[0], h.wrist.p[1] + at[1] - tip[1], h.wrist.p[2] + at[2] - tip[2]], q: h.wrist.q } };
};
const worldOf = (hands: Partial<Record<HandSide, HandPose | undefined>>, extra: Record<string, unknown> = {}): World =>
  ({ hands: { left: hands.left ? { tracked: true, ...hands.left, holds: null } : undefined, right: hands.right ? { tracked: true, ...hands.right, holds: null } : undefined }, ...extra }) as unknown as World;

/** What a case puts under the fingertip. The gap is the fingertip's skin to the face, metres. */
const KINDS = ["touching the face", "pointing at it from 3 cm", "beside the face", "1 cm through the face", "no hand to read"] as const;
interface Case { kind: (typeof KINDS)[number]; side: HandSide; pose: CardPose; world: World; hasHand: boolean }
const cases = (n: number, seed: number): Case[] => {
  const r = rng(seed);
  const out: Case[] = [];
  for (let i = 0; i < n; i++) {
    const side: HandSide = i % 2 === 0 ? "left" : "right";
    const kind = KINDS[i % KINDS.length];
    const felt = i % 3 === 0;
    const pose: CardPose = felt
      ? { p: [0, config.seat.tableHeightM + 0.026, 0.24], q: quatOfEulerXYZ(0.36, 0, 0), scale: 0.86, how: "open on the felt", heldBy: null }
      : { p: [r() - 0.5, 0.7 + r() * 0.3, r() - 0.5], q: unitQuat(r), scale: 1, how: "lying", heldBy: null };
    const u = kind === "beside the face" ? 1.05 + r() * 0.5 : 0.03 + r() * 0.94;
    const v = 0.03 + r() * 0.94;
    const gap = kind === "touching the face" ? 0.001 : kind === "1 cm through the face" ? -0.01 : 0.03;
    const h = handWithTipAt(handPose(r), side, cardPointOfUv(pose, u, v, HAND.tipRadius + gap));
    let world = worldOf({ [side]: h });
    let hasHand = true;
    if (kind === "no hand to read") {
      hasHand = false;
      // turn about: no hand at all; a wrist with a number that is not one
      world = (i / KINDS.length) % 2 < 1 ? worldOf({}) : worldOf({ [side]: { ...h, wrist: { p: [h.wrist.p[0], Number.NaN, h.wrist.p[2]], q: h.wrist.q } } });
    }
    out.push({ kind, side, pose, world, hasHand });
  }
  return out;
};
const sameNumber = (a: number, b: number) => Object.is(a, b);
/** Every number of two answers the same bits, and the same thing printed there. */
const sameAnswer = (a: FingerOnCard, b: FingerOnCard): boolean =>
  a.side === b.side &&
  (a.uv === null) === (b.uv === null) && (a.uv === null || b.uv === null || (sameNumber(a.uv[0], b.uv[0]) && sameNumber(a.uv[1], b.uv[1]))) &&
  sameNumber(a.gapM, b.gapM) && a.touching === b.touching &&
  (a.tip === null) === (b.tip === null) && (a.tip === null || b.tip === null || (sameNumber(a.tip[0], b.tip[0]) && sameNumber(a.tip[1], b.tip[1]) && sameNumber(a.tip[2], b.tip[2]))) &&
  JSON.stringify(a.hit) === JSON.stringify(b.hit);
/** The answer worked out here from the hands' own functions, the way the file did it before it kept anything. */
const byHand = (cs: Case): FingerOnCard => {
  const none: FingerOnCard = { side: cs.side, uv: null, gapM: Infinity, touching: false, hit: { kind: "none" }, tip: null };
  const hand = cs.world.hands?.[cs.side];
  if (!cs.hasHand || !hand) return none;
  const tip = handPoints(cs.side, hand.wrist, hand.pinch, hand.curl).tips[1];
  const l0 = rot(qConj(cs.pose.q), sub(tip, cs.pose.p));
  const l: Vec3 = [l0[0] / cs.pose.scale, l0[1] / cs.pose.scale, l0[2] / cs.pose.scale];
  const u = l[0] / CARD_WIDTH_M + 0.5;
  const v = 0.5 - l[2] / CARD_HEIGHT_M;
  const gapM = (l[1] - CARD_THICKNESS_M * 0.5) * cs.pose.scale - HAND.tipRadius;
  if (u < 0 || u > 1 || v < 0 || v > 1) return { ...none, gapM, tip };
  return { side: cs.side, uv: [u, v], gapM, touching: gapM <= TOUCH.touchM && gapM >= -TOUCH.throughM, hit: hitTestHouseCardUv(u, v, STATE), tip };
};

describe("the read of a fingertip against the card writes into a kept answer (B2078, 4)", () => {
  let c: Counted;
  beforeAll(async () => { c = await loadCounted(); });
  afterAll(() => { c?.cleanup(); delete (globalThis as unknown as Record<string, unknown>).__shopFingerReal; });

  it("one call of fingerOnCard with a kept answer makes no array and no object in the shop's touch; in the hands' two files it makes 1 array, the shown curls, where there is a hand to read and none where there is not: fingertips touching the face, pointing at it, beside it, through it, and no hand", () => {
    const made: string[] = [];
    const seen = new Map<string, Set<string>>();
    const without = new Map<string, Set<string>>();
    const kept: Record<HandSide, Kept> = { left: keptFinger("left"), right: keptFinger("right") };
    const all = cases(500, 2078);
    for (const [i, cs] of all.entries()) {
      Object.assign(c.counts, { touchArr: 0, touchObj: 0, handsArr: 0, handsObj: 0 });
      c.touch.fingerOnCard(cs.world, cs.side, cs.pose, STATE, config);
      (without.get(cs.kind) ?? without.set(cs.kind, new Set()).get(cs.kind)!).add(`touch.ts ${c.counts.touchArr} arrays and ${c.counts.touchObj} objects, the hands' two files ${c.counts.handsArr} arrays`);
      Object.assign(c.counts, { touchArr: 0, touchObj: 0, handsArr: 0, handsObj: 0 });
      c.touch.fingerOnCard(cs.world, cs.side, cs.pose, STATE, config, kept[cs.side]);
      const said = `touch.ts ${c.counts.touchArr} arrays and ${c.counts.touchObj} objects, the hands' two files ${c.counts.handsArr} arrays`;
      (seen.get(cs.kind) ?? seen.set(cs.kind, new Set()).get(cs.kind)!).add(said);
      if (c.counts.touchArr !== 0 || c.counts.touchObj !== 0 || c.counts.handsArr !== (cs.hasHand ? 1 : 0)) made.push(`case ${i}, ${cs.side}, ${cs.kind}: ${said}`);
    }
    const tell = (m: Map<string, Set<string>>) => KINDS.map((k) => `${k}: ${[...(m.get(k) ?? [])].join(" or ")}`).join("; ");
    console.log(`MEASURED one call of fingerOnCard over 500 calls, 100 of each kind (tests/shop.finger-alloc.test.ts). With a kept answer: ${tell(seen)}. With none: ${tell(without)}`);
    expect(KINDS.map((k) => all.filter((cs) => cs.kind === k).length)).toEqual([100, 100, 100, 100, 100]);
    expect(made.slice(0, 3), `${made.length} of 500 calls`).toEqual([]);
  });

  it("the kept answer is the answer the file gave before it kept anything, every number the same bits: against the sums written out from the hands' own functions, for the real file and the counted one, with a kept answer and with none; with a kept answer the answer is the kept one and its u and v, fingertip and place on the card are the kept arrays", () => {
    const kept: Record<HandSide, Kept> = { left: keptFinger("left"), right: keptFinger("right") };
    const keptCounted: Record<HandSide, Kept> = { left: keptFinger("left"), right: keptFinger("right") };
    const real = realTouch as unknown as Touch;
    let differ = 0;
    let notKept = 0;
    let over = 0;
    let localDiffer = 0;
    const out: Vec3 = [0, 0, 0];
    const all = cases(5000, 20781);
    for (const cs of all) {
      const want = byHand(cs);
      if (want.uv) over += 1;
      const fresh = real.fingerOnCard(cs.world, cs.side, cs.pose, STATE);
      const freshCounted = c.touch.fingerOnCard(cs.world, cs.side, cs.pose, STATE);
      if (!sameAnswer(fresh, want) || !sameAnswer(freshCounted, want)) differ += 1;
      for (const [touch, k] of [[real, kept[cs.side]], [c.touch, keptCounted[cs.side]]] as const) {
        const got = touch.fingerOnCard(cs.world, cs.side, cs.pose, STATE, config, k);
        if (!sameAnswer(got, want)) differ += 1;
        if (got !== k.f || (got.uv !== null && got.uv !== k.uv) || (got.tip !== null && got.tip !== k.tip)) notKept += 1;
        // the fingertip's place on the card, as the kept array holds it, is cardLocal's own answer
        if (got.tip) {
          const l = cardLocal(cs.pose, got.tip);
          const lo = touch.cardLocal(cs.pose, got.tip, out);
          if (lo !== out || !sameNumber(l[0], lo[0]) || !sameNumber(l[1], lo[1]) || !sameNumber(l[2], lo[2]) || !sameNumber(l[0], k.local[0]) || !sameNumber(l[1], k.local[1]) || !sameNumber(l[2], k.local[2])) localDiffer += 1;
        }
      }
    }
    expect(over).toBeGreaterThan(2500);
    expect({ differ, notKept, localDiffer }).toEqual({ differ: 0, notKept: 0, localDiffer: 0 });
  });

  it("what has to outlast the tick is copied: an answer the reader gave out stands when the next ticks are read, each is the answer of that tick, and a fingertip that comes down on a tile is read as a tap; a copy of the file whose last() gives the kept answers out sees them change, and a copy whose latch keeps the kept fingertip reads no tap", async () => {
    // The card open on the felt; the left fingertip stands over the face 3 cm off it; the right one comes down on a tile.
    const card = { id: "house_card", kind: "house_card", where: "table", p: [0, config.seat.tableHeightM, 0.3], q: [0, 0, 0, 1], heldBy: null };
    const base = { things: { list: [card] }, shop: { cardOpen: true } };
    const pose = cardPoseOfWorld(worldOf({}, base))!;
    expect(pose.how).toBe("open on the felt");
    const tiles: [number, number][] = [];
    for (let v = 0.2; v < 0.95; v += 0.05) for (let u = 0.05; u < 0.95; u += 0.05) if (hitTestHouseCardUv(u, v, STATE).kind === "tile") tiles.push([u, v]);
    expect(tiles.length).toBeGreaterThan(4);
    const [tu, tv] = tiles[0];
    const [lu, lv] = tiles[tiles.length - 1];
    const press = hitTestHouseCardUv(tu, tv, STATE).press!;
    expect(press.startsWith("shop.tile:")).toBe(true);
    const r = rng(20782);
    const left = handPose(r);
    const right = handPose(r);
    const gaps = [0.05, 0.03, 0.02, 0.001, 0.001, 0.03, 0.05, 0.05];
    const worlds = gaps.map((gap) => worldOf({ left: handWithTipAt(left, "left", cardPointOfUv(pose, lu, lv, HAND.tipRadius + 0.03)), right: handWithTipAt(right, "right", cardPointOfUv(pose, tu, tv, HAND.tipRadius + gap)) }, base));

    const play = (touch: Touch) => {
      const reader = touch.createCardTouchReader(config);
      const gave: { seen: ReturnType<typeof reader.last>; was: string }[] = [];
      const taps: number[] = [];
      let notThatTick = 0;
      for (const [i, w] of worlds.entries()) {
        const presses = reader.read(w, 100 + i, STATE);
        if (presses.includes(press)) taps.push(i);
        const seen = reader.last();
        gave.push({ seen, was: JSON.stringify(seen.fingers) });
        for (const f of seen.fingers) if (!sameAnswer(f, fingerOnCard(w, f.side, pose, STATE))) notThatTick += 1;
      }
      return { fingers: gave.map((g) => g.seen.fingers.length), changed: gave.filter((g) => JSON.stringify(g.seen.fingers) !== g.was).length, taps, notThatTick };
    };
    const want = { fingers: gaps.map(() => 2), changed: 0, taps: [3], notThatTick: 0 };
    expect(play(realTouch as unknown as Touch)).toEqual(want);
    expect(play(c.touch)).toEqual(want);

    // A copy whose last() gives out the kept answers themselves: what it gave on a tick is written over on the next.
    const cut = (raw: string, from: string, to: string): string => {
      if (!raw.includes(from)) throw new Error(`src/shop/touch.ts no longer has the text this row cuts: ${from}`);
      return raw.replace(from, to);
    };
    const givesKept = await c.copy("touch.gives-kept", (raw) => cut(raw, "fingers: seen.fingers.map(copyOfFinger)", "fingers: seen.fingers"));
    const a = play(givesKept);
    expect(a.changed).toBeGreaterThan(0);
    expect(a.taps).toEqual([3]);
    // A copy whose latch keeps the kept fingertip itself: the fingertip of the tick before is the one of this tick,
    // it comes at the face at no speed, and no tap is read.
    const keepsTheTip = await c.copy("touch.latch-keeps-tip", (raw) =>
      cut(raw, "          l.tipBefore[0] = f.tip[0];\n          l.tipBefore[1] = f.tip[1];\n          l.tipBefore[2] = f.tip[2];\n", "          l.tipBefore = f.tip;\n"),
    );
    const b = play(keepsTheTip);
    expect(b.taps).toEqual([]);
    expect(b.changed).toBe(0);
  });

  it("the reader's read with both fingertips over the card, tick after tick with nothing pressed: what the shop's touch makes is the same on every tick, and none of it is made in fingerOnCard", () => {
    const card = { id: "house_card", kind: "house_card", where: "table", p: [0, config.seat.tableHeightM, 0.3], q: [0, 0, 0, 1], heldBy: null };
    const base = { things: { list: [card] }, shop: { cardOpen: true } };
    const pose = cardPoseOfWorld(worldOf({}, base))!;
    const r = rng(20783);
    const left = handPose(r);
    const right = handPose(r);
    const reader = c.touch.createCardTouchReader(config);
    const kept: Record<HandSide, Kept> = { left: keptFinger("left"), right: keptFinger("right") };
    const said = new Set<string>();
    const inFinger = new Set<string>();
    for (let i = 0; i < 300; i++) {
      // the two fingertips drift over the face, 3 cm off it
      const w = worldOf({ left: handWithTipAt(left, "left", cardPointOfUv(pose, 0.2 + 0.001 * i, 0.5, HAND.tipRadius + 0.03)), right: handWithTipAt(right, "right", cardPointOfUv(pose, 0.8 - 0.001 * i, 0.5, HAND.tipRadius + 0.03)) }, base);
      Object.assign(c.counts, { touchArr: 0, touchObj: 0, handsArr: 0, handsObj: 0 });
      reader.read(w, 500 + i, STATE);
      if (i >= 2) said.add(`touch.ts ${c.counts.touchArr} arrays and ${c.counts.touchObj} objects, the hands' two files ${c.counts.handsArr} arrays`);
      for (const side of ["left", "right"] as const) {
        Object.assign(c.counts, { touchArr: 0, touchObj: 0, handsArr: 0, handsObj: 0 });
        c.touch.fingerOnCard(w, side, pose, STATE, config, kept[side]);
        inFinger.add(`touch.ts ${c.counts.touchArr} arrays and ${c.counts.touchObj} objects`);
      }
    }
    console.log(`MEASURED one read of the card's touch reader, both fingertips over the face, ticks 3 to 300 (tests/shop.finger-alloc.test.ts): ${[...said].join(" or ")}; of that in the two calls of fingerOnCard: ${[...inFinger].join(" or ")} each`);
    expect(said.size).toBe(1);
    expect([...inFinger]).toEqual(["touch.ts 0 arrays and 0 objects"]);
  });
});

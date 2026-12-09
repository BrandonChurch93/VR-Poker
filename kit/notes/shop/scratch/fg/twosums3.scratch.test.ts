// SCRATCH, NOT COMMITTED TO THE LINE (the lead's B5226 (3)(b)): ONE PRINT, no bar, no row. On the scripted nights
// (hand.whole and night.later, seeds 1987, 2, 5, 9, 9,300 ticks each, the preset's own scripted hands; no wrist is
// led by this file): the steps where a free thing of the table is awake while a wrist is at a man's head, the
// steps with two sums of one man's head as drawn, their longest runs, and the ms of such a step against a step
// with one sum. Each night is played twice: once with who asked read from the stack (the counts), once with no
// stack read (the times), the steps of the second set by the first (the same night to the step). No src line is
// changed; this file is copied into tests/, run and taken out.
import { writeFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
type Call = { man: string; who: string; us: number; p: number[]; q: number[] };
const n = vi.hoisted(() => ({ calls: [] as { man: string; who: string; us: number; p: number[]; q: number[] }[], on: false, stack: true }));
const counted = vi.hoisted(() => (man: string, f: (...a: never[]) => unknown, c: { calls: { man: string; who: string; us: number; p: number[]; q: number[] }[]; on: boolean; stack: boolean }) => (...a: never[]) => {
  const t = performance.now();
  const r = f(...a) as { p: number[]; q: number[] };
  const us = (performance.now() - t) * 1000;
  if (c.on) {
    let who = "";
    if (c.stack) {
      const lines = (new Error().stack ?? "").split("\n").slice(1);
      const own = /headdrawn|headsum|drawnhead|twosums|zz\.|scenes\/(sal|vince|donnie)\/index/;
      const mine = lines.filter((l) => l.includes("/src/") && !own.test(l));
      const first = mine[0] ?? "?";
      const file = first.match(/\/src\/([^:)]+)/)?.[1] ?? "?";
      // The callers in the same file, innermost first (the table's headSolidsOf has four callers).
      const chain = mine.filter((l) => l.includes(`/src/${file}`)).slice(0, 3).map((l) => l.trim().match(/^at (\S+) /)?.[1] ?? "(no name)");
      who = `${file}:${chain.join("<")}`;
    }
    c.calls.push({ man, who, us, p: [r.p[0]!, r.p[1]!, r.p[2]!], q: [r.q[0]!, r.q[1]!, r.q[2]!, r.q[3]!] });
  }
  return r;
});
vi.mock("../src/scenes/vince/built/headdrawn", async (original) => {
  const real = await original<typeof import("../src/scenes/vince/built/headdrawn")>();
  return { ...real, headDrawnAt: counted("Vince", real.headDrawnAt as never, n), headDrawnNextAt: counted("Vince", real.headDrawnNextAt as never, n) };
});
vi.mock("../src/scenes/donnie/built/headdrawn", async (original) => {
  const real = await original<typeof import("../src/scenes/donnie/built/headdrawn")>();
  return { ...real, headDrawnAt: counted("Donnie", real.headDrawnAt as never, n), headDrawnNextAt: counted("Donnie", real.headDrawnNextAt as never, n) };
});
vi.mock("../src/scenes/sal/built/headdrawn", async (original) => {
  const real = await original<typeof import("../src/scenes/sal/built/headdrawn")>();
  return { ...real, headDrawnAt: counted("Sal", real.headDrawnAt as never, n), headDrawnNextAt: counted("Sal", real.headDrawnNextAt as never, n) };
});
import { startNight } from "../src/capture/worldtake";
import type { Vec3, World } from "../src/core/world";
import { isFree } from "../src/scenes/table/things";
import { HEAD_MARGIN_M } from "../src/shop/hears";

const MEN = ["Sal", "Vince", "Donnie"] as const;
const SIDES = ["left", "right"] as const;
const TICKS = 9300;
const rotInv = (q: number[], v: number[]): number[] => {
  const x = -q[0]!, y = -q[1]!, z = -q[2]!, w = q[3]!;
  const tx = 2 * (y * v[2]! - z * v[1]!), ty = 2 * (z * v[0]! - x * v[2]!), tz = 2 * (x * v[1]! - y * v[0]!);
  return [v[0]! + w * tx + (y * tz - z * ty), v[1]! + w * ty + (z * tx - x * tz), v[2]! + w * tz + (x * ty - y * tx)];
};
interface Step { awake: number; held: number; calls: Call[]; onHead: string[]; ms: number }
const play = (preset: string, seed: number, stack: boolean): Step[] => {
  const night = startNight({ preset, seed });
  const world = night.engine.world as World;
  // The size of each head is given with no sum (halfM is not a read of p or q).
  const steps: Step[] = [];
  n.stack = stack;
  for (let i = 0; i < TICKS; i++) {
    let awake = 0, held = 0;
    for (const t of world.things.list) { if (t.heldBy !== null) held++; else if (!t.asleep && isFree(t)) awake++; }
    n.calls.length = 0;
    n.on = true;
    const t0 = performance.now();
    night.engine.step(1);
    const ms = performance.now() - t0;
    n.on = false;
    const calls = n.calls.slice();
    const onHead: string[] = [];
    if (stack) {
      for (const man of MEN) {
        const last = [...calls].reverse().find((c) => c.man === man && c.who.startsWith("shop/"));
        if (!last) continue;
        const half = world.men[man].headDrawn!.halfM;
        for (const side of SIDES) {
          const more = (world.hands as unknown as { more?: Record<string, { real?: { p?: Vec3 } } | undefined> }).more?.[side];
          const real = (more?.real?.p ?? world.hands[side].wrist.p) as Vec3;
          const d = rotInv(last.q, [real[0] - last.p[0]!, real[1] - last.p[1]!, real[2] - last.p[2]!]);
          if (Math.hypot(d[0]! / (half[0] + HEAD_MARGIN_M), d[1]! / (half[1] + HEAD_MARGIN_M), d[2]! / (half[2] + HEAD_MARGIN_M)) <= 1) onHead.push(`${side}:${man}`);
        }
      }
    }
    steps.push({ awake, held, calls, onHead, ms });
  }
  return steps;
};
const longest = (flags: boolean[]): { run: number; from: number } => {
  let best = 0, from = -1, cur = 0;
  flags.forEach((f, i) => { cur = f ? cur + 1 : 0; if (cur > best) { best = cur; from = i - cur + 1; } });
  return { run: best, from };
};
const mean = (xs: number[]): string => (xs.length ? (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(3) : "none");
const most = (xs: number[]): string => (xs.length ? Math.max(...xs).toFixed(3) : "none");

describe("SCRATCH PRINT, NO BAR: a free thing awake while a wrist is at a man's head, on the scripted nights", () => {
  it("hand.whole and night.later on seeds 1987, 2, 5, 9", () => {
    const out: Record<string, unknown> = {};
    const all = { two: [] as number[], shopOne: [] as number[], tableOne: [] as number[], none: [] as number[], twoUs: [] as number[], shopOneUs: [] as number[] };
    for (const preset of ["hand.whole", "night.later"]) {
      for (const seed of [1987, 2, 5, 9]) {
        const a = play(preset, seed, true);
        const b = play(preset, seed, false);
        const same = a.every((s, i) => s.calls.length === b[i]!.calls.length && s.awake === b[i]!.awake && s.held === b[i]!.held);
        const kind = a.map((s) => {
          const by = (man: string, from: string) => s.calls.filter((c) => c.man === man && c.who.startsWith(from)).length;
          const two = MEN.some((m) => by(m, "scenes/table/") >= 1 && by(m, "shop/") >= 1);
          const shop = MEN.some((m) => by(m, "shop/") >= 1);
          const table = MEN.some((m) => by(m, "scenes/table/") >= 1);
          return { two, shop, table, twice: MEN.some((m) => s.calls.filter((c) => c.man === m).length >= 2) };
        });
        const who: Record<string, number> = {};
        for (const s of a) for (const c of s.calls) who[c.who] = (who[c.who] ?? 0) + 1;
        const twoWho: Record<string, number> = {};
        a.forEach((s, i) => { if (kind[i]!.two) for (const w of new Set(s.calls.filter((c) => c.who.startsWith("scenes/table/")).map((c) => c.who))) twoWho[w] = (twoWho[w] ?? 0) + 1; });
        const awakeAndOn = a.map((s) => s.awake > 0 && s.onHead.length > 0);
        const two = kind.map((k) => k.two);
        const lr = longest(awakeAndOn), lt = longest(two);
        const ms = (pick: (k: (typeof kind)[number]) => boolean) => b.filter((_, i) => pick(kind[i]!)).map((s) => s.ms);
        const us = (pick: (k: (typeof kind)[number]) => boolean) => b.filter((_, i) => pick(kind[i]!)).map((s) => s.calls.reduce((x, c) => x + c.us, 0));
        const mTwo = ms((k) => k.two), mShop = ms((k) => k.shop && !k.table), mTable = ms((k) => k.table && !k.shop), mNone = ms((k) => !k.shop && !k.table);
        all.two.push(...mTwo); all.shopOne.push(...mShop); all.tableOne.push(...mTable); all.none.push(...mNone); all.twoUs.push(...us((k) => k.two)); all.shopOneUs.push(...us((k) => k.shop && !k.table));
        const rows = [
          `${preset} seed ${seed}, ${TICKS} steps (the two plays the same in calls, things awake and things held at every step: ${same}): a free thing awake before the step on ${a.filter((s) => s.awake > 0).length}; a thing held on ${a.filter((s) => s.held > 0).length}; the shop sums a man (a wrist in his zone) on ${kind.filter((k) => k.shop).length}; a wrist on a man's head grown by HEAD_MARGIN_M on ${a.filter((s) => s.onHead.length > 0).length} (${[...new Set(a.flatMap((s) => s.onHead))].join(", ") || "none"}); the table sums a man on ${kind.filter((k) => k.table).length}`,
          `${preset} seed ${seed}: A FREE THING AWAKE WHILE A WRIST IS ON A MAN'S HEAD: ${awakeAndOn.filter(Boolean).length} steps, the longest run ${lr.run}${lr.run ? ` (from step ${lr.from})` : ""}; TWO SUMS OF ONE MAN IN A STEP (the table's and the shop's): ${two.filter(Boolean).length} steps, the longest run ${lt.run}${lt.run ? ` (from step ${lt.from})` : ""}; any man summed twice or more in a step by anyone: ${kind.filter((k) => k.twice).length}`,
          `${preset} seed ${seed}: who asked, all calls: ${Object.entries(who).map(([k, v]) => `${k} ${v}`).join("; ") || "no one"}; the table's askers on the two-sum steps: ${Object.entries(twoWho).map(([k, v]) => `${k} on ${v}`).join("; ") || "none"}`,
          `${preset} seed ${seed}: THE STEP'S MS (the play with no stack read): two sums of one man: mean ${mean(mTwo)} most ${most(mTwo)} over ${mTwo.length}; the shop's sum alone: mean ${mean(mShop)} most ${most(mShop)} over ${mShop.length}; the table's sums alone: mean ${mean(mTable)} most ${most(mTable)} over ${mTable.length}; no sum: mean ${mean(mNone)} most ${most(mNone)} over ${mNone.length}`,
        ];
        for (const r of rows) console.log(`PRINT ${r}`);
        out[`${preset}.${seed}`] = { rows, steps: a.map((s, i) => ({ awake: s.awake, held: s.held, onHead: s.onHead, ms: b[i]!.ms, calls: s.calls.map((c, j) => ({ man: c.man, who: c.who, us: Math.round(b[i]!.calls[j]?.us ?? -1) })) })).filter((s) => s.calls.length > 0) };
      }
    }
    const r = `ALL EIGHT NIGHTS, THE STEP'S MS: two sums of one man: mean ${mean(all.two)} most ${most(all.two)} over ${all.two.length} (in the sums ${mean(all.twoUs)} us); the shop's sum alone: mean ${mean(all.shopOne)} most ${most(all.shopOne)} over ${all.shopOne.length} (in the sum ${mean(all.shopOneUs)} us); the table's sums alone: mean ${mean(all.tableOne)} over ${all.tableOne.length}; no sum: mean ${mean(all.none)} over ${all.none.length}`;
    console.log(`PRINT ${r}`);
    out.all = r;
    writeFileSync("/dev/shm/gp/twosums3.json", JSON.stringify(out));
    expect(Object.keys(out).length).toBe(9);
  }, 1_800_000);
});

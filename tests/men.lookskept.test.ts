// THE LOOKS KEPT: THE ROWS, BEFORE ANY LINE OF THE TRIAL (the lead's B5691 (1), Dec 9, 2026: "Where a bar has no row yet, the
// row first, seen red and pushed"). The bars: prints/pace-rule-read/lookskept.bars.txt on agent/men-glass-holds-prints (B1, C2, C3).
// A SCRATCH ROW FILE of the men's glass and holds builder, on a scratch branch, never offered and never named.
// Read on the nights of seeds 1987 and 2 (night.first, the made-up player playing), rough, the two built men drawn by steps on
// every tick with their reach registered, as the page draws them. A "paced step" is a drawing on a whole-step tick of the man's
// action in which the pace was laid (`lookPaced` of src/scenes/men/sip.ts was called; the call is watched, not changed).
//  B1  On no paced step whose look began on or after the action's first tick does the slice lack a kept look that was on at
//      the tick before the action's first (`looksLong`, an entry whose `since` is that tick or earlier). Count 0. (An action
//      begun on the night's tick 0 has no tick before it and is not asked.)
//  C2  A look's start with the pace on (a paced step on the tick its look began, the whole step before it under another look)
//      moves the drawn turn of the shoulders from the whole step before by more than the band's widening (0.25 degree where the
//      band is 2.0 degrees or under, 1.5 after; counted over by more than 0.001, as the reader of the prints counts) ONLY where
//      it did on the base fc23c308 (the 45 pinned below, read on 16fbd8cb): none over that is not over on the base.
//  C3  The 11 named starts on step 0 of idle-at-the-table.1 are there, each moved 1.50 degrees or under.
// The night is read in parts by ticks, each part after the one before it, so that no row stands near its limit.
import { vi } from "vitest";
const g = vi.hoisted(() => ({ calls: 0, last: null as null | { own: number; before: number; band: number; to: number; back: null | { from: number; turns: readonly number[]; paces: readonly number[]; pace: number } } }));
vi.mock("../src/scenes/men/sip", async (original) => {
  const real = await original<typeof import("../src/scenes/men/sip")>();
  const lookPaced = (...a: Parameters<typeof real.lookPaced>): ReturnType<typeof real.lookPaced> => {
    const r = (real.lookPaced as (...x: unknown[]) => ReturnType<typeof real.lookPaced>)(...a);
    g.calls++;
    g.last = { own: a[0].shoulders.yaw, before: a[1], band: a[2], to: r.shoulders.yaw, back: ((a as unknown[])[3] as never) ?? null };
    return r;
  };
  return { ...real, lookPaced };
});
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, reachDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { registerReach } from "../src/scenes/men/reach";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

const K = 4;
const DEG = 180 / Math.PI;
const WITHIN_DEGREES = 1e-6;
const f9 = (n: number): string => n.toFixed(9);
/** Scratch: with LOOKSKEPT_DIR set, the drawn whole steps are also written there, one file a man and a night, for the prints' readers. */
const DIR = process.env.LOOKSKEPT_DIR ?? "";
type Who = "Vince" | "Donnie";
/** The look's starts over the widening on the base (fc23c308 as read on 16fbd8cb), by man and seed: 45. */
const BASE_OVER: Record<string, readonly number[]> = {
  "Vince.1987": [13088, 19960, 25412, 25588, 29660, 41812, 51936, 63104, 73600, 80996, 94784, 99356, 105776],
  "Donnie.1987": [3512, 8804, 15276, 32408, 51584, 62244, 62308, 66040, 73144, 80468, 81600, 84568, 84972, 85760, 85820, 90560, 94760],
  "Vince.2": [13652, 23120, 33192, 33632, 54448, 58040],
  "Donnie.2": [17016, 22656, 33636, 42892, 48072, 55012, 65184, 68492, 69812],
};
/** C3's 11. */
const THE_11: Record<string, readonly number[]> = {
  "Vince.1987": [],
  "Donnie.1987": [31000, 43168, 77732, 86496],
  "Vince.2": [29304],
  "Donnie.2": [5564, 34296, 40064, 49156, 53076, 68320],
};
const PARTS = [
  { seed: 1987, from: 0, until: 40000 },
  { seed: 1987, from: 40000, until: 80000 },
  { seed: 1987, from: 80000, until: Infinity },
  { seed: 2, from: 0, until: 36000 },
  { seed: 2, from: 36000, until: Infinity },
] as const;
type Part = (typeof PARTS)[number];
interface Shown { now: { name: string; step: number; as: string }; face: { shoulders: { yaw: number } } }
interface Man { stepped: boolean; drawAt(world: World, tick: number): Shown }
interface Drawn { who: Who; key: string; man: Man; was: { yaw: number; lookSince: number } | null; out: string[] }
interface Stage { step(n: number): void; world: World; all: Drawn[]; last: Promise<unknown>; off(): void }
interface Read { seconds: number; there: string; ticks: number; paced: number; asked: number; unheld: number; unheldFirst: string; starts: number; over: string[]; overNew: string[]; eleven: string[]; elevenOver: string[]; elevenThere: number; elevenAsked: number }

const stages = new Map<number, Promise<Stage>>();
const stageOf = (seed: number): Promise<Stage> => {
  let made = stages.get(seed);
  if (!made) {
    made = (async () => {
      await readTheList();
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const held = new Map<string, unknown>();
      const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
      const offs: (() => void)[] = [];
      const make = async (who: Who): Promise<Man> => {
        const f = who.toLowerCase();
        const b = await parseGlb(repoPath("public", "assets", "men", `${f}-body.rough.glb`));
        const h = await parseGlb(repoPath("public", "assets", "men", `${f}-head.rough.glb`));
        const o = { config, body: b.scene, animations: b.animations, tier: "rough", head: headOf(who, "rough", h.scene), lines, stepped: true } as never;
        if (who === "Donnie") {
          const m = joinDonnie(o); seatDonnie(m, config);
          const r = reachDonnie(m, config);
          if (!r) throw new Error("Donnie: no reach");
          offs.push(registerReach(r));
          return m as unknown as Man;
        }
        const m = joinVince(o); seatVince(m, config);
        const r = reachVince(m, config);
        if (!r) throw new Error("Vince: no reach");
        offs.push(registerReach(r));
        return m as unknown as Man;
      };
      const all: Drawn[] = [];
      for (const who of ["Vince", "Donnie"] as const) all.push({ who, key: `${who}.${seed}`, man: await make(who), was: null, out: [] });
      return { step: (n: number) => { night.engine.step(n); }, world: night.engine.world as World, all, last: Promise.resolve(), off: () => { for (const off of offs) off(); } };
    })();
    stages.set(seed, made);
  }
  return made;
};
const reads = new Map<string, Promise<Read>>();
const keyOf = (p: Part): string => `${p.seed}.${p.from}`;
const readOf = (p: Part): Promise<Read> => {
  let made = reads.get(keyOf(p));
  if (!made) {
    made = (async () => {
      const stage = await stageOf(p.seed);
      const after = stage.last;
      let done!: () => void;
      stage.last = new Promise<void>((ok) => { done = ok; });
      try {
        await after;
        return readNow(stage, p);
      } finally { done(); }
    })();
    reads.set(keyOf(p), made);
  }
  return made;
};
const readNow = (stage: Stage, p: Part): Read => {
  const t0 = performance.now();
  const w = stage.world;
  const out: Read = { seconds: 0, there: "the part is there", ticks: 0, paced: 0, asked: 0, unheld: 0, unheldFirst: "", starts: 0, over: [], overNew: [], eleven: [], elevenOver: [], elevenThere: 0, elevenAsked: 0 };
  if (w.tick !== p.from) { out.there = `the part is not there: the night stands on tick ${w.tick}, not on ${p.from}`; return out; }
  for (const a of stage.all) out.elevenAsked += THE_11[a.key]!.filter((t) => t >= p.from && t < p.until).length;
  for (; !w.game.over && w.tick < p.until; stage.step(1)) {
    out.ticks++;
    for (const a of stage.all) {
      const m = w.men[a.who];
      g.calls = 0; g.last = null;
      const s = a.man.drawAt(w, w.tick);
      if ((w.tick - m.actionSince) % K !== 0) continue;
      const l = g.last as null | { own: number; before: number; band: number; to: number; back: null | { from: number; turns: readonly number[]; paces: readonly number[]; pace: number } };
      if (DIR) a.out.push(`${w.tick}|${m.action}.${m.variant}|${m.actionSince}|${m.lookSince}|${s.now.name}@${s.now.step}|${f9(s.face.shoulders.yaw)}|${g.calls}|${l ? `${f9(l.own)} ${f9(l.before)} ${f9(l.band)} ${f9(l.to)}` : ""}|${l && l.back ? `${f9(l.back.from)} ${f9(l.back.pace)}` : ""}|${l && l.back ? l.back.turns.map(f9).join(" ") : ""}`);
      const yaw = s.face.shoulders.yaw;
      if (l) {
        out.paced++;
        if (m.actionSince >= 1 && m.lookSince > m.actionSince - 1) {
          out.asked++;
          const kept = (m as unknown as { looksLong?: readonly { since: number }[] }).looksLong;
          if (!kept || !kept.some((b) => b.since <= m.actionSince - 1)) {
            out.unheld++;
            if (!out.unheldFirst) out.unheldFirst = `${a.who} tick ${w.tick} (${m.action}.${m.variant} begun ${m.actionSince}, the look ${m.lookSince})`;
          }
        }
        if (a.was && m.lookSince === w.tick && a.was.lookSince !== m.lookSince) {
          out.starts++;
          const wide = l.band * DEG <= 2.0 + 1e-6 ? 0.25 : 1.5;
          const d = Math.abs(yaw - a.was.yaw) * DEG;
          const said = `${a.who} tick ${w.tick} (${m.action}.${m.variant}, ${s.now.name.split(".action.").pop()}@${s.now.step}): moved ${d.toFixed(4)}, widening ${wide.toFixed(2)}`;
          if (d > wide + 1e-3) { out.over.push(said); if (!BASE_OVER[a.key]!.includes(w.tick)) out.overNew.push(said); }
          if (THE_11[a.key]!.includes(w.tick)) { out.elevenThere++; out.eleven.push(said); if (d > 1.5 + WITHIN_DEGREES) out.elevenOver.push(said); }
        }
      }
      a.was = { yaw, lookSince: m.lookSince };
    }
  }
  if (DIR && (w.game.over || p.until === Infinity)) {
    mkdirSync(DIR, { recursive: true });
    for (const a of stage.all) writeFileSync(`${DIR}/rough.${p.seed}.${a.who}.steps.gz`, gzipSync(a.out.join("\n") + "\n"));
  }
  if (p.until === Infinity) stage.off();
  out.seconds = (performance.now() - t0) / 1000;
  return out;
};
const titleOf = (p: Part): string => `night.first seed ${p.seed}, ticks ${p.from} to ${p.until === Infinity ? "the night's end" : p.until - 1}`;
const saidOf = (p: Part, r: Read): string =>
  `MEASURED lookskept ${titleOf(p)}: ${r.seconds.toFixed(1)} s; ${r.there}; ${r.ticks} ticks drawn; ${r.paced} paced steps; B1: ${r.asked} of them ask a look kept, ${r.unheld} find none${r.unheldFirst ? ` (the first: ${r.unheldFirst})` : ""}; ` +
  `C2: ${r.starts} look's starts with the pace on, ${r.over.length} over the widening, ${r.overNew.length} of them not over on the base${r.overNew.length ? `: ${r.overNew.join("; ")}` : ""}; ` +
  `C3: ${r.elevenThere} of ${r.elevenAsked} named starts there, ${r.elevenOver.length} over 1.50${r.eleven.length ? `: ${r.eleven.join("; ")}` : ""}`;

describe("the looks kept: the bars B1, C2 and C3 on the nights (the men rough, by steps, as the page draws them; the lead's B5691 (1))", () => {
  for (const p of PARTS) {
    it(`THE BARS B1, C2, C3 (prints/pace-rule-read/lookskept.bars.txt): ${titleOf(p)}: no paced step asks a kept look the slice lacks; no look's start is over the widening that is not over on the base; the named starts are there, each 1.50 degrees or under`, async () => {
      const r = await readOf(p);
      console.log(saidOf(p, r));
      expect(r.there, saidOf(p, r)).toBe("the part is there");
      expect(r.paced, saidOf(p, r)).toBeGreaterThan(0);
      expect(r.unheld, saidOf(p, r)).toBe(0);
      expect(r.overNew, saidOf(p, r)).toEqual([]);
      expect(r.elevenThere, saidOf(p, r)).toBe(r.elevenAsked);
      expect(r.elevenOver, saidOf(p, r)).toEqual([]);
    }, 240_000);
  }
});

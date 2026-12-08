// THE LOOK'S TURN OF THE SHOULDERS AT A SECOND START (the lead's B3137 (3), Dec 7, 2026: "The chest's yaw at a
// second start (the holds' series: Vince 1.31 to 7.22 degrees off the clip's from-rest yaw, Donnie 2.24 to 4.24,
// walked out onto the clip's longest wrist steps): name the line that sets it, write a red row, then mend. It
// answers the six NOT MET rows of men.sipcuts.").
//
// What is read: a sip cut by "call", and "call" cut by "raise" some drawn steps later, as tests/men.sipcuts lays
// them (the same slices, the same `befores` as the men's system writes them), the man as the page draws him. On
// each drawn step after the second start: the look's turn of his shoulders (`drawAt`'s face) against the turn
// drawn on the drawn step before.
//
// The bars are the pace's own numbers (src/scenes/men/drawn.ts), said before any mend and not tuned:
//  (a) THE JOIN: on the drawn step the second start's own clip is first drawn, the turn stands no further from the
//      turn drawn on the step before than SHOULDERS_FREE_RAD (1.5 degrees), the most the pace lets the turn go in
//      one step anywhere.
//  (b) THE CLIP'S FIRST STEPS: on each of the other drawn steps of that clip's first OVER_MOST_STEPS (the steps the
//      pace gives SHOULDERS_PACE_RAD to, the join's own among them), the turn's step is no more than
//      SHOULDERS_PACE_RAD (0.25 degrees) and what the look itself turns on that step: the same slice on the same
//      two ticks drawn with no pace laid (`paced: false`, the men's draw options).
//
// `paced: false` IS FOR THIS ROW ALONE (the lead's B3177 (2), Dec 7, 2026: "add one row that the page and the night
// never pass it"): the last row reads every .ts file under src/ and index.html: none writes `paced: false`, and the
// option is named in the two men's man.ts alone, on the line that declares it and the line that reads it.
//
// TWO THINGS OF THE ROW PUT RIGHT, both said to the lead with their numbers (Dec 7, 2026):
//  - (b) was first written with one step more, the ninth, on which the pace's own band grows by
//    SHOULDERS_FREE_RAD. Put right before any mend.
//  - (b)'s "what the look itself turns" was first read as the same step of the clip begun from his rest. That
//    step is itself paced, about another turn, and is read on other ticks of the night: it is not what the look
//    turns under the second start. MEASURED on the mend, rough, Vince, sip.1 cut after step 16 by "call", "raise"
//    26 drawn steps later, the clip joined on its own first tick: on raise.1's steps 0 to 4 the reader's own turn
//    stood at -6.87, -6.28, -5.69, -5.18 and -4.73 degrees (the clip's pose moves his eyes) and the drawn turn
//    was that turn on steps 1 to 3 inside a band of 0.50 to 1.00 degrees: a step of 0.51 degrees against 0.07
//    for the same step from his rest, counted as over by 0.19 (94 and 108 steps so, by 0.19 at the most, with
//    0 joins over). The bar's number (SHOULDERS_PACE_RAD) is as it was said; what it is added to is now read on
//    the same slice and ticks.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { DONNIE } from "../src/scenes/donnie/character";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import * as donnie from "../src/scenes/donnie/built/played";
import { OVER_MOST_STEPS, SHOULDERS_FREE_RAD, SHOULDERS_PACE_RAD } from "../src/scenes/men/drawn";
import { wayHomeOf, type SipRow } from "../src/scenes/men/sip";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { BEFORES_STEPS, beforesAfterStart } from "../src/scenes/sal/puppet/system";
import { VINCE } from "../src/scenes/vince/character";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import * as vince from "../src/scenes/vince/built/played";
import { readTheList } from "../src/sound/testing/listread";

type Played = typeof vince;
const MEN = [
  { who: "Vince", low: "vince", played: vince as Played, join: (b: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }, head: unknown, lines: unknown) => { const m = joinVince({ config, body: b.scene, animations: b.animations, tier: "rough", head, lines } as never); seatVince(m, config); return m as unknown; } },
  { who: "Donnie", low: "donnie", played: donnie as unknown as Played, join: (b: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }, head: unknown, lines: unknown) => { const m = joinDonnie({ config, body: b.scene, animations: b.animations, head, lines } as never); seatDonnie(m, config); return m as unknown; } },
] as const;
type Man = (typeof MEN)[number];
const K = Math.max(1, Math.round(config.clock.tickHz / config.clock.puppetStepHz));
const DEG = 180 / Math.PI;
const NIGHT_T0 = 4000;
const READ_STEPS = 10;
const AFTER_STEPS = 2;
const FIRST_CUTTER = "call";
const SECOND = "raise";
interface Start { action: string; variant: number; since: number; line: null; lineSince: number }
const startOf = (action: string, variant: number, since: number): Start => ({ action, variant, since, line: null, lineSince: 0 });
const keepOf = (P: unknown): number => (P === vince ? VINCE.beforesKeepSteps : DONNIE.beforesKeepSteps) ?? BEFORES_STEPS;
const beforesAt = (T: number, chain: readonly Start[], keep: number): Start[] => beforesAfterStart(chain, T, K, keep);
const short = (name: string): string => name.split(".").slice(-2).join(".");
const sipsOf = (P: Played): { variant: number; name: string }[] => {
  const sips: { variant: number; name: string }[] = [];
  for (let v = 0; v < 8; v++) {
    const name = P.playedFor("sip", v, P.CLIP_NAMES).name;
    if (name && !sips.some((s) => s.name === name)) sips.push({ variant: v, name });
  }
  return sips;
};
interface Shown { now: { name: string; step: number; as: string }; face: { shoulders: { yaw: number } } }
interface Built { drawAt(world: World, tick: number, options?: { paced?: false }): Shown; clips: Map<string, { steps: number }> }
const stages = new Map<string, Promise<{ man: Built; world: World }>>();
const stageOf = (who: Man): Promise<{ man: Built; world: World }> => {
  let made = stages.get(who.low);
  if (!made) {
    made = (async () => {
      await readTheList();
      const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
      night.engine.step(K);
      const held = new Map<string, unknown>();
      const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
      const b = await parseGlb(repoPath("public", "assets", "men", `${who.low}-body.rough.glb`));
      const h = await parseGlb(repoPath("public", "assets", "men", `${who.low}-head.rough.glb`));
      return { man: who.join(b as never, headOf(who.who, "rough", h.scene), lines) as Built, world: night.engine.world as World };
    })();
    stages.set(who.low, made);
  }
  return made;
};

interface Turn { starts: number; joins: number; joinOver: number; joinMost: number; joinAt: string; steps: number; stepOver: number; stepMost: number; stepAt: string }
const turnsOf = async (who: Man, only: string): Promise<Turn> => {
  const { man, world } = await stageOf(who);
  const P = who.played;
  const s = world.men[who.who] as ManState;
  const write = (o: object): void => { Object.assign(s, { lineId: null, lastLineId: null, lineAtStart: null, lineSinceAtStart: 0, carried: [], busyUntil: null }, o); };
  const stepsOf = (name: string): number => man.clips.get(name)?.steps ?? 0;
  const a1 = { action: FIRST_CUTTER, variant: 0, name: P.playedFor(FIRST_CUTTER, 0, P.CLIP_NAMES).name! };
  const a2 = { action: SECOND, variant: 0, name: P.playedFor(SECOND, 0, P.CLIP_NAMES).name! };
  const rest = startOf("idle", 0, NIGHT_T0 - 400);
  const out: Turn = { starts: 0, joins: 0, joinOver: 0, joinMost: 0, joinAt: "", steps: 0, stepOver: 0, stepMost: 0, stepAt: "" };
  for (const sip of sipsOf(P)) {
    if (sip.name !== only) continue;
    const row = (P.SIPS as Record<string, SipRow>)[sip.name]!;
    const sipStart = startOf("sip", sip.variant, NIGHT_T0);
    for (let c = 0; c < row.steps - 1; c++) {
      const way = wayHomeOf(row, c);
      if (!way) continue;
      const since = NIGHT_T0 + (c + 1) * K;
      const c1 = startOf(a1.action, a1.variant, since);
      const first1 = { action: a1.action, variant: a1.variant, actionSince: since, actionUntil: since + stepsOf(a1.name) * K, before: sipStart, befores: beforesAt(since, [sipStart, rest], keepOf(P)), cut: true, cutOf: sipStart };
      const E = way.length + stepsOf(a1.name) + AFTER_STEPS;
      const until1 = since + stepsOf(a1.name) * K;
      const idle1 = startOf("idle", 0, until1);
      const rest1 = { action: "idle", variant: 0, actionSince: until1, actionUntil: until1 + K, before: c1, befores: beforesAt(until1, [c1, sipStart, rest], keepOf(P)), cut: false, cutOf: null };
      // the first cutter alone: the turn drawn on each drawn step after the cut
      const first: { yaw: number; now: Shown["now"] }[] = [];
      for (let e = 0; e < E; e++) {
        write(since + e * K < until1 ? first1 : rest1);
        const shown = man.drawAt(world, since + e * K);
        first.push({ yaw: shown.face.shoulders.yaw, now: { ...shown.now } });
      }
      for (let e2 = 1; e2 <= E; e2++) {
        const T2 = since + e2 * K;
        const cutNow = T2 < until1 ? c1 : idle1;
        write({ action: a2.action, variant: a2.variant, actionSince: T2, actionUntil: T2 + stepsOf(a2.name) * K, before: cutNow, befores: beforesAt(T2, T2 < until1 ? [c1, sipStart, rest] : [idle1, c1, sipStart, rest], keepOf(P)), cut: true, cutOf: cutNow });
        out.starts++;
        let was = first[e2 - 1]!.yaw;
        let joined = -1;
        // the reader's own turn on the clip's step before, the same slice with no pace laid
        let freeWas = 0;
        for (let j = 0; j < READ_STEPS; j++) {
          const shown = man.drawAt(world, T2 + j * K);
          const yaw = shown.face.shoulders.yaw;
          const d = Math.abs(yaw - was);
          const where = `${short(sip.name)} cut after step ${c} by ${short(a1.name)}, then ${short(a2.name)} ${e2} drawn steps later, its drawn step ${j + 1} (${short(shown.now.name)} step ${shown.now.step}): the turn ${(was * DEG).toFixed(2)} -> ${(yaw * DEG).toFixed(2)} degrees`;
          if (shown.now.name === a2.name) {
            const free = joined < 0 || j - joined < OVER_MOST_STEPS ? man.drawAt(world, T2 + j * K, { paced: false }).face.shoulders.yaw : 0;
            const own = Math.abs(free - freeWas);
            freeWas = free;
            if (joined < 0) {
              joined = j;
              out.joins++;
              if (d > SHOULDERS_FREE_RAD + 1e-9) out.joinOver++;
              if (d > out.joinMost) { out.joinMost = d; out.joinAt = where; }
            } else if (j - joined < OVER_MOST_STEPS) {
              const bar = SHOULDERS_PACE_RAD + own;
              out.steps++;
              if (d > bar + 1e-9) out.stepOver++;
              if (d - bar > out.stepMost) { out.stepMost = d - bar; out.stepAt = `${where}, the look's own turn on that step ${(own * DEG).toFixed(2)}`; }
            }
          }
          was = yaw;
        }
      }
    }
  }
  return out;
};

describe("the look's turn of the shoulders at a second start (the man as the page draws him, rough; the lead's B3137 (3))", () => {
  for (const who of MEN) for (const sip of sipsOf(who.played)) {
    it(`${who.who}, ${short(sip.name)} cut by "${FIRST_CUTTER}" then "${SECOND}": the turn steps no more than ${(SHOULDERS_FREE_RAD * DEG).toFixed(2)} degrees onto the second start's clip, and on the other ${OVER_MOST_STEPS - 1} of its first ${OVER_MOST_STEPS} drawn steps no more than ${(SHOULDERS_PACE_RAD * DEG).toFixed(2)} degrees and the look's own turn on that step`, async () => {
      const t0 = performance.now();
      const r = await turnsOf(who, sip.name);
      console.log(`MEASURED ${who.who}, ${short(sip.name)} cut by "${FIRST_CUTTER}" then "${SECOND}": ${((performance.now() - t0) / 1000).toFixed(1)} s, ${r.starts} second starts, the clip first drawn inside ${READ_STEPS} drawn steps in ${r.joins}; (a) THE JOIN over ${(SHOULDERS_FREE_RAD * DEG).toFixed(2)} degrees in ${r.joinOver}, the most ${(r.joinMost * DEG).toFixed(2)} degrees (${r.joinAt}); (b) THE CLIP'S FIRST STEPS: ${r.steps} read, over the pace and the look's own in ${r.stepOver}, by ${(r.stepMost * DEG).toFixed(2)} degrees at the most (${r.stepAt})`);
      expect(r.joins).toBeGreaterThan(500);
      expect(`${r.joinOver} joins over ${(SHOULDERS_FREE_RAD * DEG).toFixed(2)} degrees; ${r.stepOver} of the clip's first steps over the pace and the look's own`).toBe(`0 joins over ${(SHOULDERS_FREE_RAD * DEG).toFixed(2)} degrees; 0 of the clip's first steps over the pace and the look's own`);
    });
  }

  it("the page and the night never pass `paced: false`: no file under src/ nor index.html writes it, and the option is named in the two men's man.ts alone, twice each (declared, read)", () => {
    const files: string[] = [repoPath("index.html")];
    const walk = (dir: string): void => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.(ts|tsx|js|mjs|html)$/.test(e.name)) files.push(p);
      }
    };
    walk(repoPath("src"));
    const root = repoPath(".");
    const passes: string[] = [];
    const names: string[] = [];
    for (const f of files) {
      const text = readFileSync(f, "utf8");
      const rel = f.slice(root.length).replace(/^[\\/]+/, "").replace(/\\/g, "/");
      // written as an option: `paced: false`, `paced : false`, `"paced": false`, `paced = false`
      if (/\bpaced["']?\s*[:=]\s*false\b/.test(text)) passes.push(rel);
      // named as the option: its declaration `paced?:` and its read `.paced`
      const n = (text.match(/\bpaced\?\s*:|\.paced\b/g) ?? []).length;
      if (n > 0) names.push(`${rel} x${n}`);
    }
    console.log(`MEASURED ${files.length} files read under src/ and index.html; writing \`paced: false\`: ${passes.length} (${passes.join(", ")}); naming the option: ${names.join(", ")}`);
    expect(files.length).toBeGreaterThan(200);
    expect(passes).toEqual([]);
    expect(names.sort()).toEqual(["src/scenes/donnie/built/man.ts x2", "src/scenes/vince/built/man.ts x2"]);
  });
});

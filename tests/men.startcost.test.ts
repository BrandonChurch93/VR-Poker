// WHAT A SECOND START'S DRAWING WRITES (the lead's B2995 (1), the ms a second start; B3281, Dec 7, 2026: "the
// backlog's ms a start, a count row first"; "a start's cost is what a headset drops frames on").
//
// A count, not a clock: how many times one drawing of the man writes the place in the room of every bone he has
// (his root's `updateMatrixWorld`, called by src/scenes/<man>/built/man.ts). The count does not move with the
// machine nor with what runs beside it.
//
// What is read: a sip cut by "call", and "call" cut by "raise" some drawn steps later, as tests/men.sipcuts and
// tests/men.secondturn lay them (the same slices, the same `befores` as the men's system writes them), the man as
// the page draws him; every other second start (the odd drawn steps after the first cut), the first 8 drawn
// steps of each. Each step is drawn twice: as the page draws it, and with no pace laid (`paced: false`, the men's
// draw option of tests/men.secondturn; the page and the night never pass it).
//
// THE BAR, said before any mend and not tuned: the pace is read on other steps' poses, so it may write every bone
// ONCE more than the drawing with no pace does (the step being drawn put back after the reads), and no more.
// MORE_MOST is 1.
// NOT COUNTED, said: the faces' `applyBody` (src/faces/body.ts) writes every bone itself each time the look is
// read; that file is the faces' owner's. The ms a drawing are printed for both drawings and have no bar here
// (tests/men.sipcuts prints the ms a start).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { DONNIE } from "../src/scenes/donnie/character";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import * as donnie from "../src/scenes/donnie/built/played";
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
const NIGHT_T0 = 4000;
const READ_STEPS = 8;
const AFTER_STEPS = 2;
const FIRST_CUTTER = "call";
const SECOND = "raise";
const MORE_MOST = 1;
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
interface Shown { now: { name: string; step: number; as: string } }
interface Built { root: THREE.Object3D; drawAt(world: World, tick: number, options?: { paced?: false }): Shown; clips: Map<string, { steps: number }> }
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

interface Cost { starts: number; draws: number; over: number; most: number; mostAt: string; sumMore: number; pacedWrites: number; freeWrites: number; pacedMs: number; freeMs: number; tally: Map<number, number> }
const costOf = async (who: Man, only: string): Promise<Cost> => {
  const { man, world } = await stageOf(who);
  const P = who.played;
  const s = world.men[who.who] as ManState;
  const write = (o: object): void => { Object.assign(s, { lineId: null, lastLineId: null, lineAtStart: null, lineSinceAtStart: 0, carried: [], busyUntil: null }, o); };
  const stepsOf = (name: string): number => man.clips.get(name)?.steps ?? 0;
  const a1 = { action: FIRST_CUTTER, variant: 0, name: P.playedFor(FIRST_CUTTER, 0, P.CLIP_NAMES).name! };
  const a2 = { action: SECOND, variant: 0, name: P.playedFor(SECOND, 0, P.CLIP_NAMES).name! };
  const rest = startOf("idle", 0, NIGHT_T0 - 400);
  const out: Cost = { starts: 0, draws: 0, over: 0, most: 0, mostAt: "", sumMore: 0, pacedWrites: 0, freeWrites: 0, pacedMs: 0, freeMs: 0, tally: new Map() };
  // the count: every call of his root's updateMatrixWorld
  expect(man.root).toBeInstanceOf(THREE.Object3D);
  const own = man.root.updateMatrixWorld;
  let writes = 0;
  man.root.updateMatrixWorld = function (this: THREE.Object3D, force?: boolean): void { writes++; own.call(this, force); };
  try {
    for (const sip of sipsOf(P)) {
      if (sip.name !== only) continue;
      const row = (P.SIPS as Record<string, SipRow>)[sip.name]!;
      const sipStart = startOf("sip", sip.variant, NIGHT_T0);
      for (let c = 0; c < row.steps - 1; c++) {
        const way = wayHomeOf(row, c);
        if (!way) continue;
        const since = NIGHT_T0 + (c + 1) * K;
        const c1 = startOf(a1.action, a1.variant, since);
        const E = way.length + stepsOf(a1.name) + AFTER_STEPS;
        const until1 = since + stepsOf(a1.name) * K;
        const idle1 = startOf("idle", 0, until1);
        for (let e2 = 1; e2 <= E; e2 += 2) {
          const T2 = since + e2 * K;
          const cutNow = T2 < until1 ? c1 : idle1;
          write({ action: a2.action, variant: a2.variant, actionSince: T2, actionUntil: T2 + stepsOf(a2.name) * K, before: cutNow, befores: beforesAt(T2, T2 < until1 ? [c1, sipStart, rest] : [idle1, c1, sipStart, rest], keepOf(P)), cut: true, cutOf: cutNow });
          out.starts++;
          for (let j = 0; j < READ_STEPS; j++) {
            writes = 0;
            let t = performance.now();
            const shown = man.drawAt(world, T2 + j * K);
            out.pacedMs += performance.now() - t;
            const paced = writes;
            writes = 0;
            t = performance.now();
            man.drawAt(world, T2 + j * K, { paced: false });
            out.freeMs += performance.now() - t;
            const free = writes;
            const more = paced - free;
            out.draws++;
            out.pacedWrites += paced;
            out.freeWrites += free;
            out.sumMore += more;
            out.tally.set(more, (out.tally.get(more) ?? 0) + 1);
            if (more > MORE_MOST) out.over++;
            if (more > out.most) { out.most = more; out.mostAt = `${short(sip.name)} cut after step ${c} by ${short(a1.name)}, then ${short(a2.name)} ${e2} drawn steps later, its drawn step ${j + 1} (${short(shown.now.name)} step ${shown.now.step}): ${paced} writes with the pace, ${free} with none`; }
          }
        }
      }
    }
  } finally {
    man.root.updateMatrixWorld = own;
  }
  return out;
};

describe("what a second start's drawing writes (the man as the page draws him, rough; the lead's B2995 (1), B3281)", () => {
  for (const who of MEN) for (const sip of sipsOf(who.played)) {
    it(`${who.who}, ${short(sip.name)} cut by "${FIRST_CUTTER}" then "${SECOND}": a drawing with the pace writes every bone's place at most ${MORE_MOST} time more than the same drawing with no pace laid`, async () => {
      const t0 = performance.now();
      const r = await costOf(who, sip.name);
      const tally = [...r.tally.entries()].sort((a, b) => a[0] - b[0]).map(([more, n]) => `${more} more: ${n}`).join(", ");
      console.log(`MEASURED ${who.who}, ${short(sip.name)} cut by "${FIRST_CUTTER}" then "${SECOND}": ${((performance.now() - t0) / 1000).toFixed(1)} s, ${r.starts} second starts, ${r.draws} drawn steps each drawn with the pace and with none; whole writes of his bones a drawing: ${(r.pacedWrites / Math.max(1, r.draws)).toFixed(2)} with the pace, ${(r.freeWrites / Math.max(1, r.draws)).toFixed(2)} with none; over ${MORE_MOST} more in ${r.over} of ${r.draws}, the most ${r.most} more (${r.mostAt}); by how many more: ${tally}; PRINTED, NO BAR: ${(r.pacedMs / Math.max(1, r.draws)).toFixed(2)} ms a drawing with the pace, ${(r.freeMs / Math.max(1, r.draws)).toFixed(2)} with none`);
      expect(r.draws).toBeGreaterThan(2000);
      expect(`${r.over} of ${r.draws} drawings write his bones more than ${MORE_MOST} time more`).toBe(`0 of ${r.draws} drawings write his bones more than ${MORE_MOST} time more`);
    });
  }
});

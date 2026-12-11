// HOW OFTEN A SECOND START'S DRAWING READS THE WHOLE FACE (the lead's B3287 (4), B3302 and B3307 (2), Dec 8, 2026:
// "a pace read that asks only for the turn should not pay for a face"; "You write the row red first on your side";
// "A file of its own beside men.startcost, marked expected-fail by name with the numbers ..., its title names B3302
// as what it waits on; the mark comes off in the same commit that takes the faces' helper").
//
// A count, not a clock: the calls of the faces' `faceAt` (src/faces/face.ts, the faces' owner's file; not touched)
// in one drawing of the man. `faceAt` gives the whole face: the look's turns, the lids, the eyes' shapes, the darts,
// the mouth. The pace of his shoulders (src/scenes/<man>/built/man.ts: paceBeforeOf, walkOutPaceOf, joinedPaceOf)
// reads the look on other steps' poses and takes ONE number from each read, the shoulders' turn; each such read is
// two calls of `faceAt` (the look read again from where the eyes stand after the turns), and four where his face's
// row is not the drawn world's (the breath's own read, which the faces' owner says does not move the turn).
//
// What is read: as tests/men.startcost (the same second starts: a sip cut by "call", then "call" cut by "raise";
// every other second start, the first 8 drawn steps of each; each step drawn as the page draws it and with no pace
// laid, `paced: false`). The count is taken by a wrapper round `faceAt` in this file alone (vi.mock), which is why
// this row has a file of its own: the wrapper's cost would sit in the ms tests/men.startcost prints.
//
// THE BAR, proposed by me from what the pace needs and taken by the lead (B3307 (2)), not tuned: a drawing with the
// pace reads the whole face no more often than the same drawing with no pace laid.
// NOT MET, by name: it WAITS ON B3302, a small reader of the faces' that gives the turn after the seat's bound
// without lids, shapes and mouth (the faces' owner's offer of 12:09 AM MT Dec 8; the lead: YES). The rows are marked
// expected-fail with their counts in their titles; a plain row beside each holds the counts to what the titles
// say. PRINTED, NO BAR: the ms inside `faceAt` a drawing (the wrapper's own cost is in them), the calls of
// `applyBody`, and the whole writes of his bones (their bar is tests/men.startcost's).
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
const calls = vi.hoisted(() => ({ faceAt: 0, faceMs: 0, applyBody: 0 }));
vi.mock("../src/faces/face", async (orig) => {
  const m = await orig<typeof import("../src/faces/face")>();
  return { ...m, faceAt: (...a: Parameters<typeof m.faceAt>) => { calls.faceAt++; const t = performance.now(); try { return m.faceAt(...a); } finally { calls.faceMs += performance.now() - t; } } };
});
vi.mock("../src/faces/body", async (orig) => {
  const m = await orig<typeof import("../src/faces/body")>();
  return { ...m, applyBody: (...a: Parameters<typeof m.applyBody>) => { calls.applyBody++; return m.applyBody(...a); } };
});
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

const FA = { paced: 0, free: 0, pacedMs: 0, freeMs: 0, pacedBody: 0, freeBody: 0, pacedMost: 0, freeMost: 0, draws: 0, over: 0, tally: new Map<number, number>() };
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
            let f0 = calls.faceAt, m0 = calls.faceMs, b0 = calls.applyBody;
            let t = performance.now();
            const shown = man.drawAt(world, T2 + j * K);
            out.pacedMs += performance.now() - t;
            FA.paced += calls.faceAt - f0; FA.pacedMs += calls.faceMs - m0; FA.pacedBody += calls.applyBody - b0;
            FA.pacedMost = Math.max(FA.pacedMost, calls.faceAt - f0);
            FA.tally.set(calls.faceAt - f0, (FA.tally.get(calls.faceAt - f0) ?? 0) + 1);
            const facePaced = calls.faceAt - f0;
            const paced = writes;
            writes = 0;
            f0 = calls.faceAt; m0 = calls.faceMs; b0 = calls.applyBody;
            t = performance.now();
            man.drawAt(world, T2 + j * K, { paced: false });
            out.freeMs += performance.now() - t;
            FA.free += calls.faceAt - f0; FA.freeMs += calls.faceMs - m0; FA.freeBody += calls.applyBody - b0;
            FA.freeMost = Math.max(FA.freeMost, calls.faceAt - f0);
            if (facePaced > calls.faceAt - f0) FA.over++;
            FA.draws++;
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

interface Reads { r: Cost; draws: number; paced: number; free: number; pacedMost: number; freeMost: number; pacedMs: number; freeMs: number; pacedBody: number; freeBody: number; tally: string; over: number; seconds: number }
const made = new Map<string, Promise<Reads>>();
const readOf = (who: Man, sip: string): Promise<Reads> => {
  const key = `${who.who} ${sip}`;
  let p = made.get(key);
  if (!p) {
    p = (async () => {
      const t0 = performance.now();
      Object.assign(FA, { paced: 0, free: 0, pacedMs: 0, freeMs: 0, pacedBody: 0, freeBody: 0, pacedMost: 0, freeMost: 0, draws: 0, over: 0 });
      FA.tally.clear();
      const r = await costOf(who, sip);
      return { r, draws: FA.draws, paced: FA.paced, free: FA.free, pacedMost: FA.pacedMost, freeMost: FA.freeMost, pacedMs: FA.pacedMs, freeMs: FA.freeMs, pacedBody: FA.pacedBody, freeBody: FA.freeBody, tally: [...FA.tally.entries()].sort((x, y) => x[0] - y[0]).map(([n, c]) => `${n}: ${c}`).join(", "), over: FA.over, seconds: (performance.now() - t0) / 1000 };
    })();
    made.set(key, p);
  }
  return p;
};
// The counts as read on the line (agent/men-roadb-line, Dec 8, 2026): calls of faceAt a drawing, with the pace against with none.
//
// VINCE'S TWO PINS WRITTEN ANEW (the lead's B6082 (6), 12:36 AM MT Dec 11, 2026; scratch). The old pins: 7.53 (sip.1) and
// 7.67 (sip.2) against 2.00, as read on the line and on d132284d020313b930c70cdd0f9efb8139ae8d09. The new number: 7.80
// against 2.00 for both, as the rows print since bb21df51fe929fbb3d2b2cec6c9cbeced4791297 (MEASURED there, 44,768 calls
// in 5,736 drawings, and in the whole read of 10:06 PM MT Dec 10 to 12:08 AM MT Dec 11, 2026).
// The cause: no caller of faceAt calls more; his sips are shorter on the 18-step way home, the read has 717 second
// starts where it had 884, and the drawings left are in larger part the ones that ask most.
// THE BAR IS NOT TOUCHED: 2.00, a drawing with the pace reads the whole face no more often than with no pace laid. It
// stands NOT MET; the two rows that hold it keep their expected-fail mark.
const NOT_MET: Record<string, string> = {
  "Vince sip.1": "7.80 against 2.00",
  "Vince sip.2": "7.80 against 2.00",
  "Donnie sip.1": "16.24 against 4.00",
  "Donnie sip.2": "16.54 against 4.00",
  "Donnie sip.3": "16.14 against 4.00",
};

describe("how often a second start's drawing reads the whole face (the man as the page draws him, rough; the lead's B3302, B3307 (2))", () => {
  for (const who of MEN) for (const sip of sipsOf(who.played)) {
    const title = `${who.who}, ${short(sip.name)} cut by "${FIRST_CUTTER}" then "${SECOND}"`;
    const was = NOT_MET[`${who.who} ${short(sip.name)}`] ?? "no count said";
    it(`${title}: the read is made, and its counts are the ones the row below says (${was} calls of faceAt a drawing)`, async () => {
      const x = await readOf(who, sip.name);
      console.log(`MEASURED ${title}: ${x.seconds.toFixed(1)} s, ${x.r.starts} second starts, ${x.draws} drawn steps each drawn with the pace and with none; calls of faceAt a drawing: ${(x.paced / x.draws).toFixed(2)} with the pace (the most ${x.pacedMost}), ${(x.free / x.draws).toFixed(2)} with none (the most ${x.freeMost}); more with the pace in ${x.over} of ${x.draws} drawings; drawings by calls with the pace: ${x.tally}; PRINTED, NO BAR: ${(x.pacedMs / x.draws).toFixed(3)} ms inside faceAt a drawing with the pace of the drawing's ${(x.r.pacedMs / x.r.draws).toFixed(3)}, ${(x.freeMs / x.draws).toFixed(3)} of ${(x.r.freeMs / x.r.draws).toFixed(3)} with none; calls of applyBody a drawing ${(x.pacedBody / x.draws).toFixed(2)} and ${(x.freeBody / x.draws).toFixed(2)}; whole writes of his bones a drawing ${(x.r.pacedWrites / x.r.draws).toFixed(2)} and ${(x.r.freeWrites / x.r.draws).toFixed(2)}`);
      expect(x.draws).toBeGreaterThan(2000);
      expect(`${(x.paced / x.draws).toFixed(2)} against ${(x.free / x.draws).toFixed(2)}`).toBe(was);
    });
    it.fails(`NOT MET, WAITS ON B3302 (the faces' reader of the turn alone): ${title}: a drawing with the pace reads the whole face no more often than the same drawing with no pace laid (read on the line: ${was} calls of faceAt a drawing)`, async () => {
      const x = await readOf(who, sip.name);
      expect(x.draws).toBeGreaterThan(2000);
      expect(`${x.over} of ${x.draws} drawings read the whole face more often with the pace`).toBe(`0 of ${x.draws} drawings read the whole face more often with the pace`);
    });
  }
});

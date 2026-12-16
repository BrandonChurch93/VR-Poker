// SAL'S TELL IN HIS BODY (the register's row sal.action.his-tell; the lead's B8028, Dec 15, 2026: "the next
// unbuilt thing by npm run parts").
//
// What was so: the kit's word is "He puffs faster when he is bluffing". The game put the word sal_puffs_faster
// on his slice while he bluffed, his puffs came sooner and oftener, and his face took the tell's mix; the puff
// itself was the same slow one, and the body file's performance of the tell (four quick puffs, his shoulders up
// with each) was started by no code. Now the tell plays the three beats of F1.13 (B8944). The source still
// has four; the body, face and ember skip the same one, even in a mix after a cut. Sound: sound.telldraws.
//
// The rows read ticks, steps and names only; seconds are printed, never asserted against a wall clock.
import { describe, expect, it } from "vitest";
import type { Mesh, MeshStandardMaterial } from "three";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Before, type ManState, type World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { readTell, sayTell } from "../src/scenes/men/tell.tool";
import { builtPuffAt, puffTold, seatSal } from "../src/scenes/sal/built/man";
import { headPlanAt } from "../src/scenes/sal/built/headdrawn";
import { boneNumbers, builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { plainName } from "../src/scenes/sal/built/wear";
import { beatOfFileMark, performanceAt, playedFor, TELL_ACTION, TELL_PERFORMANCE, TELL_WORD, tellFor, tellShowedAt } from "../src/scenes/sal/built/played";
import puff from "../src/scenes/sal/built/puff.json";
import seconds from "../src/scenes/sal/built/seconds.json";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const STEPS = (seconds as unknown as { steps: Record<string, number> }).steps;
const NAMES = new Set(Object.keys(STEPS));
const KNOTS = (puff as unknown as { performances: Record<string, { steps: number; knots: number[][] }> }).performances;

/** His slice of a fresh room, puffing from `since` to `until`. */
const puffing = (since: number, until: number, more: Partial<ManState> = {}): ManState => {
  const world = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: false, script: [] as never }).engine.world as World;
  return { ...world.men.Sal, action: TELL_ACTION, variant: 1, actionSince: since, actionUntil: until, lineId: null, lastLineId: null, ...more };
};

describe("Sal's tell in his body: he puffs faster when he is bluffing", () => {
  it("knows from his slice alone whether the word showed on a tick: showing now, or in the showing before this one", () => {
    expect(tellShowedAt({ tellSince: {}, tellUntil: {} }, 100)).toBe(false);
    expect(tellShowedAt({ tellSince: { [TELL_WORD]: 80 }, tellUntil: {} }, 100)).toBe(true);
    expect(tellShowedAt({ tellSince: { [TELL_WORD]: 80 }, tellUntil: {} }, 80)).toBe(true);
    expect(tellShowedAt({ tellSince: { [TELL_WORD]: 80 }, tellUntil: {} }, 76)).toBe(false);
    // Taken off at 140: it showed from 80 to 139.
    expect(tellShowedAt({ tellSince: {}, tellUntil: { [TELL_WORD]: { since: 80, until: 140 } } }, 100)).toBe(true);
    expect(tellShowedAt({ tellSince: {}, tellUntil: { [TELL_WORD]: { since: 80, until: 140 } } }, 140)).toBe(false);
    expect(tellShowedAt({ tellSince: {}, tellUntil: { [TELL_WORD]: { since: 80, until: 140 } } }, 76)).toBe(false);
    // Another man's word, a slice with no fields, a tick that is no number: no.
    expect(tellShowedAt({ tellSince: { vince_toothpick_stops: 0 }, tellUntil: {} }, 100)).toBe(false);
    expect(tellShowedAt(null, 100)).toBe(false);
    expect(tellShowedAt({ tellSince: { [TELL_WORD]: 80 }, tellUntil: {} }, Number.NaN)).toBe(false);
    // Only his puff, and only where the file holds the performance.
    expect(tellFor({ tellSince: { [TELL_WORD]: 80 }, tellUntil: {} }, TELL_ACTION, 100, NAMES)).toBe(TELL_PERFORMANCE);
    expect(tellFor({ tellSince: { [TELL_WORD]: 80 }, tellUntil: {} }, "sip", 100, NAMES)).toBeNull();
    expect(tellFor({ tellSince: { [TELL_WORD]: 80 }, tellUntil: {} }, TELL_ACTION, 100, new Set<string>())).toBeNull();
  });

  it("plays the tell's own performance through a puff begun while the word showed, to its end even where the word is taken off part way, and the puff's own otherwise", () => {
    expect(STEPS[TELL_PERFORMANCE]).toBeGreaterThan(0);
    const own = playedFor(TELL_ACTION, 1, NAMES).name;
    expect(own).not.toBe(TELL_PERFORMANCE);
    const told = puffing(200, 416, { tells: [TELL_WORD], tellSince: { [TELL_WORD]: 120 }, tellUntil: {} });
    const off = puffing(200, 416, { tells: [], tellSince: {}, tellUntil: { [TELL_WORD]: { since: 120, until: 260 } } });
    const before = puffing(200, 416, { tells: [TELL_WORD], tellSince: { [TELL_WORD]: 260 }, tellUntil: {} });
    const none = puffing(200, 416);
    for (let tick = 200; tick < 416; tick++) {
      const beat = Math.floor((tick - 200) / k);
      const step = beat < 15 ? beat : beat + 7;
      expect(performanceAt(told, tick, k, NAMES), `tick ${tick}`).toEqual({ name: TELL_PERFORMANCE, step, as: "PLAYS" });
      // Taken off at 260, inside the puff: he finishes the one he began.
      expect(performanceAt(off, tick, k, NAMES), `tick ${tick}, taken off`).toEqual({ name: TELL_PERFORMANCE, step, as: "PLAYS" });
      // Put on at 260, inside the puff: the slow one he began goes on.
      expect(performanceAt(before, tick, k, NAMES), `tick ${tick}, put on later`).toEqual({ name: own, step: beat, as: "PLAYS" });
      expect(performanceAt(none, tick, k, NAMES), `tick ${tick}, no word`).toEqual({ name: own, step: beat, as: "PLAYS" });
    }
    // The line whose act is a puff (E8.06, "he puffs") keeps the act's own performance, the word showing or not.
    const withLine = puffing(200, 328, { tells: [TELL_WORD], tellSince: { [TELL_WORD]: 120 }, tellUntil: {}, lineId: "E8.06", lineSince: 200, lastLineId: "E8.06" });
    for (let beat = 0; beat < 32; beat++) {
      expect(performanceAt(withLine, 200 + k * beat, k, NAMES)).toEqual({ name: "sal.act.E8.06.1", step: beat, as: "PLAYS" });
    }
    // No other action of his is touched by the word.
    const sip = puffing(200, 416, { action: "sip", variant: 0, tells: [TELL_WORD], tellSince: { [TELL_WORD]: 120 }, tellUntil: {} });
    expect(performanceAt(sip, 240, k, NAMES).name).toBe(playedFor("sip", 0, NAMES).name);
  });

  it("plays three quick puffs out of the file's four, with no long draw laid over the gaps", () => {
    const row = KNOTS[TELL_PERFORMANCE]!;
    expect(row).toBeDefined();
    expect(row.steps).toBe(STEPS[TELL_PERFORMANCE]);
    const full = row.knots.filter(([, v]) => v === 1).map(([s]) => s!);
    const none = row.knots.filter(([, v]) => v === 0).map(([s]) => s!);
    expect(full).toEqual([4, 11, 18, 25]);
    expect(none).toEqual([0, 8, 15, 22, 29]);
    expect(row.knots.map(([, v]) => v)).toEqual([0, 1, 0, 1, 0, 1, 0, 1, 0]);
    const told = puffing(200, 416, { tells: [TELL_WORD], tellSince: { [TELL_WORD]: 120 }, tellUntil: {} });
    const plays = Array.from({ length: 54 }, (_, beat) => performanceAt(told, 200 + beat * k, k, NAMES));
    const peaks = plays.flatMap((p, i) => builtPuffAt(p) === 1 ? [i] : []);
    expect(peaks).toEqual([4, 11, 18]);
    expect(plays.slice(22).every(p => puffTold(1, p) === 0)).toBe(true);
    for (const beat of [0, 8, 15, 22]) expect(puffTold(1, plays[beat]!)).toBe(0);
    for (let file = 0; file < row.steps; file++) {
      const beat = beatOfFileMark(TELL_PERFORMANCE, file);
      if (file >= 15 && file < 22) expect(beat).toBeNull();
      else expect(plays[beat!]!.step).toBe(file);
    }
    // Quicker: from one full draw to the next in the tell is less than from the slow puff's draw to its end.
    const gaps = peaks.slice(1).map((s, i) => s - peaks[i]!);
    const slow = KNOTS["sal.action.idle-at-the-table.1"]!;
    const slowDraw = slow.knots.filter(([, v]) => v === 1).map(([s]) => s!);
    expect(Math.max(...gaps)).toBeLessThan(slowDraw[slowDraw.length - 1]! - slowDraw[0]!);
    for (const s of full) {
      expect(builtPuffAt({ name: TELL_PERFORMANCE, step: s, as: "PLAYS" })).toBe(1);
      expect(puffTold(0, { name: TELL_PERFORMANCE, step: s, as: "PLAYS" })).toBe(1);
    }
    for (const s of none) {
      // The stand-in says a full draw here (1); between the tell's quick puffs his face is told none.
      expect(puffTold(1, { name: TELL_PERFORMANCE, step: s, as: "PLAYS" }), `step ${s}`).toBe(0);
    }
    // Every other performance is told as before: the more of the two.
    expect(puffTold(0.7, { name: "sal.action.idle-at-the-table.1", step: 0, as: "PLAYS" })).toBe(0.7);
    expect(puffTold(0.2, { name: "sal.action.idle-at-the-table.1", step: 8, as: "PLAYS" })).toBe(1);
    expect(puffTold(0.6, { name: "sal.action.sip.1", step: 3, as: "PLAYS" })).toBe(0.6);
    expect(puffTold(0.6, { name: TELL_PERFORMANCE, step: 4, as: "HOLD" })).toBe(0.6);
    console.log(`MEASURED: the tell's three draws at played steps ${peaks.join(", ")} (file ${full.join(", ")}; ${gaps.join(", ")} played steps apart, ${(gaps[0]! / config.clock.puppetStepHz).toFixed(2)} s); the slow puff holds one draw from step ${slowDraw[0]} to ${slowDraw[slowDraw.length - 1]}.`);
  });

  for (const tier of ["rough", "film"] as const) {
    it.skipIf(!builtOnDisk(tier))(`${tier}: the cut joins identical poses, with three cheek and ember peaks; an interruption reads the pose actually shown`, async () => {
      const man = await joinFromDisk(tier);
      try {
        seatSal(man, config);
        man.pose(TELL_PERFORMANCE, 15);
        const low = boneNumbers(man);
        expect(low.length).toBeGreaterThan(0);
        man.pose(TELL_PERFORMANCE, 22);
        expect(boneNumbers(man)).toEqual(low);
        man.pose(TELL_PERFORMANCE, 25);
        expect(boneNumbers(man)).not.toEqual(low);
        const embers = new Set<MeshStandardMaterial>();
        man.head.own?.node.traverse(o => {
          const mesh = o as Mesh;
          if (!mesh.isMesh) return;
          for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
            if (plainName(m.name) === "clay_ember") embers.add(m as MeshStandardMaterial);
          }
        });
        expect(embers.size).toBeGreaterThan(0);
        const start = 200;
        const world = emptyWorld(config, 1987);
        const sal = world.men.Sal;
        const idle: Before = { action: "idle", variant: 0, since: 0, line: null, lineSince: -1 };
        Object.assign(sal, puffing(start, 416, {
          tells: [TELL_WORD], tellSince: { [TELL_WORD]: 120 }, tellUntil: {}, before: idle, befores: [idle],
        }));
        const shown = Array.from({ length: 30 }, (_, beat) => {
          const tick = start + k * beat;
          const draw = man.drawAt(world, tick);
          expect(draw.now).toEqual(headPlanAt(sal, tick, config).now);
          const shapes = draw.face.shapes;
          return [shapes.mouthPucker ?? 0, shapes.cheekSquintLeft ?? 0, shapes.cheekSquintRight ?? 0, ...Array.from(embers, m => m.emissiveIntensity)];
        });
        for (let j = 0; j < shown[0]!.length; j++) {
          const samples = shown.map(values => values[j]!);
          const maxima = samples.flatMap((v, i) => v > samples[i - 1]! && v > samples[i + 1]! ? [i] : []);
          expect(maxima, `channel ${j}: ${samples.join(", ")}`).toEqual([4, 11, 18]);
          for (const i of [8, 15, 22]) expect(samples[i]!).toBeCloseTo(samples[0]!, 6);
        }
        const before: Before = { action: TELL_ACTION, variant: 1, since: start, line: null, lineSince: -1, span: 216 };
        for (const last of [14, 15, 18, 22]) {
          const tick = start + (last + 1) * k;
          Object.assign(sal, {
            action: "call", variant: 0, actionSince: tick, actionUntil: tick + 52,
            before, befores: [before, idle], tells: [], tellSince: {}, tellUntil: { [TELL_WORD]: { since: 120, until: tick } },
          });
          const was = { name: TELL_PERFORMANCE, step: last < 15 ? last : last + 7, as: "PLAYS" };
          expect(headPlanAt(sal, tick, config).base).toEqual(was);
          expect(man.drawAt(world, tick).mix?.base).toEqual(was);
        }
        console.log(`MEASURED: ${tier}, ${low.length} equal bone numbers at 15 and 22, three peaks in the face and ${embers.size} ember material(s).`);
      } finally { man.dispose(); }
    });
  }

  it("is drawn in a whole night: every puff begun while he bluffs is the quick one, his shoulders rise oftener in it, no hand goes under the top and no wrist jumps", async () => {
    await readTheList();
    const seated = await seatThree("rough");
    const read = readTell(seated, "night.first", 1987);
    seated.leave();
    for (const line of sayTell(read)) console.log(`MEASURED ${line}`);
    expect(read.shows).toBeGreaterThan(0);
    expect(read.puffsTold.length).toBeGreaterThan(0);
    expect(read.puffsTold.length).toBeLessThan(read.puffs);
    let whole = 0;
    for (const p of read.puffsTold) {
      const at = `puff from tick ${p.since}`;
      expect(p.rule.ticks, at).toBeGreaterThan(0);
      expect(p.rule.tell, at).toBe(p.rule.ticks);
      expect(p.bare.tell, at).toBe(0);
      expect(p.rule.under, at).toBe(0);
      expect(p.rule.wristMm, at).toBeLessThanOrEqual(BAR_MM);
      // Count the actual cigar, not every breath in the rest of a long action. Check even the
      // interrupted runs, every sub-step and the entire tail (A5.01 at 47264 on seed 1987).
      const hot = p.ember.flatMap((value, i) => value > p.ember[0]! ? [i] : []);
      const expectedHot = p.ember.flatMap((_, i) => {
        const step = Math.floor(i / k);
        return step > 0 && step < 22 && step !== 8 && step !== 15 ? [i] : [];
      });
      expect(hot, at).toEqual(expectedHot);
      const peaks = p.ember.flatMap((v, i) => v > p.ember[i - 1]! && v > p.ember[i + k]! ? [i] : []);
      expect(peaks, at).toEqual([4, 11, 18].map(step => step * k).filter(i => i + k < p.rule.ticks));
      // By played step 22 the third draw has fallen back to rest. Also keep the whole-action
      // shoulder comparison: at 47172 another ordinary breath peaks well after the cigar goes dim.
      if (p.rule.ticks >= 23 * k) {
        whole++;
        expect(p.rule.riseTicks.filter(tick => tick < p.since + 23 * k), at).toHaveLength(3);
        expect(p.rule.rises, at).toBeGreaterThanOrEqual(3);
        expect(p.rule.rises, at).toBeGreaterThan(p.bare.rises);
      }
    }
    expect(whole).toBeGreaterThan(0);
  }, 600_000);
});

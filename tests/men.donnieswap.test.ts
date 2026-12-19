// DONNIE'S SWAP OF CARDS IS DRAWN AFTER HIS ASK FOR THEM (the register's row donnie.action.swap-cards; the lead's
// B8356, Dec 16, 2026: "as actual played performance"; "the old 89.2 mm skip is not acceptable"; "prove
// fast-forward and arbitrary entry, timing, fan and no added busy ticks, keep the 60 mm bar").
//
// What was so: the puppet has one action for the ask and the swap ("ask for cards"), as long as the ask's clip;
// the file's one clip of his swap (donnie.action.swap-cards.1, 25 steps) was started by no code, because his left
// wrist goes 89.2 mm on its steps 9 and 10. Now (src/scenes/donnie/built/played.ts, `thenOf`, `halvesOf`;
// src/scenes/men/drawn.ts): where his rest begins on the end of the ask's clock the swap is drawn first, as
// Vince's is, with the file's steps 8, 9 and 10 each drawn in two halves (28 drawn steps), and his rest begins on
// its last step. No tick of the night moves; a start that comes meanwhile goes over from where he is.
//
// The rows read ticks and steps only (never seconds of the wall). The wrists' bar is the men's 60 mm.
// NOT HELD here: which tick the table takes his row of new cards up on (FAN_UP_STEP.Donnie stays empty: the
// table's own taking up stands, src/scenes/men/holds.ts); a picture; a headset.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Before, ManState, World } from "../src/core/world";
import type { BuiltDonnie } from "../src/scenes/donnie/built/man";
import { BOOK, SWAP, SWAP_HALVES, ownDrawnAt, performanceAt } from "../src/scenes/donnie/built/played";
import { drawnStepsOf, type Drawn } from "../src/scenes/men/drawn";
import { fanHoldOf, fanUpAt } from "../src/scenes/men/holds";
import { freshWorld, seatThree } from "../src/scenes/men/nightwrists.tool";
import { HAND } from "../src/scenes/table";
import { holdLAt, manFanHold } from "../src/scenes/table/fanhold";
import donnieHolds from "../src/scenes/table/fanhold.donnie.json";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const BAR_MM = 60;
const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const SINCE = 2000;
const FILE_STEPS = 25;
const DRAWN_STEPS = FILE_STEPS + SWAP_HALVES.length;
const longIdle: Before = { action: "idle", variant: 0, since: SINCE - 4000, line: null, lineSince: -1 };
const ask = (variant: number): Before => ({ action: "ask for cards", variant, since: SINCE, line: null, lineSince: -1 });

/** His slice on a tick: the ask from SINCE, then (from `restAt`) his rest, then (from `nextAt`) the action `next`. */
const sliceAt = (s: ManState, tick: number, variant: number, restAt: number, nextAt = Infinity, next = "lean back"): void => {
  const rest: Before = { action: "idle", variant: 0, since: restAt, line: null, lineSince: -1 };
  const o = s as unknown as Record<string, unknown>;
  if (tick < SINCE) Object.assign(o, { action: "idle", variant: 0, actionSince: SINCE - 4000, actionUntil: SINCE, cut: false, cutOf: null, before: null, befores: [], homing: null });
  else if (tick < restAt) Object.assign(o, { action: "ask for cards", variant, actionSince: SINCE, actionUntil: restAt, cut: false, cutOf: null, before: longIdle, befores: [longIdle], homing: null });
  else if (tick < nextAt) Object.assign(o, { action: "idle", variant: 0, actionSince: restAt, actionUntil: restAt + 4000, cut: false, cutOf: null, before: ask(variant), befores: [ask(variant), longIdle], homing: null });
  else Object.assign(o, { action: next, variant: 0, actionSince: nextAt, actionUntil: nextAt + 4000, cut: false, cutOf: null, before: rest, befores: [rest, ask(variant), longIdle], homing: null });
};
/** The file's step drawn on the swap's drawn step `d`, and whether it is the half way to it (played.ts, SWAP_HALVES). */
const fileStepOf = (d: number): { step: number; half: boolean } => {
  let at = 0;
  for (let step = 0; step < FILE_STEPS; step += 1) {
    if (SWAP_HALVES.includes(step)) { if (at === d) return { step, half: true }; at += 1; }
    if (at === d) return { step, half: false };
    at += 1;
  }
  return { step: FILE_STEPS - 1, half: false };
};
/** The drawn step of the swap a drawn pose of it is on. */
const drawnStepOfPose = (now: Readonly<Drawn>): number => {
  const half = SWAP_HALVES.includes(now.step) && now.from?.name === SWAP && now.from.step === now.step - 1 && now.mix === 0.5;
  return now.step + SWAP_HALVES.filter((h) => h < now.step).length + (SWAP_HALVES.includes(now.step) && !half ? 1 : 0);
};

describe("Donnie's swap of cards after his ask for them", () => {
  it("is drawn step by step where his rest begins on the end of the ask's clock, the file's steps 8, 9 and 10 in two halves, and not where another start or a cut comes there", async () => {
    const seated = await seatThree("rough", true);
    try {
      const names = new Set(Object.keys(seated.steps));
      expect(seated.steps[SWAP]).toBe(FILE_STEPS);
      expect(SWAP_HALVES).toEqual([8, 9, 10]);
      expect(drawnStepsOf(BOOK, SWAP)).toBe(DRAWN_STEPS);
      const world = freshWorld(1987);
      const s = world.men.Donnie;
      const asks = new Set<string>();
      for (let variant = 0; variant < 3; variant += 1) {
        sliceAt(s, SINCE, variant, Infinity);
        const first = performanceAt(s, SINCE, k, names);
        expect(first.name.startsWith("donnie.action.ask-for-cards.")).toBe(true);
        asks.add(first.name);
        const restAt = SINCE + seated.steps[first.name]! * k;
        // The ask to its last tick, the swap whole on the first and the last tick of each drawn step, then his rest.
        sliceAt(s, restAt - 1, variant, restAt);
        expect(performanceAt(s, restAt - 1, k, names).name).toBe(first.name);
        for (let d = 0; d < DRAWN_STEPS + 6; d += 1) {
          for (const tick of [restAt + d * k, restAt + d * k + k - 1]) {
            sliceAt(s, tick, variant, restAt);
            const now = performanceAt(s, tick, k, names) as Drawn;
            if (d >= DRAWN_STEPS) { expect(now.as, `drawn step ${d}`).toBe("HOLD"); continue; }
            const want = fileStepOf(d);
            expect({ name: now.name, step: now.step, as: now.as }, `drawn step ${d}`).toEqual({ name: SWAP, step: want.step, as: "PLAYS" });
            if (want.half) {
              expect({ name: now.from?.name, step: now.from?.step, mix: now.mix }, `drawn step ${d}, the half`).toEqual({ name: SWAP, step: want.step - 1, mix: 0.5 });
            } else if (d >= 8) expect(now.from, `drawn step ${d}: whole`).toBeUndefined();
          }
        }
        // His rest begun before the ask's clock ended (a cut): no swap on any tick after.
        const early = restAt - 5 * k;
        for (let d = 0; d < DRAWN_STEPS + 12; d += 1) {
          sliceAt(s, early + d * k, variant, early);
          expect(performanceAt(s, early + d * k, k, names).name).not.toBe(SWAP);
        }
        // Another start of his on the end of the ask's clock (no rest between): no swap.
        for (let d = 0; d < DRAWN_STEPS + 12; d += 1) {
          const tick = restAt + d * k;
          const o = s as unknown as Record<string, unknown>;
          Object.assign(o, { action: "lean back", variant: 0, actionSince: restAt, actionUntil: restAt + 4000, cut: false, cutOf: null, before: ask(variant), befores: [ask(variant), longIdle], homing: null });
          expect(performanceAt(s, tick, k, names).name).not.toBe(SWAP);
        }
      }
      expect(asks.size).toBe(3);
      console.log(`MEASURED: the swap ${SWAP}, ${FILE_STEPS} steps of the file drawn on ${DRAWN_STEPS} drawn steps, after ${[...asks].join(", ")}; ${k} ticks a step.`);
    } finally {
      seated.leave();
    }
  });

  it("the table's port of his fan reads the swap as his body does: each whole step the file's own row of his left hold, each half step the middle of the two rows, no step longer than the file's longest, and no step says the row is his hand's", () => {
    const world = freshWorld(1987);
    const s = world.men.Donnie;
    const rows = (donnieHolds as unknown as { clips: Record<string, number[][]> }).clips[SWAP]!;
    expect(rows.length).toBe(FILE_STEPS);
    sliceAt(s, SINCE, 0, Infinity);
    const restAt = SINCE + (donnieHolds as unknown as { clips: Record<string, number[][]> }).clips[ownDrawnAt(s, SINCE, k).name]!.length * k;
    let off = 0, longest = 0, longestAt = -1, fileLongest = 0;
    for (let i = 1; i < FILE_STEPS; i += 1) fileLongest = Math.max(fileLongest, Math.hypot(rows[i]![0]! - rows[i - 1]![0]!, rows[i]![1]! - rows[i - 1]![1]!, rows[i]![2]! - rows[i - 1]![2]!));
    let was: number[] | null = null;
    // (the first four drawn steps still carry what is left of the gap from the ask's last pose: read from the fifth)
    for (let d = 4; d < DRAWN_STEPS; d += 1) {
      for (const tick of [restAt + d * k, restAt + d * k + k - 1]) {
        sliceAt(s, tick, 0, restAt);
        const hold = holdLAt(donnieHolds as never, ownDrawnAt(s, tick, k));
        const want = fileStepOf(d);
        const row = rows[want.step]!, under = rows[want.step - 1]!;
        const place = want.half ? [0, 1, 2].map((c) => (row[c]! + under[c]!) / 2) : row;
        off = Math.max(off, Math.hypot(hold.p[0] * 1000 - place[0]!, hold.p[1] * 1000 - place[1]!, hold.p[2] * 1000 - place[2]!));
        if (was && tick === restAt + d * k) {
          const mm = Math.hypot(hold.p[0] - was[0]!, hold.p[1] - was[1]!, hold.p[2] - was[2]!) * 1000;
          if (mm > longest) { longest = mm; longestAt = d; }
        }
        if (tick === restAt + d * k) was = [...hold.p];
      }
    }
    console.log(`MEASURED: the port's left hold on the drawn steps 4 to ${DRAWN_STEPS - 1} of the swap, first and last tick of each: ${off.toFixed(4)} mm at the most from the file's row (a half step: the middle of two rows); its longest drawn step ${longest.toFixed(1)} mm (to drawn step ${longestAt}); the file's longest step ${fileLongest.toFixed(1)} mm.`);
    expect(off).toBeLessThanOrEqual(0.01);
    expect(longest).toBeLessThanOrEqual(fileLongest + 0.01);
    // The table's own taking up of his row stands (src/scenes/men/holds.ts, FAN_UP_STEP.Donnie: none).
    for (let step = 0; step < FILE_STEPS; step += 1) expect(fanUpAt("Donnie", { name: SWAP, step, as: "PLAYS" })).toBe(false);
  });

  // B8963: tests/men.donnie-swap-sip.test.ts holds seed 2 ticks 12352–12368 on both bodies,
  // plus all three sips from swap steps 12–16, their grab and lift, and cuts before the grab.
  // A hand-made slice misses the turn of his shoulders. Keep the actual ask, look and Sal's line.
  //
  // THE CASE IS FOUND IN THE NIGHT, NOT WRITTEN DOWN (the lead's B12112, Dec 18, 2026: "event-driven tests ... on
  // actual nights. No fixed pins, weaker assertions, reduced coverage"). The row read ticks 94348 to 94428 of the
  // night of seed 3: a lean back since 94376 over the swap's drawn step 6, in Sal's A5.05 (94363 to 94452). The
  // night's ticks have moved since and tick 94375 is his rest (MEASURED on a97f8507e, the list read: drawn idle,
  // step 0). `cutOf` plays a night with the engine alone to its first start of the named action that comes while
  // his swap is drawn (this file's own reading of it, `performanceAt`, on the tick before), and keeps the 28 ticks
  // before the start and the 52 after it, as the row had them (94348 to 94428 about 94376).
  // What is asked of a case is what was asked: the swap drawn on the tick before, his action and its tick from
  // the start on, Sal's line with its ticks and uncut while it lasts, the action's clip step by step, the same
  // poses read twice, both wrists inside 60 mm on both bodies. Which nights: CASES, a survey's answer, not a pin:
  // each row finds its ticks itself and fails where its night has no such start.
  const BEFORE = 28;
  const AFTER = 52;
  /** The longest a night is played for its cases, ticks. */
  const NIGHT_TICKS = 100_000;
  interface Cut { seed: number; tick: number; action: string; clip: string; restAt: number; line: { lineId: string; startTick: number; endTick: number } | null; frames: World[] }
  /** The night's first start of `action` that cuts his swap (`said`: with a line of Sal's being said on it), or null. */
  const cutOf = (seed: number, names: ReadonlySet<string>, action: string, said: boolean): Cut | null => {
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const w = night.engine.world as World;
    let kept: World[] = [];
    let open: Cut | null = null;
    while (w.tick < NIGHT_TICKS && !w.game.over) {
      night.engine.step(1);
      const d = w.men.Donnie;
      if (open) {
        open.frames.push(structuredClone(w));
        if (w.tick === open.tick + AFTER) return open;
        continue;
      }
      // His ask, and his rest after it for as long as the swap can be drawn: the ticks a case's lead-in is of.
      if (d.action === "ask for cards" || (d.action === "idle" && d.before?.action === "ask for cards" && w.tick - d.actionSince <= DRAWN_STEPS * k)) {
        kept.push(structuredClone(w));
        if (kept.length > BEFORE) kept.shift();
        continue;
      }
      const last = kept.at(-1);
      const rest = d.before;
      if (d.actionSince === w.tick && d.action === action && rest?.action === "idle" && last && last.tick === w.tick - 1 && kept.length === BEFORE) {
        const was = performanceAt(last.men.Donnie, last.tick, k, names);
        const line = w.talk.speaking.find((l) => l.speaker === "Sal" && l.what === "line" && l.startTick <= w.tick && w.tick < l.endTick && l.cutTick === null) ?? null;
        if (was.name === SWAP && was.as === "PLAYS" && (line || !said)) {
          open = { seed, tick: w.tick, action: d.action, clip: performanceAt(d, w.tick, k, names).name, restAt: rest.since, line: line && { lineId: line.lineId, startTick: line.startTick, endTick: line.endTick }, frames: [...kept, structuredClone(w)] };
          continue;
        }
      }
      kept = [];
    }
    return null;
  };
  /**
   * The cases (the lead, Dec 18, 2026, 19:26: "use 38 for the missing original lean-back event"; "keep the seed 3
   * rail interruption as a separate real case"). MEASURED by a survey, the engine alone, the list read, a97f8507e:
   * seed 38, a lean back at tick 6756 over the swap's drawn step 25 in Sal's E2.04; seed 7, a lean back at tick
   * 24028 over drawn step 5 in Sal's A5.05 (the nearest to the old case: drawn step 6, A5.05); seed 3, "drum the
   * rail" at tick 31120 over the swap's last drawn step, 27 (and at 61352 over drawn step 26), no line of Sal's.
   * The ticks are not read from here: `cutOf` finds them.
   */
  const CASES = [
    { seed: 38, action: "lean back", clips: "donnie.action.lean-back.", said: true },
    { seed: 7, action: "lean back", clips: "donnie.action.lean-back.", said: true },
    // (his business at the table: what is drawn of it is this file's reading of it on each tick, `performanceAt`;
    // MEASURED: on its first tick donnie.action.idle-at-the-table.1)
    { seed: 3, action: "drum the rail", clips: "donnie.action.idle-at-the-table.", said: false },
  ] as const;
  for (const CASE of CASES) {
    it(`seed ${CASE.seed}: a ${CASE.action === "lean back" ? "lean back" : `start of "${CASE.action}"`} that cuts the swap keeps both wrists inside 60 mm${CASE.said ? " during Sal's line" : ""}`, async () => {
      await readTheList();
      let cut: Cut | null = null;
      const peaks: number[] = [];
      for (const tier of ["rough", "film"] as const) {
        const seated = await seatThree(tier, true);
        try {
          const names = new Set(Object.keys(seated.steps));
          if (!cut) {
            cut = cutOf(CASE.seed, names, CASE.action, CASE.said);
            expect(cut, `seed ${CASE.seed}: a start of "${CASE.action}" that cuts his swap${CASE.said ? " in a line of Sal's" : ""}, in the night as played`).not.toBeNull();
            if (!cut) return;
            expect([cut.frames[0]?.tick, cut.frames.at(-1)?.tick, cut.frames.length], `seed ${CASE.seed}: the ticks kept about tick ${cut.tick}`).toEqual([cut.tick - BEFORE, cut.tick + AFTER, BEFORE + AFTER + 1]);
            expect(cut.clip.startsWith(CASE.clips), `seed ${CASE.seed}: the clip of his start, ${cut.clip}`).toBe(true);
            if (CASE.said) expect(cut.line, `seed ${CASE.seed}: the line of Sal's being said on tick ${cut.tick}`).not.toBeNull();
          }
          const the: Cut = cut;
          const frames = the.frames;
          const man = seated.men.Donnie as BuiltDonnie;
          const read = (w: World) => {
            const { drawn } = man.drawAt(w, w.tick);
            man.root.updateMatrixWorld(true);
            if (w.tick === the.tick - 1) expect(drawn).toMatchObject({ name: SWAP, step: fileStepOf(Math.floor((w.tick - the.restAt) / k)).step });
            if (w.tick >= the.tick) {
              expect(w.men.Donnie).toMatchObject({ action: CASE.action, actionSince: the.tick });
              if (the.line && w.tick < the.line.endTick) {
                expect(w.talk.speaking).toContainEqual(expect.objectContaining({
                  speaker: "Sal", lineId: the.line.lineId, startTick: the.line.startTick, endTick: the.line.endTick, cutTick: null,
                }));
              }
              if (CASE.action === "lean back") expect(drawn).toMatchObject({ name: the.clip, step: Math.floor((w.tick - the.tick) / k) });
              else {
                const said = performanceAt(w.men.Donnie, w.tick, k, names);
                expect(drawn).toMatchObject({ name: said.name, step: said.step });
              }
            }
            return (["L", "R"] as const).map(side => seated.bones.Donnie[side].getWorldPosition(new THREE.Vector3()));
          };
          const positions = frames.map(read);
          let peak = 0, where = "";
          for (let i = frames.length - 1; i > 0; i--) {
            expect(read(frames[i]!)).toEqual(positions[i]);
            positions[i]!.forEach((p, j) => {
              const mm = p.distanceTo(positions[i - 1]![j]!) * 1000;
              if (mm > peak) { peak = mm; where = frames[i]!.tick + (j ? " R" : " L"); }
            });
          }
          console.log(`MEASURED ${tier} seed ${the.seed} swap (drawn step ${Math.floor((the.tick - 1 - the.restAt) / k)}) into "${the.action}" (${the.clip}) at tick ${the.tick}, ${the.line ? `Sal's ${the.line.lineId} ${the.line.startTick} to ${the.line.endTick}` : "no line of Sal's"}: ${peak} mm at ${where}`);
          peaks.push(peak);
        } finally {
          seated.leave();
        }
      }
      expect(Math.max(...peaks)).toBeLessThanOrEqual(BAR_MM);
    });
  }

  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: both wrists inside 60 mm a step through the ask, the swap and his rest, and where a start cuts in on any drawn step of the swap; the same poses when a tick is entered alone`, async () => {
      const seated = await seatThree(tier, true);
      try {
        const names = new Set(Object.keys(seated.steps));
        const world = freshWorld(1987);
        const s = world.men.Donnie;
        const at = { L: new THREE.Vector3(), R: new THREE.Vector3() }, was = { L: new THREE.Vector3(), R: new THREE.Vector3() };
        let most = 0, mostAt = "", read = 0;
        const halfMm: string[] = [];
        const drawTo = (tick: number, variant: number, restAt: number, nextAt: number): void => {
          world.tick = tick;
          sliceAt(s, tick, variant, restAt, nextAt);
          seated.men.Donnie.drawAt(world, tick);
          seated.men.Donnie.root.updateMatrixWorld(true);
          for (const side of ["L", "R"] as const) seated.bones.Donnie[side].getWorldPosition(at[side]);
        };
        const walk = (variant: number, restAt: number, nextAt: number, from: number, to: number, what: string, list: boolean): void => {
          let has = false;
          for (let tick = from; tick <= to; tick += k) {
            drawTo(tick, variant, restAt, nextAt);
            for (const side of ["L", "R"] as const) {
              if (has) {
                const mm = at[side].distanceTo(was[side]) * 1000;
                read += 1;
                const d = (tick - restAt) / k;
                if (list && side === "L" && d >= 8 && d <= 14) halfMm.push(`${d}: ${mm.toFixed(1)}`);
                if (mm > most) { most = mm; mostAt = `${what}, hand ${side}, ${d} steps after the ask's end`; }
              }
              was[side].copy(at[side]);
            }
            has = true;
          }
        };
        for (let variant = 0; variant < 3; variant += 1) {
          sliceAt(s, SINCE, variant, Infinity);
          const restAt = SINCE + seated.steps[performanceAt(s, SINCE, k, names).name]! * k;
          walk(variant, restAt, Infinity, SINCE - 2 * k, restAt + (DRAWN_STEPS + 14) * k, `variant ${variant}, no cut`, variant === 0);
          for (let cut = 1; cut <= DRAWN_STEPS; cut += 1) walk(variant, restAt, restAt + cut * k, restAt - 2 * k, restAt + (cut + 14) * k, `variant ${variant}, a start ${cut} drawn steps into the swap`, false);
        }
        console.log(`MEASURED ${tier}: ${read} wrist steps read; the longest ${most.toFixed(1)} mm (${mostAt}); the bar ${BAR_MM} mm. His left wrist on the drawn steps 8 to 14 of the swap, mm: ${halfMm.join(", ")} (the file's steps 8 to 11: 54, 89, 89, 56).`);
        expect(most).toBeLessThanOrEqual(BAR_MM);

        // A TICK ENTERED ALONE (fast-forward, any entry): each drawn step of the swap drawn after an unlike tick
        // (his rest long after, and the ask's first step) stands where it stood when the ticks came in order.
        sliceAt(s, SINCE, 1, Infinity);
        const restAt = SINCE + seated.steps[performanceAt(s, SINCE, k, names).name]! * k;
        const inOrder: number[][] = [];
        for (let d = 0; d < DRAWN_STEPS + 2; d += 1) {
          drawTo(restAt + d * k, 1, restAt, Infinity);
          inOrder.push([...at.L.toArray(), ...at.R.toArray()]);
        }
        let apart = 0;
        for (let d = DRAWN_STEPS + 1; d >= 0; d -= 1) {
          drawTo(d % 2 === 0 ? restAt + 4000 : SINCE, 1, restAt, Infinity);
          drawTo(restAt + d * k, 1, restAt, Infinity);
          const now = [...at.L.toArray(), ...at.R.toArray()];
          for (let i = 0; i < 6; i += 1) apart = Math.max(apart, Math.abs(now[i]! - inOrder[d]![i]!));
        }
        console.log(`MEASURED ${tier}: ${DRAWN_STEPS + 2} drawn steps entered alone, last to first, each after an unlike tick: both wrists ${(apart * 1000).toFixed(4)} mm at the most from where they stood in order.`);
        expect(apart).toBeLessThanOrEqual(1e-9);
      } finally {
        seated.leave();
      }
    });

    for (const [seed, TICKS, asksLeast, wholeLeast] of [[1987, 30_000, 3, 1], [3, 16_000, 2, 0]] as const)
    it(`${tier}: in a night as played (night.first, seed ${seed}) every ask of his whose rest follows it is followed by the swap, his slice at rest on each of its ticks, both wrists inside 60 mm, and the night is the same night with the swap taken off`, async () => {
      const seated = await seatThree(tier, true);
      const thenOf = BOOK.thenOf;
      try {
        const names = new Set(Object.keys(seated.steps));
        await readTheList();
        const key = (w: World): string => `${(["Sal", "Vince", "Donnie"] as const).map((m) => `${w.men[m].action}@${w.men[m].actionSince}`).join("|")}|${w.game.happenings.length}`;
        // The night with the swap taken off the book: what the world says on every tick.
        (BOOK as { thenOf?: unknown }).thenOf = undefined;
        const control = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
        const keys: string[] = [];
        for (let n = 0; n < TICKS; n += 1) { control.engine.step(1); keys.push(key(control.engine.world as World)); }
        (BOOK as { thenOf?: unknown }).thenOf = thenOf;
        const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
        const at = { L: new THREE.Vector3(), R: new THREE.Vector3() }, was = { L: new THREE.Vector3(), R: new THREE.Vector3() };
        let unlike = 0, asksSeen = 0, whole = 0, cut = 0, noRest = 0, busy = 0, most = 0, mostAt = "", has = false, swapTicks = 0;
        let askSince = -1, near = -1, lastStep = -1, order = 0, fanMost = 0, fanAt = "", fanRead = 0;
        const cuts: string[] = [], after: string[] = [];
        let wasAsk = false;
        const hold = seated.men.Donnie.root.getObjectByName("donnie_hold_L")!;
        expect(hold, "his left hold").toBeTruthy();
        const hp = new THREE.Vector3(), hq = new THREE.Quaternion();
        for (let n = 0; n < TICKS; n += 1) {
          night.engine.step(1);
          const w = night.engine.world as World;
          if (key(w) !== keys[n]) unlike += 1;
          const s = w.men.Donnie;
          if (s.action === "ask for cards" && s.actionSince !== askSince) { askSince = s.actionSince; asksSeen += 1; near = w.tick + 60 * k; lastStep = -1; }
          if (s.action === "ask for cards") near = w.tick + 60 * k;
          else if (wasAsk && s.action !== "idle") after.push(`tick ${w.tick} "${s.action}"`);
          wasAsk = s.action === "ask for cards";
          if (w.tick > near) { has = false; continue; }
          const now = performanceAt(s, w.tick, k, names) as Drawn;
          if (now.name === SWAP && now.as === "PLAYS") {
            swapTicks += 1;
            if (s.action !== "idle") busy += 1;
            const d = drawnStepOfPose(now);
            if (d < lastStep) order += 1;
            if (d === DRAWN_STEPS - 1 && lastStep !== d) whole += 1;
            lastStep = d;
          } else if (lastStep >= 0 && lastStep < DRAWN_STEPS - 1) {
            cut += 1;
            cuts.push(`tick ${w.tick} by "${s.action}" after drawn step ${lastStep}`);
            lastStep = -1;
          } else if (lastStep === DRAWN_STEPS - 1) lastStep = -1;
          seated.men.Donnie.drawAt(w, w.tick);
          seated.men.Donnie.root.updateMatrixWorld(true);
          if (now.name === SWAP && now.as === "PLAYS") {
            // The fan: the frame the table has for his cards on this tick against the frame on his drawn left hold.
            hold.getWorldPosition(hp);
            hold.getWorldQuaternion(hq);
            const body = fanHoldOf("Donnie", { p: [hp.x, hp.y, hp.z], q: [hq.x, hq.y, hq.z, hq.w] });
            const table = manFanHold("Donnie", s, w.tick, k);
            expect(table, `tick ${w.tick}: the table's frame for his fan`).not.toBeNull();
            const mm = Math.hypot(table!.p[0] - body.p[0], table!.p[1] - body.p[1], table!.p[2] - body.p[2]) * 1000;
            fanRead += 1;
            if (mm > fanMost) { fanMost = mm; fanAt = `tick ${w.tick}, step ${now.step}${now.from ? " (a half or a mix)" : ""}`; }
          }
          for (const side of ["L", "R"] as const) {
            seated.bones.Donnie[side].getWorldPosition(at[side]);
            if (has) {
              const mm = at[side].distanceTo(was[side]) * 1000;
              if (mm > most) { most = mm; mostAt = `tick ${w.tick}, hand ${side}, ${now.name} step ${now.step}`; }
            }
            was[side].copy(at[side]);
          }
          has = true;
        }
        noRest = asksSeen - whole - cut;
        console.log(`MEASURED ${tier}, night.first seed ${seed}, ${TICKS} ticks: his asks ${asksSeen}; swaps drawn to their last step ${whole}, cut by a start of his ${cut}${cuts.length ? ` (${cuts.slice(0, 4).join("; ")})` : ""}, asks with no rest on their clock's end ${noRest}${after.length ? ` (a start of his came on it: ${after.join("; ")})` : ""}; ticks the swap was drawn on ${swapTicks}, of them his slice not at rest ${busy}; steps out of order ${order}; ticks the world differs from the night with the swap taken off ${unlike}; both wrists' longest tick over the asks and 60 steps after ${most.toFixed(1)} mm (${mostAt}); the table's frame for his fan from the frame on his drawn left hold, ${fanRead} swap ticks: ${fanMost.toFixed(1)} mm at the most (${fanAt}), the hand's grab radius ${HAND.grabRadiusM * 1000} mm.`);
        expect(asksSeen).toBeGreaterThanOrEqual(asksLeast);
        expect(whole).toBeGreaterThanOrEqual(wholeLeast);
        expect(whole + cut).toBeGreaterThanOrEqual(1);
        expect(busy).toBe(0);
        expect(order).toBe(0);
        expect(unlike).toBe(0);
        expect(most).toBeLessThanOrEqual(BAR_MM);
        // NOT A BAR HERE: the frame the table's port has for his fan against the one on this body's left hold is
        // printed, not held (the port leaves out his look's turn and a reach laid on after the clip; MEASURED the
        // same night, the bare holds: his show of cards 75 mm, pulling in the pot 64, his ask 55, the swap 81).
        // The bar for the cards as the picture draws them is the table's (tests/table.fanaim.test.ts).
        expect(fanRead).toBe(swapTicks);
      } finally {
        (BOOK as { thenOf?: unknown }).thenOf = thenOf;
        seated.leave();
      }
    });
  }
});

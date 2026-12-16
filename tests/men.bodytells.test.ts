// VINCE'S AND DONNIE'S TELLS ARE DRAWN IN THEIR BODIES, INSIDE THEIR REST (the register's rows vince.action.his-tell
// and donnie.action.his-tell; the lead's B8028, Dec 15, 2026: "the next unbuilt thing by npm run parts").
//
// What was so: the game puts the word on his slice while his tell shows (vince_toothpick_stops, donnie_grins) and
// the puppet has no action for it; the file's one performance of it for each body was started by no code and drawn
// on no tick of four whole nights. Now (src/scenes/men/drawn.ts, `Book.tell`; their built/played.ts): once a
// showing it is drawn as a start of its own inside his rest: in the rest the word came on in, or in the rest that
// began TELL_WITHIN_STEPS steps after it at the most; from the rest's step TELL_SETTLE_STEPS at the earliest, and
// only where the word still shows on that tick. His rest goes on from its last step. No tick of the night moves.
//
// The rows read ticks and steps only. The bar of a wrist's step is the men's 60 mm (tests/men.wriststeps.test.ts).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { Before, ManState } from "../src/core/world";
import { HELD_MOST_STEPS, TELL_SETTLE_STEPS, TELL_WITHIN_STEPS } from "../src/scenes/men/drawn";
import { freshWorld, seatThree } from "../src/scenes/men/nightwrists.tool";
import { TELL as DONNIE_TELL, TELL_WORD as DONNIE_WORD, performanceAt as donnieAt } from "../src/scenes/donnie/built/played";
import { SWAP, TELL as VINCE_TELL, TELL_WORD as VINCE_WORD, performanceAt as vinceAt } from "../src/scenes/vince/built/played";

const BAR_MM = 60;
const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const SINCE = 2000;
const MEN = [
  { man: "Vince", tell: VINCE_TELL, word: VINCE_WORD, at: vinceAt, steps: 21 },
  { man: "Donnie", tell: DONNIE_TELL, word: DONNIE_WORD, at: donnieAt, steps: 23 },
] as const;
const longIdle: Before = { action: "idle", variant: 0, since: SINCE - 4000, line: null, lineSince: -1 };

interface Night {
  /** The action before his rest, from SINCE, and the tick his rest begins. */
  first: string; restAt: number;
  /** The tick the word is put on, and (where it is taken off) the tick that is. */
  on?: number; off?: number;
  /** The tick the action `next` begins. */
  nextAt?: number; next?: string;
}
/** His slice on a tick: `first` from SINCE, then his rest, then `next`; the word as the puppet writes it (CONTRACT.md, section M). */
const sliceAt = (s: ManState, tick: number, word: string, n: Night): void => {
  const first: Before = { action: n.first, variant: 0, since: SINCE, line: null, lineSince: -1 };
  const rest: Before = { action: "idle", variant: 0, since: n.restAt, line: null, lineSince: -1 };
  const nextAt = n.nextAt ?? Infinity;
  const o = s as unknown as Record<string, unknown>;
  if (tick < SINCE) Object.assign(o, { action: "idle", variant: 0, actionSince: SINCE - 4000, actionUntil: SINCE, cut: false, cutOf: null, before: null, befores: [], homing: null });
  else if (tick < n.restAt) Object.assign(o, { action: n.first, variant: 0, actionSince: SINCE, actionUntil: n.restAt, cut: false, cutOf: null, before: longIdle, befores: [longIdle], homing: null });
  else if (tick < nextAt) Object.assign(o, { action: "idle", variant: 0, actionSince: n.restAt, actionUntil: n.restAt + 4000, cut: false, cutOf: null, before: first, befores: [first, longIdle], homing: null });
  else Object.assign(o, { action: n.next ?? "lean back", variant: 0, actionSince: nextAt, actionUntil: nextAt + 4000, cut: false, cutOf: null, before: rest, befores: [rest, first, longIdle], homing: null });
  const shows = n.on !== undefined && tick >= n.on && (n.off === undefined || tick < n.off);
  const shown = n.on !== undefined && n.off !== undefined && tick >= n.off;
  Object.assign(o, { tells: shows ? [word] : [], tellSince: shows ? { [word]: n.on } : {}, tellUntil: shown ? { [word]: { since: n.on, until: n.off } } : {}, beforesLong: undefined });
};

describe("Vince's and Donnie's tells in their bodies", () => {
  it("are drawn step by step inside the rest that follows the word, from its eighth step, once, and his rest goes on after", async () => {
    const seated = await seatThree("rough", true);
    try {
      const names = new Set(Object.keys(seated.steps));
      const world = freshWorld(1987);
      for (const m of MEN) {
        const s = world.men[m.man];
        const steps = seated.steps[m.tell]!;
        expect(steps).toBe(m.steps);
        sliceAt(s, SINCE, m.word, { first: "look at his cards", restAt: Infinity });
        const look = m.at(s, SINCE, k, names);
        expect(look.name.startsWith(`${m.man.toLowerCase()}.action.look-at-his-cards.`)).toBe(true);
        const restAt = SINCE + seated.steps[look.name]! * k;
        const drawnOn = (n: Night, to = restAt + (TELL_SETTLE_STEPS + steps + 40) * k): number[] => {
          const ticks: number[] = [];
          let last = 0;
          for (let tick = SINCE; tick < to; tick += 1) {
            sliceAt(s, tick, m.word, n);
            const now = m.at(s, tick, k, names);
            if (now.name !== m.tell) continue;
            // (its own step, or as many behind as a going-over holds a clip: HELD_MOST_STEPS)
            const own = ticks.length ? Math.floor((tick - ticks[0]!) / k) : 0;
            expect(now.as).toBe("PLAYS");
            expect(now.step).toBeLessThanOrEqual(own);
            expect(now.step).toBeGreaterThanOrEqual(own - HELD_MOST_STEPS);
            expect(now.step).toBeGreaterThanOrEqual(last);
            last = now.step;
            ticks.push(tick);
          }
          if (ticks.length === steps * k) expect(last).toBe(steps - 1);
          return ticks;
        };
        const whole = (from: number): number[] => Array.from({ length: steps * k }, (_, i) => from + i);
        const told = restAt + TELL_SETTLE_STEPS * k;
        // The word came on in the look, 10 steps before his rest.
        expect(drawnOn({ first: "look at his cards", restAt, on: restAt - 10 * k })).toEqual(whole(told));
        // After its last step he is at rest: his home pose, held.
        sliceAt(s, told + steps * k, m.word, { first: "look at his cards", restAt, on: restAt - 10 * k });
        expect(m.at(s, told + steps * k, k, names).as).toBe("HOLD");
        // No word: none. A rest begun more steps after the word than TELL_WITHIN_STEPS: none; on that step: drawn.
        expect(drawnOn({ first: "look at his cards", restAt })).toEqual([]);
        expect(drawnOn({ first: "look at his cards", restAt, on: restAt - (TELL_WITHIN_STEPS + 1) * k })).toEqual([]);
        expect(drawnOn({ first: "look at his cards", restAt, on: restAt - TELL_WITHIN_STEPS * k })).toEqual(whole(told));
        // The word came on inside his rest: from that tick where he is settled, else from the rest's eighth step.
        expect(drawnOn({ first: "look at his cards", restAt, on: restAt + 20 * k })).toEqual(whole(restAt + 20 * k));
        expect(drawnOn({ first: "look at his cards", restAt, on: restAt + 3 * k })).toEqual(whole(told));
        // Taken off before he came to it: none. Taken off after it began: it goes to its last step.
        expect(drawnOn({ first: "look at his cards", restAt, on: restAt - 10 * k, off: told - k })).toEqual([]);
        expect(drawnOn({ first: "look at his cards", restAt, on: restAt - 10 * k, off: told })).toEqual([]);
        expect(drawnOn({ first: "look at his cards", restAt, on: restAt - 10 * k, off: told + 3 * k })).toEqual(whole(told));
        // A start that comes meanwhile takes him from it on its own tick.
        const cutAt = told + 7 * k;
        expect(drawnOn({ first: "look at his cards", restAt, on: restAt - 10 * k, nextAt: cutAt })).toEqual(whole(told).filter((t) => t < cutAt));
        console.log(`MEASURED: ${m.man}, ${m.tell}, ${steps} steps, drawn from step ${TELL_SETTLE_STEPS} of the rest after ${look.name}; ${k} ticks a step.`);
      }
    } finally {
      seated.leave();
    }
  });

  it("Vince's begins after his swap where his rest follows his ask for cards", async () => {
    const seated = await seatThree("rough", true);
    try {
      const names = new Set(Object.keys(seated.steps));
      const world = freshWorld(1987);
      const s = world.men.Vince;
      const swapSteps = seated.steps[SWAP]!, steps = seated.steps[VINCE_TELL]!;
      sliceAt(s, SINCE, VINCE_WORD, { first: "ask for cards", restAt: Infinity });
      const restAt = SINCE + seated.steps[vinceAt(s, SINCE, k, names).name]! * k;
      const n: Night = { first: "ask for cards", restAt, on: restAt - 10 * k };
      const told = restAt + (swapSteps + TELL_SETTLE_STEPS) * k;
      for (let tick = restAt; tick < told + (steps + 10) * k; tick += 1) {
        sliceAt(s, tick, VINCE_WORD, n);
        const now = vinceAt(s, tick, k, names);
        if (tick < restAt + swapSteps * k) expect({ name: now.name, step: now.step }).toEqual({ name: SWAP, step: Math.floor((tick - restAt) / k) });
        else if (tick < told || tick >= told + steps * k) expect(now.as).toBe("HOLD");
        else {
          const own = Math.floor((tick - told) / k);
          expect({ tick, name: now.name, as: now.as }).toEqual({ tick, name: VINCE_TELL, as: "PLAYS" });
          expect(now.step).toBeLessThanOrEqual(own);
          expect(now.step).toBeGreaterThanOrEqual(own - HELD_MOST_STEPS);
          if (own === steps - 1) expect(now.step).toBe(own);
        }
      }
      console.log(`MEASURED: Vince's ask, his swap (${swapSteps} steps), ${TELL_SETTLE_STEPS} steps of rest, his tell (${steps} steps), his rest.`);
    } finally {
      seated.leave();
    }
  });

  it("keep both wrists inside 60 mm a step into the tell, through it and out of it, and where a start cuts in on any step of it", async () => {
    const seated = await seatThree("rough", true);
    try {
      const names = new Set(Object.keys(seated.steps));
      const world = freshWorld(1987);
      for (const m of MEN) {
        const s = world.men[m.man];
        const steps = seated.steps[m.tell]!;
        const at = { L: new THREE.Vector3(), R: new THREE.Vector3() }, was = { L: new THREE.Vector3(), R: new THREE.Vector3() };
        let most = 0, mostAt = "", read = 0, drawn = 0;
        const walk = (n: Night, from: number, to: number, what: string): void => {
          let has = false;
          for (let tick = from; tick <= to; tick += k) {
            world.tick = tick;
            sliceAt(s, tick, m.word, n);
            const shown = seated.men[m.man].drawAt(world, tick);
            if (shown.now?.name === m.tell) drawn += 1;
            seated.men[m.man].root.updateMatrixWorld(true);
            for (const side of ["L", "R"] as const) {
              seated.bones[m.man][side].getWorldPosition(at[side]);
              if (has) {
                const mm = at[side].distanceTo(was[side]) * 1000;
                read += 1;
                if (mm > most) { most = mm; mostAt = `${what}, hand ${side}, ${(tick - n.restAt) / k} steps into his rest`; }
              }
              was[side].copy(at[side]);
            }
            has = true;
          }
        };
        for (const first of ["look at his cards", "ask for cards", "lean back"]) {
          sliceAt(s, SINCE, m.word, { first, restAt: Infinity });
          const restAt = SINCE + seated.steps[m.at(s, SINCE, k, names).name]! * k;
          const lead = (m.man === "Vince" && first === "ask for cards" ? seated.steps[SWAP]! : 0) + TELL_SETTLE_STEPS;
          const n: Night = { first, restAt, on: restAt - 10 * k };
          walk(n, SINCE - 2 * k, restAt + (lead + steps + 14) * k, `after ${first}, no cut`);
          for (const next of ["lean back", "look at his cards"]) {
            for (let cut = 1; cut <= steps; cut += 1) walk({ ...n, nextAt: restAt + (lead + cut) * k, next }, restAt + (lead - 2) * k, restAt + (lead + cut + 14) * k, `after ${first}, ${next} ${cut} steps into the tell`);
          }
          // the word taken off part way: he goes on to its last step
          walk({ ...n, off: restAt + (lead + 5) * k }, restAt, restAt + (lead + steps + 14) * k, `after ${first}, the word off 5 steps in`);
        }
        console.log(`MEASURED: ${m.man}, ${read} wrist steps read, the tell drawn on ${drawn} of them; the longest ${most.toFixed(1)} mm (${mostAt}); the bar ${BAR_MM} mm.`);
        expect(drawn).toBeGreaterThan(steps * 3);
        expect(most).toBeLessThanOrEqual(BAR_MM);
      }
    } finally {
      seated.leave();
    }
  });
});

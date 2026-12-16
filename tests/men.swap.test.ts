// VINCE'S SWAP OF CARDS IS DRAWN AFTER HIS ASK FOR THEM (the register's row vince.action.swap-cards; the lead's
// B8028, Dec 15, 2026: "the next unbuilt thing by npm run parts").
//
// What was so: the puppet has one action for the ask and the swap ("ask for cards"), as long as the ask's clip;
// the file's one clip of the swap (vince.action.swap-cards.1, 25 steps) was started by no code and drawn on no
// tick of four whole nights. Now (src/scenes/men/drawn.ts, `Book.thenOf`; src/scenes/vince/built/played.ts):
// where his rest begins on the end of the ask's clock, the swap is drawn first, as a start of its own, and his
// rest begins on its last step. No tick of the night moves; a start that comes meanwhile goes over from where he
// is. Any other start on the end of the ask's clock is drawn as before: no swap.
//
// The rows read ticks and steps only. The bar of a wrist's step is the men's 60 mm (tests/men.wriststeps.test.ts).
// Donnie's swap is drawn too since the lead's B8356 (tests/men.donnieswap.test.ts: the file's two steps of 89.2 mm
// each in two halves); the table's own taking up of his row stays (no step of his says the row is his hand's).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { Before, ManState } from "../src/core/world";
import { FAN_UP_STEP, fanUpAt } from "../src/scenes/men/holds";
import { freshWorld, seatThree } from "../src/scenes/men/nightwrists.tool";
import { performanceAt as donnieAt } from "../src/scenes/donnie/built/played";
import { SWAP, performanceAt } from "../src/scenes/vince/built/played";

const BAR_MM = 60;
const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const SINCE = 2000;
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

describe("Vince's swap of cards after his ask for them", () => {
  it("is drawn step by step where his rest begins on the end of the ask's clock, and not where another start or a cut comes there", async () => {
    const seated = await seatThree("rough", true);
    try {
      const names = new Set(Object.keys(seated.steps));
      const swapSteps = seated.steps[SWAP]!;
      expect(swapSteps).toBe(25);
      const world = freshWorld(1987);
      const s = world.men.Vince;
      const asks = new Set<string>();
      for (let variant = 0; variant < 3; variant += 1) {
        sliceAt(s, SINCE, variant, Infinity);
        const first = performanceAt(s, SINCE, k, names);
        expect(first.name.startsWith("vince.action.ask-for-cards.")).toBe(true);
        asks.add(first.name);
        const restAt = SINCE + seated.steps[first.name]! * k;
        // The ask whole, the swap whole, then his rest.
        for (let step = 0; step < swapSteps + 6; step += 1) {
          for (const tick of [restAt + step * k, restAt + step * k + k - 1]) {
            sliceAt(s, tick, variant, restAt);
            const now = performanceAt(s, tick, k, names);
            if (step < swapSteps) expect({ name: now.name, step: now.step, as: now.as }).toEqual({ name: SWAP, step, as: "PLAYS" });
            else expect(now.as).toBe("HOLD");
          }
        }
        sliceAt(s, restAt - 1, variant, restAt);
        expect(performanceAt(s, restAt - 1, k, names).name).toBe(first.name);
        // His rest begun before the ask's clock ended (a cut): no swap on any tick after.
        const early = restAt - 5 * k;
        for (let step = 0; step < swapSteps + 12; step += 1) {
          sliceAt(s, early + step * k, variant, early);
          expect(performanceAt(s, early + step * k, k, names).name).not.toBe(SWAP);
        }
      }
      console.log(`MEASURED: the swap ${SWAP}, ${swapSteps} steps, drawn after ${[...asks].join(", ")}; ${k} ticks a step.`);
    } finally {
      seated.leave();
    }
  });

  it("keeps both wrists inside 60 mm a step through the ask, the swap and his rest, and where a start cuts in on any step of the swap", async () => {
    const seated = await seatThree("rough", true);
    try {
      const names = new Set(Object.keys(seated.steps));
      const swapSteps = seated.steps[SWAP]!;
      const world = freshWorld(1987);
      const s = world.men.Vince;
      const at = { L: new THREE.Vector3(), R: new THREE.Vector3() }, was = { L: new THREE.Vector3(), R: new THREE.Vector3() };
      let most = 0, mostAt = "", read = 0;
      const walk = (variant: number, restAt: number, nextAt: number, from: number, to: number, what: string): void => {
        let has = false;
        for (let tick = from; tick <= to; tick += k) {
          world.tick = tick;
          sliceAt(s, tick, variant, restAt, nextAt);
          seated.men.Vince.drawAt(world, tick);
          seated.men.Vince.root.updateMatrixWorld(true);
          for (const side of ["L", "R"] as const) {
            seated.bones.Vince[side].getWorldPosition(at[side]);
            if (has) {
              const mm = at[side].distanceTo(was[side]) * 1000;
              read += 1;
              if (mm > most) { most = mm; mostAt = `${what}, hand ${side}, ${(tick - restAt) / k} steps after the ask's end`; }
            }
            was[side].copy(at[side]);
          }
          has = true;
        }
      };
      for (let variant = 0; variant < 3; variant += 1) {
        sliceAt(s, SINCE, variant, Infinity);
        const restAt = SINCE + seated.steps[performanceAt(s, SINCE, k, names).name]! * k;
        walk(variant, restAt, Infinity, SINCE - 2 * k, restAt + (swapSteps + 14) * k, `variant ${variant}, no cut`);
        for (let cut = 1; cut <= swapSteps; cut += 1) walk(variant, restAt, restAt + cut * k, restAt - 2 * k, restAt + (cut + 14) * k, `variant ${variant}, a start ${cut} steps into the swap`);
      }
      console.log(`MEASURED: ${read} wrist steps read; the longest ${most.toFixed(1)} mm (${mostAt}); the bar ${BAR_MM} mm.`);
      expect(most).toBeLessThanOrEqual(BAR_MM);
    } finally {
      seated.leave();
    }
  });

  it("says his new cards are his hand's from the step his left wrist is down at his row, and on no step for Donnie", async () => {
    const seated = await seatThree("rough", false);
    try {
      const world = freshWorld(1987);
      const steps = seated.steps[SWAP]!;
      const p = new THREE.Vector3();
      const ys: number[] = [];
      for (let step = 0; step < steps; step += 1) {
        seated.men.Vince.drawAt(world, 0, { play: { name: SWAP, step } });
        seated.men.Vince.root.updateMatrixWorld(true);
        ys.push(seated.bones.Vince.L.getWorldPosition(p).y);
      }
      const lowest = Math.min(...ys);
      // The first step his wrist is within 2 mm of its lowest: the hand has come down.
      const down = ys.findIndex((y) => y - lowest < 0.002);
      console.log(`MEASURED: his left wrist's height on the swap's steps, mm: ${ys.map((y) => Math.round(y * 1000)).join(" ")}; down from step ${down}.`);
      expect(FAN_UP_STEP.Vince[SWAP]).toBe(down);
      for (let step = 0; step < steps; step += 1) expect(fanUpAt("Vince", { name: SWAP, step, as: "PLAYS" })).toBe(step >= down);
      expect(fanUpAt("Vince", { name: SWAP, step: down, as: "HOLD" })).toBe(false);
      expect(fanUpAt("Vince", { name: "vince.action.ask-for-cards.1", step: 14, as: "PLAYS" })).toBe(false);
      expect(fanUpAt("Vince", { name: "vince.action.idle-at-the-table.1", step: 0, as: "HOLD" })).toBe(false);
      // Donnie: his swap is drawn after his ask (B8356; 27 drawn steps), and no step of it says the row is his hand's.
      const names = new Set(Object.keys(seated.steps));
      const donnieSwap = "donnie.action.swap-cards.1";
      expect(names.has(donnieSwap)).toBe(true);
      for (let step = 0; step < seated.steps[donnieSwap]!; step += 1) expect(fanUpAt("Donnie", { name: donnieSwap, step, as: "PLAYS" })).toBe(false);
      const d = world.men.Donnie;
      for (let variant = 0; variant < 3; variant += 1) {
        const o = d as unknown as Record<string, unknown>;
        Object.assign(o, { action: "ask for cards", variant, actionSince: SINCE, actionUntil: SINCE + 4000, cut: false, cutOf: null, before: longIdle, befores: [longIdle], homing: null });
        const restAt = SINCE + seated.steps[donnieAt(d, SINCE, k, names).name]! * k;
        Object.assign(o, { action: "idle", variant: 0, actionSince: restAt, actionUntil: restAt + 4000, before: ask(variant), befores: [ask(variant), longIdle] });
        for (let step = 0; step < 30; step += 1) {
          const now = donnieAt(d, restAt + step * k, k, names);
          if (step < seated.steps[donnieSwap]! + 2) expect(now.name, `Donnie, drawn step ${step} after his ask`).toBe(donnieSwap);
          else expect(now.name, `Donnie, drawn step ${step} after his ask`).not.toBe(donnieSwap);
          if (now.name === donnieSwap) expect(fanUpAt("Donnie", now)).toBe(false);
        }
      }
    } finally {
      seated.leave();
    }
  });
});

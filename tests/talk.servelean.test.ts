// B9633: THE LEAN OF A SERVE THAT ENDED GOES OUT, IT DOES NOT STEP (src/scenes/sal/built/serve.ts `leanOut`,
// man.ts where the lean is laid and where the clear of his standing money is held off, headdrawn.ts which says
// where his head is drawn). Tests only: nothing here is read by the build.
//
// The night: live, seed 1, by hands, six things bought (five in a row early, one later). One of Sal's serves
// ends on the very tick he calls the antes, with its plan still leaning him. Before B9633 the whole of that
// lean went in that one tick: MEASURED 11.95 degrees, his right wrist 103.66 mm, both tiers. With the lean
// eased and the clear of his money left on, his right wrist went 157.14 mm up on that tick and 153.10 mm back
// five ticks later (MEASURED). Nothing below names a tick of his: every seam of a serve is read from his state
// as it happens. The numbers given are the ticks of the player's own presses.
//
// The bars are the table's own (src/scenes/table/handsteps.ts STEPS: 60 mm a step, 30 mm at a touch) and the
// 1 mm of tests/scene.sal.head-slice.test.ts for his head as said against his head as drawn.
import { Vector3, type Object3D } from "three";
import { describe, expect, it } from "vitest";
import { startNight, type NightOptions } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { stillInputs, type Vec3 } from "../src/core/world";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { SERVE_LEAN_EASE_TICKS } from "../src/scenes/sal/built/serve";
import { STEPS } from "../src/scenes/table/handsteps";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;
const wp = (o: Object3D): Vec3 => o.getWorldPosition(new Vector3()).toArray() as Vec3;
const far = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mm = (m: number): string => (m * 1000).toFixed(2);
/** His head as said from his head as drawn: the bar of tests/scene.sal.head-slice.test.ts. */
const HEAD_SAID_ON_DRAWN_M = 0.001;
/** Two draws of one tick are the same draw. */
const SAME_M = 1e-9;
/** A cap, not a pin: the night's serves are over by then or the night is. */
const NIGHT_CAP = 9000;

type Buys = readonly (readonly [number, string])[];
/** The scenarios: the player's presses, each a tick and a thing. */
const SHOP_LIST: Buys = [[200, "boombox"], [201, "camera"], [202, "extinguisher"], [203, "clippers"], [204, "tonic"], [1598, "lighter"]];
const FIVE: Buys = [[200, "ball"], [201, "darts"], [202, "dice"], [203, "clippers"], [204, "quarters"]];

type Kind = "begins" | "cut" | "ended";
interface Seam { tick: number; kind: Kind; next: string; R: number; L: number; }
interface Drawn { R: Vec3; L: Vec3; head: Vec3; said: Vec3 | null; }
interface Walk {
  seams: Seam[];
  /** What was drawn, by tick: the ticks around every seam of a serve. */
  drawn: Map<number, Drawn>;
}

const frame = (w: Walk, tick: number): Drawn => {
  const d = w.drawn.get(tick);
  if (!d) throw new Error("No pose drawn on tick " + tick);
  return d;
};
const headGap = (d: Drawn, tick: number): number => {
  if (!d.said) throw new Error("No head reported on tick " + tick);
  return far(d.said, d.head);
};

/**
 * One night with the presses, Sal drawn on the ticks a serve stands and the ticks after it (or, with `from`,
 * drawn for the first time on that tick). The seams of a serve, from his state alone:
 *  - "begins": his action becomes "serve";
 *  - "cut": another action begins and his state names the serve it cut;
 *  - "ended": another action begins on a serve that ran its span out (`before` names it, no cut is written).
 */
const walk = (seats: SeatedMen, opts: NightOptions, buys: Buys, from = 0, to = NIGHT_CAP): Walk => {
  const night = startNight(opts);
  const world = night.engine.world;
  night.setSource({ name: "keys", at(tick: number) { const i = stillInputs(tick, config); for (const [t, thing] of buys) if (t === tick) i.presses.push("shop.buy:" + thing); return i; } });
  const sal = seats.men.Sal;
  const head = sal.root.getObjectByName("head");
  if (!head) throw new Error("Sal's head is missing");
  const out: Walk = { seams: [], drawn: new Map() };
  const after = SERVE_LEAN_EASE_TICKS + 2 * K;
  let lastOn = -Infinity;
  while (world.tick < to && !(world.game.over && world.tick > lastOn + after)) {
    night.engine.step(1);
    const tick = world.tick;
    const s = world.men.Sal;
    const on = !!world.shop?.serve || s.action === "serve" || s.cutOf?.action === "serve" || (s.before?.action === "serve" && tick - s.actionSince <= after);
    if (on) lastOn = tick;
    if (tick > lastOn + after || tick < from) continue;
    sal.drawAt(world, tick);
    sal.root.updateMatrixWorld(true);
    const said = s.headDrawn?.p;
    const now: Drawn = { R: wp(seats.bones.Sal.R), L: wp(seats.bones.Sal.L), head: wp(head), said: said ? [...said] : null };
    out.drawn.set(tick, now);
    if (s.actionSince !== tick) continue;
    const kind: Kind | null = s.action === "serve" ? "begins" : s.cutOf?.action === "serve" ? "cut" : s.before?.action === "serve" ? "ended" : null;
    const was = out.drawn.get(tick - 1);
    if (!kind || !was) continue;
    out.seams.push({ tick, kind, next: s.action, R: far(now.R, was.R), L: far(now.L, was.L) });
  }
  return out;
};

const seated = async (tier: "rough" | "film"): Promise<{ seats: SeatedMen; leave(): void }> => {
  await readTheList();
  const seats = await seatThree(tier, true);
  // seatThree constructs Sal with joinFromDisk, then exposes only the three seats' common interface.
  const off = registerSalHandSteps(seats.men.Sal as BuiltSal, config);
  return { seats, leave: () => { off(); seats.leave(); } };
};

describe("B9633: the lean of a serve that ended, with another action begun on it, goes out and does not step", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: the shop list night: no wrist steps over the table's bar at any seam of a serve; where a serve ended into his call its lean eases out, his head is said where it is drawn, and a fresh seek draws the same`, async () => {
      const { seats, leave } = await seated(tier);
      try {
        const opts: NightOptions = { mode: "live", seed: 1, byHands: true };
        const w = walk(seats, opts, SHOP_LIST);
        // Witnessed: serves began, were cut and ended in this night.
        const kinds = (k: Kind) => w.seams.filter((s) => s.kind === k);
        expect(kinds("begins").length, "serves begun").toBeGreaterThanOrEqual(SHOP_LIST.length);
        expect(kinds("cut").length, "serves another action cut").toBeGreaterThan(0);
        expect(kinds("ended").length, "serves that ran out").toBeGreaterThan(0);
        // No wrist over the table's bar on the tick of any seam.
        for (const s of w.seams) {
          expect(s.R, `right wrist, serve ${s.kind} into "${s.next}" on tick ${s.tick}`).toBeLessThanOrEqual(STEPS.stepMostM);
          expect(s.L, `left wrist, serve ${s.kind} into "${s.next}" on tick ${s.tick}`).toBeLessThanOrEqual(STEPS.stepMostM);
        }
        // The serve that ended with an action of his begun on it (not idle): the case that stepped.
        const into = kinds("ended").filter((s) => s.next !== "idle");
        expect(into.length, "a serve that ended into another action of his").toBeGreaterThan(0);
        const said: string[] = [];
        for (const seam of into) {
          const at = (t: number) => frame(w, t);
          // His head was leaning when the serve ended: it moves on through the ease, it does not stop on the seam.
          const headStep = (t: number) => far(at(t).head, at(t - 1).head);
          expect(headStep(seam.tick), "his head on the seam's tick").toBeGreaterThan(0);
          expect(headStep(seam.tick), "his head on the seam's tick").toBeLessThanOrEqual(STEPS.touchMostM);
          let most = 0, mostAt = -1, headMost = 0, saidOff = 0;
          const gap0 = headGap(at(seam.tick - 1), seam.tick - 1);
          for (let t = seam.tick; t < seam.tick + SERVE_LEAN_EASE_TICKS; t++) {
            const body = (t - seam.tick) % K === 0;
            const dR = far(at(t).R, at(t - 1).R);
            // Between his body's steps nothing moves his arm but the lean going out: the touch's bar, the tighter.
            if (!body || t === seam.tick) {
              expect(dR, `right wrist on tick ${t}, ${t - seam.tick} into the ease`).toBeLessThanOrEqual(STEPS.touchMostM);
              if (dR > most) [most, mostAt] = [dR, t];
            } else expect(dR, `right wrist on his body's step, tick ${t}`).toBeLessThanOrEqual(STEPS.stepMostM);
            headMost = Math.max(headMost, headStep(t));
            expect(headStep(t), `his head on tick ${t}`).toBeLessThanOrEqual(STEPS.touchMostM);
            // His head as said stays on his head as drawn: the sum follows the lean.
            const off = Math.abs(headGap(at(t), t) - gap0);
            saidOff = Math.max(saidOff, off);
            expect(off, `his head as said against his head as drawn on tick ${t}`).toBeLessThan(HEAD_SAID_ON_DRAWN_M);
          }
          // A fresh seek: drawn for the first time on the seam's tick, and on the tick before it.
          for (const from of [seam.tick, seam.tick - 1]) {
            const cold = walk(seats, opts, SHOP_LIST, from, seam.tick + SERVE_LEAN_EASE_TICKS);
            for (let t = from; t < seam.tick + SERVE_LEAN_EASE_TICKS; t++) {
              const a = at(t), b = frame(cold, t);
              expect(far(a.R, b.R), `right wrist, tick ${t}, first drawn on ${from}`).toBeLessThan(SAME_M);
              expect(far(a.L, b.L), `left wrist, tick ${t}, first drawn on ${from}`).toBeLessThan(SAME_M);
              expect(far(a.head, b.head), `head, tick ${t}, first drawn on ${from}`).toBeLessThan(SAME_M);
            }
          }
          said.push(`ended into "${seam.next}" on tick ${seam.tick}: right wrist ${mm(seam.R)} mm, left ${mm(seam.L)} mm on that tick; through the ease the right wrist's largest ${mm(most)} mm (tick ${mostAt}) off his body's steps, his head's ${mm(headMost)} mm, his head as said within ${mm(saidOff)} mm of where it was against his drawn head`);
        }
        console.log(`MEASURED ${tier}, shop list night: seams of a serve ${w.seams.length} (${kinds("begins").length} begun, ${kinds("cut").length} cut, ${kinds("ended").length} ended), largest wrist step on a seam ${mm(Math.max(...w.seams.map((s) => Math.max(s.R, s.L))))} mm; ${said.join("; ")}`);
      } finally { leave(); }
    }, 300_000);

    it(`${tier}: another order of other things (night.later, seed 7, five buys): a serve cut by an action of his and serves that ran out; no wrist over the bar at any seam`, async () => {
      const { seats, leave } = await seated(tier);
      try {
        const w = walk(seats, { preset: "night.later", seed: 7 }, FIVE);
        expect(w.seams.filter((s) => s.kind === "begins").length, "serves begun").toBeGreaterThanOrEqual(FIVE.length);
        expect(w.seams.filter((s) => s.kind === "cut" && s.next !== "idle").length, "a serve cut by an action of his").toBeGreaterThan(0);
        expect(w.seams.filter((s) => s.kind === "ended").length, "serves that ran out").toBeGreaterThan(0);
        for (const s of w.seams) {
          expect(s.R, `right wrist, serve ${s.kind} into "${s.next}" on tick ${s.tick}`).toBeLessThanOrEqual(STEPS.stepMostM);
          expect(s.L, `left wrist, serve ${s.kind} into "${s.next}" on tick ${s.tick}`).toBeLessThanOrEqual(STEPS.stepMostM);
        }
        console.log(`MEASURED ${tier}, night.later seed 7: seams of a serve ${w.seams.length}: ${w.seams.map((s) => `${s.kind} into "${s.next}" ${mm(s.R)}/${mm(s.L)}`).join(", ")} (right/left wrist, mm)`);
      } finally { leave(); }
    }, 300_000);
  }
});

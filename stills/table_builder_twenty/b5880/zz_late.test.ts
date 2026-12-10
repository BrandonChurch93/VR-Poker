// zz_late: a reading tool of table_builder_twenty's (the lead's B5880, form G's own red row), never committed to a code branch.
// tests/table.handsteps.test.ts's read of hand.whole with its made-up giver (that file's lines 28 to 43 and 150 to 216), over the
// seeds of ZZ_SEEDS, one row a seed. For every move of a thing by a man's hand, as drawn: the tick the move starts, the tick his
// action was written (the stamp mvKnown), the giver's touch, and the largest step in a tick with its tick and its part. Printed:
// the moves counted by (action written - move's first tick), the moves whose largest step is over ZZ_OVER mm (55), the longest.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing, Vec3 } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { forgetNoSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";

const clock = clockNumbers();
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mm = (p: readonly number[]) => `(${p.map((x) => (x * 1000).toFixed(1)).join(", ")})`;
const RIDE = 16;
const madeUp: StepsGiver = (move) => {
  const touch = move.first + 8 + 4 * (move.nth % 8);
  const from = move.from;
  const to = move.to;
  return {
    touch,
    letGo: touch + RIDE,
    holdAt: (tick) => {
      const u = Math.min(1, Math.max(0, (tick - touch) / RIDE));
      return [from[0] + (to[0] - from[0]) * 0.5 * u, from[1] + 0.02 + 0.05 * u, from[2] + (to[2] - from[2]) * 0.5 * u];
    },
  };
};
const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});


describe("zz late", () => {
  const SEEDS = (process.env.ZZ_SEEDS ?? "2,5,9").split(",").map(Number);
  const OVER = Number(process.env.ZZ_OVER ?? 55);
  for (const SEED of SEEDS) {
    it(`seed ${SEED}`, () => {
      for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
      const night = startNight({ preset: "hand.whole", seed: SEED, mode: "capture" });
      const world = night.engine.world;
      const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
      interface Row { id: string; what: string; first: number; known: number; touch: number; most: number; mostTick: number; mostPart: string; at: Vec3 | null; landed: boolean; way: boolean; steps: boolean }
      const seen = new Map<string, Row>();
      const done: Row[] = [];
      for (let n = 0; n < ticks; n++) {
        night.engine.step(1);
        const tick = world.tick;
        for (const t of world.things.list as Thing[]) {
          if (typeof t.data.mvSeat !== "string" || t.where === "away") continue;
          const on = stepsOnMove(world.things.list, t);
          const drawn = drawnOnMove(world, t, tick);
          const at: Vec3 | null = drawn ? (drawn.hidden ? null : drawn.p) : [t.p[0], t.p[1], t.p[2]];
          const first = Number(t.data.mvFirst);
          let s = seen.get(t.id);
          if (!s || s.first !== first) {
            s = { id: t.id, what: `${t.data.mvSeat} ${t.data.mvKind} ${t.kind} nth ${t.data.mvNth} of ${t.data.mvOf}`, first, known: NaN, touch: NaN, most: 0, mostTick: -1, mostPart: "", at: null, landed: false, way: t.kind === "card" && typeof t.data.fanDx === "number", steps: false };
            seen.set(t.id, s);
            done.push(s);
          }
          if (!Number.isFinite(s.known) && Number.isFinite(Number(t.data.mvKnown))) s.known = Number(t.data.mvKnown);
          if (on && !on.alone && Number.isFinite(on.steps.touch) && on.steps.touch < Number.MAX_SAFE_INTEGER) { s.touch = on.steps.touch; s.steps = true; }
          if (s.at && at && !s.landed) {
            const step = far(s.at, at) * 1000;
            if (step > s.most) { s.most = step; s.mostTick = tick; s.mostPart = drawn ? drawn.part : "as the world has it"; }
          }
          if (!drawn && !t.data.path) s.landed = true;
          s.at = at;
        }
      }
      const late = new Map<string, number>();
      for (const r of done) {
        const k = `${r.way ? "card with a way from his hand" : "other"}, ${r.steps ? "a hand's steps" : "no steps"}, written ${Number.isFinite(r.known) ? r.known - r.first : "never"} after first`;
        late.set(k, (late.get(k) ?? 0) + 1);
      }
      console.log(`ZZL seed ${SEED}: ${done.length} moves in ${ticks} ticks. By kind: ${[...late.entries()].sort().map(([k, n]) => `${n} x [${k}]`).join("; ")}`);
      const over = done.filter((r) => r.most > OVER).sort((a, b) => b.most - a.most);
      console.log(`ZZL seed ${SEED}: ${over.length} moves with a step over ${OVER} mm, ${done.filter((r) => r.most > 60 + 1e-6).length} over 60 mm`);
      for (const r of over.slice(0, 12)) console.log(`ZZL seed ${SEED}: ${r.most.toFixed(1)} mm at tick ${r.mostTick}, part ${r.mostPart}: ${r.id}, ${r.what}; first ${r.first}, written ${r.known}, touch ${r.touch}; ticks from written to touch ${r.touch - r.known}`);
      expect(true).toBe(true);
    });
  }
});

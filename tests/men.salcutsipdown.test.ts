// THE TICK A CUT SIP'S GLASS IS BACK ON THE FELT (asked by the sound's owner; the lead's B9171, Dec 16, 2026: "a
// pure read in plan.ts ... at the actual setdown of the cut sip"). `Plan.cutSipDownAt` (src/scenes/sal/built/plan.ts),
// read through `headPlanAt` (the made tables, no built body, no file opened), is held here on real nights:
// 1. A sip of Sal's cut with the glass off the felt (its step past `grab` and before `back`, glass.json) is told
//    one tick, the same number on every tick it is told, and `cutSipDownAt === tick` is true on that ONE tick.
// 2. On that tick his carried step is out of the glass's window; a body step before it was inside.
// 3. A sip cut with the glass on the felt, and a sip that runs whole, are told no tick.
// The nights read here (night.first, capture, autoplay, the list read; MEASURED Dec 16, 2026): seed 2, a sip cut on
// 4160 with the glass on the felt and one on 5024 with it up, told 5064; seed 1987, cut 2676 with it up, told 2720,
// and cuts 4028 and 5612 with it on the felt. (The sound's owner's own takes cut at other ticks: not read here.)
// Counted by ticks; no body is built and nothing is drawn.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import glassSteps from "../src/scenes/sal/built/glass.json";
import { headPlanAt } from "../src/scenes/sal/built/headdrawn";
import { readTheList } from "../src/sound/testing/listread";

const k = config.clock.tickHz / config.clock.puppetStepHz;
const GLASS = glassSteps.performances as Readonly<Record<string, { grab: number; back: number; steps: number }>>;

interface Cut { cutAt: number; since: number; name: string; step: number; off: boolean; told: Set<number>; trueOn: number[]; stepOn: number | null; stepBefore: number | null }

const read = async (seed: number, ticks: number): Promise<{ cuts: Cut[]; stray: number[] }> => {
  await readTheList();
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world;
  const cuts: Cut[] = [];
  const stray: number[] = [];
  let lastStep: number | null = null;
  while (world.tick < ticks && !world.game.over) {
    night.engine.step(1);
    const s = world.men.Sal;
    if (s.cut && s.cutOf?.action === "sip" && s.actionSince === world.tick) {
      const name = `sal.action.sip.${s.cutOf.variant + 1}`;
      const row = GLASS[name]!;
      const step = Math.floor((world.tick - k - s.cutOf.since) / k);
      cuts.push({ cutAt: world.tick, since: s.cutOf.since, name, step, off: step > row.grab && step < row.back, told: new Set(), trueOn: [], stepOn: null, stepBefore: null });
      lastStep = step;
    }
    const plan = headPlanAt(s, world.tick, config);
    const cut = cuts[cuts.length - 1];
    // His plan names the walk home from the cut until his next action is planned: the last cut is the one told.
    const mine = !!cut;
    if (plan.cutSipDownAt !== null) {
      if (mine) cut!.told.add(plan.cutSipDownAt);
      else stray.push(world.tick);
    }
    if (plan.cutSipDownAt === world.tick) {
      if (mine) {
        cut!.trueOn.push(world.tick);
        cut!.stepOn = plan.carryingCutSip ? plan.now.step : null;
        cut!.stepBefore = lastStep;
      } else stray.push(world.tick);
    }
    if (mine && plan.carryingCutSip && (world.tick - cut!.cutAt) % k === k - 1) lastStep = plan.now.step;
  }
  return { cuts, stray };
};

describe("the tick the glass of a cut sip of Sal's is back on the felt, told by his plan (B9171)", () => {
  for (const [seed, ticks] of [[2, 6_000], [1987, 6_000]] as const) {
    it(`night.first seed ${seed}, ${ticks} ticks: one tick for each sip cut with the glass up, none for any other`, async () => {
      const { cuts, stray } = await read(seed, ticks);
      for (const c of cuts) {
        const row = GLASS[c.name]!;
        console.log(`CUTSIPDOWN seed ${seed}: ${c.name} since ${c.since}, cut ${c.cutAt} on its step ${c.step} (grab ${row.grab}, back ${row.back}), glass ${c.off ? "up" : "on the felt"}; told ${[...c.told].join(", ") || "none"}; true on ${c.trueOn.join(", ") || "no tick"}${c.trueOn.length > 0 ? ` (+${c.trueOn[0]! - c.cutAt} from the cut), his carried step ${c.stepOn}, the body step before ${c.stepBefore}` : ""}`);
      }
      expect(stray, "ticks a set-down is told with no cut sip of his named").toEqual([]);
      for (const c of cuts) {
        const row = GLASS[c.name]!;
        const say = `${c.name} cut ${c.cutAt} on step ${c.step}`;
        if (!c.off) {
          expect([...c.told], `${say}: the glass never left the felt, no tick is told`).toEqual([]);
          continue;
        }
        expect(c.told.size, `${say}: one number, the same on every tick it is told`).toBe(1);
        expect(c.trueOn, `${say}: true on that one tick`).toEqual([...c.told]);
        const on = c.trueOn[0]!;
        expect(on, `${say}: not before the cut`).toBeGreaterThanOrEqual(c.cutAt);
        expect((on - c.cutAt) % k, `${say}: on a step of his body from the cut`).toBe(0);
        expect(c.stepOn, `${say}: he carries the sip's own step on that tick`).not.toBeNull();
        expect(c.stepOn! <= row.grab || c.stepOn! >= row.back, `${say}: his carried step ${c.stepOn} is out of the glass's window (${row.grab}, ${row.back})`).toBe(true);
        expect(c.stepBefore! > row.grab && c.stepBefore! < row.back, `${say}: the step before, ${c.stepBefore}, was inside it`).toBe(true);
      }
      expect(cuts.filter((c) => c.off).length, "sips cut with the glass up in this stretch").toBeGreaterThan(0);
      expect(cuts.filter((c) => !c.off).length, "sips cut with the glass on the felt in this stretch").toBeGreaterThan(0);
    });
  }
});

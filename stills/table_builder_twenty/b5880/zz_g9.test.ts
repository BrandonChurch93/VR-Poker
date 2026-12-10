// zz_g9: a reading tool of table_builder_twenty's (the lead's B5880, form G's own red row), never committed to a code branch.
// tests/table.handsteps.test.ts's read of hand.whole with its made-up giver (that file's lines 28 to 43 and 150 to 216), with more
// print: for one thing (ZZ_ID, card.9) over the ticks ZZ_FROM to ZZ_TO (8540 to 8600), as drawn: the place, the step, the part
// of the move, the move's own numbers (first, nth, from, to, cutAt, top, ride), the giver's touch and let go, and the thing's
// stamps. Also every move of the night whose first tick lies in that span, and the ticks the player's five cards land.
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

describe("zz g9", () => {
  it("prints one thing's move as drawn", () => {
    const SEED = Number(process.env.ZZ_SEED ?? 9), ID = process.env.ZZ_ID ?? "card.9", FROM = Number(process.env.ZZ_FROM ?? 8540), TO = Number(process.env.ZZ_TO ?? 8600);
    for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
    const night = startNight({ preset: "hand.whole", seed: SEED, mode: "capture" });
    const world = night.engine.world;
    const ticks = Math.min(TO, Math.round(gamePresets["hand.whole"].seconds * clock.tickHz));
    let was: Vec3 | null = null;
    const firsts = new Map<string, number>();
    const rowAt = new Map<string, string>();
    for (let n = 0; n < ticks; n++) {
      night.engine.step(1);
      const tick = world.tick;
      for (const t of world.things.list as Thing[]) {
        if (t.kind === "card" && t.data.seat === "You" && t.data.spot === "row") {
          const k = `${t.id} ${mm(t.p)} path ${t.data.path ? "yes" : "no"}`;
          if (rowAt.get(t.id) !== k) { rowAt.set(t.id, k); if (tick < FROM) console.log(`ZZG tick ${tick}: the player's ${k}`); }
        }
        if (typeof t.data.mvSeat !== "string" || t.where === "away") continue;
        const first = Number(t.data.mvFirst);
        if (firsts.get(t.id) !== first) {
          firsts.set(t.id, first);
          if (first >= FROM - 200 && first <= TO) console.log(`ZZG tick ${tick}: a move begins: ${t.id}, ${t.data.mvSeat} ${t.data.mvKind}, first ${first}, nth ${t.data.mvNth} of ${t.data.mvOf}`);
        }
        if (t.id !== ID) continue;
        const on = stepsOnMove(world.things.list, t);
        const drawn = drawnOnMove(world, t, tick);
        const at: Vec3 | null = drawn ? (drawn.hidden ? null : drawn.p) : [t.p[0], t.p[1], t.p[2]];
        if (tick >= FROM) {
          const stamps = Object.fromEntries(Object.entries(t.data).filter(([k]) => k.startsWith("mv") || k.startsWith("fan") || k === "spot" || k === "path" || k === "seat" || k === "slot" || k.startsWith("path") || k.startsWith("land") || k.startsWith("from")));
          console.log(`ZZG tick ${tick}: ${ID} drawn ${at ? mm(at) : "hidden"} mm, step ${was && at ? (far(was, at) * 1000).toFixed(1) : "-"} mm, part ${drawn ? drawn.part : "as the world has it"}; world's place ${mm(t.p)}, where ${t.where}; ` +
            (on ? `move first ${on.move.first}, nth ${on.move.nth} of ${on.move.of}, from ${mm(on.move.from)}, to ${mm(on.move.to)}, cutAt ${on.move.cutAt ?? "none"}, top ${on.move.top ? mm(on.move.top) : "none"}, ride ${JSON.stringify((on.move as unknown as { ride?: unknown }).ride ?? null)}; touch ${on.steps.touch}, letGo ${on.steps.letGo}, hold ${on.steps.touch <= tick && tick <= on.steps.letGo ? mm(on.steps.holdAt(tick)) : "-"}; ` : "no steps on a move; ") +
            `Donnie ${world.men.Donnie.action} since ${world.men.Donnie.actionSince}; stamps ${JSON.stringify(stamps)}`);
        }
        was = at;
      }
    }
    expect(true).toBe(true);
  });
});

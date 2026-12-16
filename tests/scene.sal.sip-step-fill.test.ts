// B8950. The table debits tick 2218. Its result is in world 2219, still
// step 37 of the sip; only step 38 at 2220 should tip his head further.
import { beforeAll, expect, it } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { World } from "../src/core/world";
import { withSalHeadDrawn } from "../src/scenes/sal/built/headdrawn";
import { seatSal } from "../src/scenes/sal/built/man";
import { placesOf } from "../src/scenes/sal/built/places.tool";
import { sipStepFill } from "../src/scenes/sal/built/sipfill";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { stepDrinks } from "../src/scenes/table/drinks";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers();
const k = clock.tickHz / clock.puppetStepHz;
const glass = (w: World) => w.things.list.find(t => t.id === "glass.Sal")!.data;
let take: ReturnType<typeof makeWorldTake>;
beforeAll(async () => {
  await readTheList();
  take = makeWorldTake({ preset: "night.later", seed: 1987, ticks: 2221 });
}, 120000);

it("charges once at the midpoint; the same sip step and the next see different fills", () => {
  for (const t of [2218, 2219, 2220, 2219]) {
    const w = worldAt(take, t);
    const s = w.men.Sal;
    expect(s.actionSince).toBe(2068);
    expect(glass(w).fill).toBe(t === 2218 ? 0.5 : 0.475);
    expect(sipStepFill(glass(w), s, Math.floor((t - s.actionSince) / k), k)).toBe(t < 2220 ? 0.5 : 0.475);
  }
});

it("a cut before the debit takes nothing; a cut after cannot undo or repeat it", () => {
  const w = structuredClone(worldAt(take, 2218));
  const s = w.men.Sal;
  const g = glass(w);
  g.fill = 0.01; // smaller than a sip: adding the nominal debit back would be wrong
  s.cut = true;
  stepDrinks(w, 2218, clock.tickHz);
  expect(g.fill).toBe(0.01);
  expect(g.manSip).not.toBe(s.actionSince);
  s.cut = false;
  stepDrinks(w, 2219, clock.tickHz);
  expect(g.fill).toBe(0);
  expect(g.manSipTick).toBe(2219);
  expect(sipStepFill(g, s, 37, k)).toBe(0.01);
  expect(sipStepFill(g, s, 38, k)).toBe(0);
  s.cut = true;
  stepDrinks(w, 2220, clock.tickHz);
  s.cut = false;
  stepDrinks(w, 2221, clock.tickHz);
  expect(g.manSipTick).toBe(2219);
  expect(g.manSipBefore).toBe(0.01);
  expect(sipStepFill(g, { ...s, action: "idle" }, 37, k)).toBe(0);
  expect(sipStepFill(g, { ...s, actionSince: 2222 }, 37, k)).toBe(0);
});

for (const tier of ["rough", "film"] as const) {
  it(`${tier}: warm, first seek and reverse replay draw the same head and glass hold across the debit`, async () => {
    const load = async () => {
      const m = await joinFromDisk(tier);
      m.stepped = false;
      placesOf(m, { body: "", head: "" });
      seatSal(m, config);
      return m;
    };
    const read = (m: Awaited<ReturnType<typeof load>>, t: number) => {
      m.drawAt(withSalHeadDrawn(worldAt(take, t), t), t);
      m.root.updateMatrixWorld(true);
      return {
        head: m.head.root.matrixWorld.toArray(),
        hold: m.body.holds.L.matrixWorld.toArray(),
      };
    };
    const live = await load();
    try {
      for (let t = 2216; t < 2218; t++) read(live, t);
      const ticks = [2218, 2219, 2220];
      const warm = ticks.map(t => read(live, t));
      for (const [i, t] of ticks.entries()) {
        const seek = await load();
        try {
          expect(read(seek, t), `cold ${t}`).toEqual(warm[i]);
        } finally {
          seek.dispose();
        }
      }
      for (const t of ticks.reverse()) expect(read(live, t), `replay ${t}`).toEqual(warm[t - 2218]);
    } finally {
      live.dispose();
    }
  }, 120000);
}

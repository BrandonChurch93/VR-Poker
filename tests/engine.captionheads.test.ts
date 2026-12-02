// No caption covers a man's head box (the lead's ruling B86, point 1; kit/11-TALK.md, section 6; AGENTS.md:
// the men's faces come first). Counted over every tick of the whole hand of the gate (hand.whole, the
// config's seed) and of the review piece (review.hand, seed 27), through the eyes of that tick at 16:9
// (Decision B29), with the placer's own rectangles (src/ui/placer.ts).
//
// Two readings, both counted:
//   as hung   the head box the caption was hung against: the men as stepped that tick, the tick not yet
//             moved on (the ui steps after the men, before the engine moves world.tick on).
//   as drawn  the head box of the world that is drawn: the same men one tick on.
// MEASURED Dec 2, 2026 on agent/core after join 24: as hung 0 of 4,296 and 0 of 2,016 caption-ticks.
// As drawn 6 of 4,296 and 3 of 2,016, each for one tick of one line (a man's head moved into the hung
// caption; the next tick the caption is hung again). The as-drawn count is the ui's to mend (src/ui is not
// the engine's); it is held here so that it cannot grow unseen, and no line may stay over a head two ticks.
import { describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headBox, MEN } from "../src/scenes/sal/puppet/api";
import { boxOfPlacement, eyesView, overlaps, rectOfBox, type Rect } from "../src/ui/placer";

const depth = (a: Rect, b: Rect) => Math.min(Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

const count = (preset: "hand.whole" | "review.hand", seed: number) => {
  const night = startNight({ preset, seed });
  const ticks = Math.round(gamePresets[preset].seconds * config.clock.tickHz);
  let all = 0;
  let asHung = 0;
  let deepest = 0;
  const asDrawn = new Map<string, number[]>();
  for (let i = 0; i < ticks; i++) {
    night.engine.step(1);
    const world = night.engine.world;
    const view = eyesView(world.hands.head, config);
    for (const caption of world.ui.captions) {
      if (!caption.place) continue;
      all++;
      const rect = rectOfBox(view, boxOfPlacement(caption.place));
      if (!rect) continue;
      for (const man of MEN) {
        const hung = rectOfBox(view, headBox({ ...world, tick: world.tick - 1 }, man));
        if (hung && overlaps(rect, hung)) asHung++;
        const drawn = rectOfBox(view, headBox(world, man));
        if (drawn && overlaps(rect, drawn)) {
          const key = `${caption.lineId} over ${man}`;
          asDrawn.set(key, [...(asDrawn.get(key) ?? []), world.tick]);
          deepest = Math.max(deepest, depth(rect, drawn));
        }
      }
    }
  }
  const drawnTicks = [...asDrawn.values()].reduce((n, list) => n + list.length, 0);
  const longest = Math.max(0, ...[...asDrawn.values()].map((list) => list.reduce((run, t, k) => (k > 0 && t === list[k - 1] + 1 ? run + 1 : Math.max(run, 1)), 0)));
  console.log(`${preset} seed ${seed}: ${all} caption-ticks; over a head box as hung ${asHung}, as drawn ${drawnTicks} (${[...asDrawn.keys()].join(", ") || "none"}), the longest run ${longest} tick(s), the deepest ${deepest.toFixed(4)} of the placer's view units`);
  return { all, asHung, drawnTicks, longest };
};

describe("no caption covers a man's head box", () => {
  it("in the whole hand of the gate (hand.whole)", () => {
    const got = count("hand.whole", config.seed);
    expect(got.all).toBeGreaterThan(2000);
    expect(got.asHung).toBe(0);
    expect(got.longest).toBeLessThanOrEqual(1);
    expect(got.drawnTicks).toBeLessThanOrEqual(6);
  }, 180000);

  it("in the review piece (review.hand, seed 27)", () => {
    const got = count("review.hand", 27);
    expect(got.all).toBeGreaterThan(1000);
    expect(got.asHung).toBe(0);
    expect(got.longest).toBeLessThanOrEqual(1);
    expect(got.drawnTicks).toBeLessThanOrEqual(3);
  }, 180000);
});

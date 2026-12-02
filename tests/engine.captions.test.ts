// Every spoken line is shown (kit/11-TALK.md, section 6): in the whole hand of the gate (preset hand.whole,
// the config's seed) every caption of every tick has a place, and the place is inside the view that is drawn
// (Decision B29: eyesFovDegrees upright, 102.4 degrees wide at 16:9). MEASURED before this mend on main
// 30aee68 by the tools' owner: 174 of 2,148 caption-frames had no place and were never drawn, because the
// placer worked to a view 70 degrees wide by 43 high: E2.05 and A5.26 whole, the end of E2.04, the start of A3.10.
import { describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { eyesView, stillInView } from "../src/ui/placer";

describe("the captions of the whole hand", () => {
  it("every caption of every tick of hand.whole has a place inside the drawn view, the four lines that were lost among them", () => {
    const night = startNight({ preset: "hand.whole", seed: config.seed });
    const ticks = Math.round(gamePresets["hand.whole"].seconds * config.clock.tickHz);
    const lines = new Map<string, { speaker: string; ticks: number; from: number; to: number; noPlace: number; outside: number; atEdge: number; hung: number; last: number; parts: Set<number> }>();
    let all = 0;
    for (let i = 0; i < ticks; i++) {
      night.engine.step(1);
      const world = night.engine.world;
      const view = eyesView(world.hands.head, config);
      for (const caption of world.ui.captions) {
        const row = lines.get(caption.lineId) ?? { speaker: caption.speaker, ticks: 0, from: caption.fromTick, to: 0, noPlace: 0, outside: 0, atEdge: 0, hung: 0, last: -1, parts: new Set<number>() };
        lines.set(caption.lineId, row);
        row.ticks++;
        row.parts.add(caption.fromTick);
        row.to = Math.max(row.to, caption.toTick);
        all++;
        if (!caption.place) row.noPlace++;
        else {
          if (!stillInView(view, caption.place)) row.outside++;
          if (caption.place.atEdge) row.atEdge++;
          if (caption.place.sinceTick !== row.last) row.hung++;
          row.last = caption.place.sinceTick;
        }
      }
    }
    const sum = (pick: (row: { noPlace: number; outside: number; atEdge: number; ticks: number }) => number, of = [...lines.values()]) => of.reduce((n, row) => n + pick(row), 0);
    const sal = [...lines.values()].filter((row) => row.speaker === "Sal");
    console.log(
      `hand.whole seed ${config.seed}: ${lines.size} lines, ${all} caption-ticks, ${sum((r) => r.noPlace)} with no place, ${sum((r) => r.outside)} outside the drawn view, ${sum((r) => r.atEdge)} at the edge of view (Sal: ${sum((r) => r.atEdge, sal)} of ${sum((r) => r.ticks, sal)})`,
    );
    expect(lines.size).toBeGreaterThan(20);
    expect(Object.fromEntries([...lines].filter(([, row]) => row.noPlace > 0).map(([id, row]) => [id, row.noPlace]))).toEqual({});
    expect(Object.fromEntries([...lines].filter(([, row]) => row.outside > 0).map(([id, row]) => [id, row.outside]))).toEqual({});
    // The four lines that lost frames: each is spoken in this hand and shown on every tick it is due.
    for (const id of ["E2.05", "A5.26", "E2.04", "A3.10"]) {
      const row = lines.get(id);
      expect(row, id).toBeDefined();
      expect(row!.noPlace, id).toBe(0);
      expect(row!.ticks, id).toBeGreaterThan(config.clock.tickHz);
    }
    // The held place (config captions.heldDegrees, 6): a caption is hung that far inside the edge of view and
    // keeps its place until the eyes have turned that far past it. MEASURED before the mend (agent/core 164f6c6):
    // A3.10 was hung 23 times in its 72 ticks as the head turned down to the cards (on every tick from 6996 to
    // 7011), D4.03 15 times in 84, D4.05 13 in 148; every line together was hung again 71 times. After: 4, 3, 5; 26.
    expect(lines.get("A3.10")!.ticks).toBe(72);
    expect(lines.get("A3.10")!.hung).toBeLessThanOrEqual(4);
    expect(lines.get("D4.03")!.hung).toBeLessThanOrEqual(5);
    expect(lines.get("D4.05")!.hung).toBeLessThanOrEqual(7);
    const parts = [...lines.values()].reduce((n, row) => n + row.parts.size, 0);
    expect([...lines.values()].reduce((n, row) => n + row.hung, 0) - parts).toBeLessThanOrEqual(30);
    // Sal sits straight ahead of the seat: his captions hang under his face, not at the edge of view,
    // but for the ticks the player looks down at his own cards.
    expect(sum((r) => r.atEdge, sal) / sum((r) => r.ticks, sal)).toBeLessThan(0.1);
  }, 180000);
});

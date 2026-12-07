// B1418 (3): A caption plate is first drawn in the place it will hold.
// - If the top slot frees on the next tick, the second speaker's plate waits that tick and appears there.
// - Over the ten played nights (PLAYED_NIGHTS: night.later, seeds 1..10, autoplay: true):
//   0 plates drawn at one place for under 30 ticks and then at another;
//   0 ticks with a plate over a man's face.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type World } from "../src/core/world";
import { headBox, MEN } from "../src/scenes/sal/puppet/api";
import { readTheList } from "../src/sound/testing/listread";
import { LINES } from "../src/talk/data";
import { boxOfPlacement, eyesView, overlaps, rectOfBox } from "../src/ui/placer";
import { system as uiSystem } from "../src/ui/system";
import { PLAYED_NIGHTS } from "./table.helpers";

const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };

const freshWorld = (): World => {
  const world = emptyWorld(config, 1);
  world.game.started = true;
  uiSystem.init(world, ctx);
  return world;
};

describe("B1418 (3) caption plate first-drawn hold and ten-night bars", () => {
  beforeAll(async () => {
    await readTheList();
  });

  it("second speaker's plate appears at its own speaker anchor and holds that exact place when the first finishes (B1710 (2), (4))", () => {
    const world = freshWorld();
    const donnieLine = LINES.find((l) => l.kind === "line" && l.speaker === "Donnie" && l.spoken.length >= 20)!;
    const vinceLine = LINES.find((l) => l.kind === "line" && l.speaker === "Vince" && l.spoken.length >= 12)!;
    world.talk.speaking = [
      { what: "line", lineId: donnieLine.id, speaker: "Donnie", startTick: 0, endTick: 61, cutTick: null, momentId: null },
    ];
    uiSystem.step(world, stillInputs(59, config), 59, ctx);
    expect(world.ui.captions.length).toBe(1);
    const donniePlace = world.ui.captions[0].place!;
    expect(donniePlace).not.toBeNull();

    // Tick 60: Donnie's line has 1 tick left; Vince's line begins at Vince's own speaker anchor.
    world.talk.speaking = [
      { what: "line", lineId: donnieLine.id, speaker: "Donnie", startTick: 0, endTick: 61, cutTick: null, momentId: null },
      { what: "line", lineId: vinceLine.id, speaker: "Vince", startTick: 51, endTick: 160, cutTick: null, momentId: null },
    ];
    uiSystem.step(world, stillInputs(60, config), 60, ctx);
    expect(world.ui.captions.map((c) => c.lineId)).toEqual([donnieLine.id, vinceLine.id]);
    const vinceAt60 = world.ui.captions[1].place!;
    expect(vinceAt60).not.toBeNull();

    // Tick 61: Donnie's line is done; Vince's plate holds its exact first-drawn place (0 move).
    world.talk.speaking = [
      { what: "line", lineId: vinceLine.id, speaker: "Vince", startTick: 51, endTick: 160, cutTick: null, momentId: null },
    ];
    uiSystem.step(world, stillInputs(61, config), 61, ctx);
    expect(world.ui.captions.map((c) => c.lineId)).toEqual([vinceLine.id]);
    const vinceAt61 = world.ui.captions[0].place!;
    expect(vinceAt61).not.toBeNull();
    expect(vinceAt61.p).toEqual(vinceAt60.p);
  });

  it("over the ten played nights (seeds 1..10): 0 short-held plate moves (< 30 ticks) and 0 face-overlap ticks", () => {
    const horizon = PLAYED_NIGHTS.looks[PLAYED_NIGHTS.looks.length - 1];
    let faceTicks = 0;
    let shortMoves = 0;
    const shortList: string[] = [];

    for (const seed of PLAYED_NIGHTS.seeds) {
      const night = startNight({ preset: PLAYED_NIGHTS.preset, seed, autoplay: PLAYED_NIGHTS.autoplay });
      const w = night.engine.world;
      const tracked = new Map<string, { sinceTick: number; firstSeenTick: number; p: [number, number, number] }>();
      for (let i = 0; i < horizon && !w.game.view?.nightOver; i++) {
        night.engine.step(1);
        if (!w.ui.captions.length) {
          tracked.clear();
          continue;
        }
        const view = eyesView(w.hands.head, config);
        const fRects = MEN.map((m) => rectOfBox(view, headBox(w, m, config)));
        const activeIds = new Set(w.ui.captions.map((c) => c.lineId));
        for (const id of tracked.keys()) if (!activeIds.has(id)) tracked.delete(id);
        for (const cap of w.ui.captions) {
          if (!cap.place) continue;
          const cr = rectOfBox(view, boxOfPlacement(cap.place));
          if (cr && fRects.some((fr) => fr && overlaps(cr, fr))) faceTicks++;
          const tr = tracked.get(cap.lineId);
          if (!tr) {
            tracked.set(cap.lineId, {
              sinceTick: cap.place.sinceTick,
              firstSeenTick: w.tick,
              p: [...cap.place.p] as [number, number, number],
            });
          } else if (cap.place.sinceTick !== tr.sinceTick) {
            const held = w.tick - tr.firstSeenTick;
            const dist = Math.hypot(cap.place.p[0] - tr.p[0], cap.place.p[1] - tr.p[1], cap.place.p[2] - tr.p[2]);
            if (held < 30 && dist > 1e-3) {
              shortMoves++;
              shortList.push(`seed=${seed} t=${w.tick} ${cap.lineId}(${cap.speaker}) held=${held} dist=${dist.toFixed(3)}`);
            }
            tr.sinceTick = cap.place.sinceTick;
            tr.firstSeenTick = w.tick;
            tr.p = [...cap.place.p] as [number, number, number];
          }
        }
      }
    }

    expect(faceTicks).toBe(0);
    expect(shortList).toEqual([]);
    expect(shortMoves).toBe(0);
  }, 180000);
});

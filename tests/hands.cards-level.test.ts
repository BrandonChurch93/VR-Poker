// THE HOUSE CARD AND THE RANKING CARD IN THE SHARED LEVEL HOLD (the lead's B8045: "individual playing card, house card
// and ranking/help card must have real pick/use/release gestures, share a physically valid pinch where apt; use kit
// core grips"). Both are held by FLAT_GRIPS of src/hands/grips.ts: the card level under the hand, the four fingers
// and the palm on its upper face, the thumb under it; the grips are the kit's core grips "house card" and
// "ranking card". On the page's own night (night.later, seed 1987) a scripted hand takes the card, looks at it, waits,
// lays it down and rests: by ticks, never by seconds. The clay of both tiers is read at the grip as
// tests/hands.house-card.test.ts reads it.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { HAND_SIDES, type World } from "../src/core/world";
import { fingerDepthInFlat, gripFor } from "../src/hands/grips";
import { shownCurls } from "../src/hands/skeleton";
import { scriptedHands } from "../src/hands/sources/scripted";
import { moreOf } from "../src/hands/system";
import { dist } from "../src/hands/math";
import { tablePort } from "../src/hands/table-port";
import { kindOf } from "../src/scenes/table/index";
import { readCard, shapeOfKind } from "../pipeline/look/bench/hands_tools/card_fit";
import { loadClay, type Group } from "../pipeline/look/bench/hands_tools/hold_fit";

const CARDS = [
  { kind: "house_card", core: "house card" },
  { kind: "ranking_card", core: "ranking card" },
] as const;
const FINGERS: Group[] = ["index", "middle", "ring", "little"];
const blendTicksMost = Math.floor(config.hands.checks.blendInSeconds * config.clock.tickHz);

describe("the house card and the ranking card in the shared level hold", () => {
  it("the grip is the kit's core grip, the thumb under the card and the fingers and the palm on it, 0 points of the skin between its faces, both hands, both tiers", async () => {
    for (const { kind, core } of CARDS) {
      const half = kindOf(kind).size[1] / 2;
      for (const side of HAND_SIDES) {
        const grip = gripFor(side, shapeOfKind(kind));
        expect(grip.core, `${kind} ${side}`).toBe(core);
        for (const tier of ["rough", "film"] as const) {
          const r = readCard(await loadClay(side, tier), kind, grip.thingInHand, grip.curl, grip.pinch, grip.around ?? 0);
          const thumb = -half - r.hi["thumb pad"];
          const over = FINGERS.map((g) => r.lo[g] - half);
          console.log(`${kind}'s grip, MEASURED (${side}, ${tier}): points between the faces ${r.betweenAll}; thumb's pad ${(thumb * 1000).toFixed(2)} mm under it; fingers ${over.map((v) => (v * 1000).toFixed(2)).join(", ")} mm over it; palm ${((r.lo.palm - half) * 1000).toFixed(2)} mm over it`);
          expect(r.betweenAll, `${kind} ${side} ${tier}`).toBe(0);
          expect(r.through, `${kind} ${side} ${tier}`).toEqual([]);
          expect(r.over["thumb pad"], `${kind} ${side} ${tier}`).toBeGreaterThan(0);
          expect(thumb, `${kind} ${side} ${tier}`).toBeGreaterThan(0);
          expect(thumb, `${kind} ${side} ${tier}`).toBeLessThan(0.005);
          for (const v of over) {
            expect(v, `${kind} ${side} ${tier}`).toBeGreaterThan(0);
            expect(v, `${kind} ${side} ${tier}`).toBeLessThan(0.0015);
          }
          expect(r.lo.palm - half, `${kind} ${side} ${tier}`).toBeGreaterThan(0);
        }
      }
    }
  }, 120_000);

  it("on the page's own night a scripted hand takes it, looks at it and lays it back: held in the core grip, the skin never deeper than the bar, the grip in within the blend's ticks", () => {
    for (const { kind, core } of CARDS)
      for (const side of HAND_SIDES) {
        const night = startNight({ preset: "night.later", seed: 1987 });
        const world: World = night.engine.world;
        const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
        night.setSource({ name: "scripted", at: (tick: number, w: Readonly<World>) => hands.at(tick, w) });
        night.engine.step(150);
        const thing = world.things.list.find((t) => t.kind === kind && t.where === "table")!;
        expect(thing, kind).toBeDefined();
        hands.add([
          { do: "take", hand: side, thing: thing.id },
          { do: "look", hand: side },
          { do: "wait", seconds: 1 },
          { do: "put", hand: side, at: [side === "right" ? 0.1 : -0.1, 0.22] },
          { do: "rest", hand: side },
        ]);
        let held = 0, blending = 0, deepest = -Infinity, seated = 0;
        const own = gripFor(side, tablePort.shape(world, thing.id)!);
        for (let i = 0; i < 600; i++) {
          night.engine.step(1);
          const h = world.hands[side];
          if (h.holds !== thing.id) continue;
          const m = moreOf(world)[side];
          if (!m.thingInHand) continue;
          held++;
          if (h.gripBlend < 1) blending++;
          // (the engine has it where the core grip holds it, not where a generic one would)
          else if (dist(m.thingInHand.p, own.thingInHand.p) < 0.0005) seated++;
          expect(gripFor(side, tablePort.shape(world, thing.id)!).core, `${kind} ${side} tick ${world.tick}`).toBe(core);
          const curl = shownCurls(h.pinch, h.curl);
          for (let f = 0; f < 5; f++) deepest = Math.max(deepest, fingerDepthInFlat(side, f, curl[f]!, m.thingInHand, tablePort.shape(world, thing.id)!));
        }
        console.log(`${kind} by the scripted ${side} hand, MEASURED: held ${held} ticks in the grip ${core}, ${blending} of them while the grip blends in (bar ${blendTicksMost}), ${seated} at the core grip's own place in the hand; the skin deepest ${(deepest * 1000).toFixed(2)} mm in it (bar ${config.hands.checks.skinDeepMm}); skipped ${hands.skipped.length}`);
        expect(hands.skipped, `${kind} ${side}`).toEqual([]);
        expect(held, `${kind} ${side}`).toBeGreaterThan(100);
        expect(seated, `${kind} ${side}`).toBeGreaterThan(60);
        expect(blending, `${kind} ${side}`).toBeLessThanOrEqual(blendTicksMost);
        expect(deepest * 1000, `${kind} ${side}`).toBeLessThanOrEqual(config.hands.checks.skinDeepMm);
        expect(world.hands[side].holds, `${kind} ${side}`).toBeNull();
        expect(tablePort.shape(world, thing.id)!.where, `${kind} ${side}`).toBe("table");
      }
  }, 120_000);
});

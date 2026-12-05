// B555 (4): Refusal plate placement, bottom clearance (>= 24 px above 720), no-hand/no-held-card cover
// over the scripted night, and focus-plane depth (|distanceM - look.lens.focusM| <= 0.05 m).
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config, look } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { stillInputs, type Ctx, type World } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";
import { playerCardsBox, system as uiSystem } from "../src/ui/system";
import {
  boxOfPlacement,
  eyesView,
  overlaps,
  rectOfBox,
  rectOfPlacement,
  viewRect,
  type Placement,
} from "../src/ui/placer";
import { CHARACTERS, manPose } from "../src/scenes/sal/puppet/api";

const H = 720;
const MIN_BOTTOM_CLEAR_PX = 24;

describe("B555 (4) refusal plate", () => {
  beforeAll(async () => {
    await readTheList();
  });

  it("hangs at focusM, >= 24 px above 720 bottom, and covers no hand, held card, face, or caption over the scripted night", () => {
    const night = startNight({ preset: "hand.whole", seed: config.seed });
    const world = night.engine.world;
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const checked: number[] = [];
    const failures: string[] = [];

    // Sample across the scripted night (every 300 ticks across deal, bet, draw, showdown, next hand).
    const startTick = Math.max(world.tick, 1865);
    for (let target = startTick; target <= startTick + 4500; target += 300) {
      while (world.tick < target) night.engine.step(1);
      // Surface the refusal line via two move_refused happenings (B397 d), stepped directly through ui.
      world.game.happenings = [
        { kind: "move_refused", reason: "not_now" } as any,
        { kind: "move_refused", reason: "not_now" } as any,
      ];
      uiSystem.step(world, { ...stillInputs(world.tick, config), head: world.hands.head }, world.tick, ctx);

      const u = world.ui as {
        refusalLine?: string | null;
        refusalPlace?: Placement | null;
        captions: World["ui"]["captions"];
      };
      if (!u.refusalLine) {
        failures.push(`tick ${world.tick}: refusalLine did not surface`);
        continue;
      }
      checked.push(world.tick);

      const place = u.refusalPlace ?? null;
      if (!place) {
        failures.push(`tick ${world.tick}: refusalPlace missing (not placed by caption placer)`);
        continue;
      }

      // (4)(d): Focus-plane depth within 0.05 m of look.lens.focusM.
      if (Math.abs(place.distanceM - look.lens.focusM) > 0.05) {
        failures.push(
          `tick ${world.tick}: distanceM ${place.distanceM.toFixed(3)} != focusM ${look.lens.focusM.toFixed(3)}`,
        );
      }

      // (4)(b): Wholly inside 1280x720 desktop frame with lower edge >= 24 px above bottom.
      const view = eyesView(world.hands.head, config);
      const rect = rectOfPlacement(view, place);
      const bounds = viewRect(view);
      if (!rect) {
        failures.push(`tick ${world.tick}: refusal plate behind eyes`);
        continue;
      }
      const bottomPx = ((bounds.y1 - rect.y0) / (bounds.y1 - bounds.y0)) * H;
      const clearPx = H - bottomPx;
      if (clearPx < MIN_BOTTOM_CLEAR_PX) {
        failures.push(`tick ${world.tick}: bottom clearance ${clearPx.toFixed(1)} px < ${MIN_BOTTOM_CLEAR_PX} px`);
      }
      if (rect.x0 < bounds.x0 || rect.x1 > bounds.x1 || rect.y1 > bounds.y1) {
        failures.push(`tick ${world.tick}: refusal plate clipped at frame edge`);
      }

      // (4)(c): Covers no man's face, no man's hand, no player hand, no held card, no active caption.
      const drawn = { ...world, tick: world.tick + 1 };
      for (const man of ["Sal", "Vince", "Donnie"] as const) {
        const p = manPose(drawn, man, config);
        const hr = p.headRadius * 1.1;
        const headR = rectOfBox(view, {
          min: [p.head[0] - hr, p.head[1] - hr, p.head[2] - hr],
          max: [p.head[0] + hr, p.head[1] + hr, p.head[2] + hr],
        });
        if (headR && overlaps(rect, headR)) {
          failures.push(`tick ${world.tick}: overlaps ${man}'s face`);
        }
        const limb = 0.027 * (p.headRadius / CHARACTERS[man].build.headTop);
        for (const [side, hp, holds] of [
          ["L", p.handL, p.holdsL],
          ["R", p.handR, p.holdsR],
        ] as const) {
          const r = Math.max(limb, holds === "cards" || holds === "card" ? 0.065 : 0.045);
          const handR = rectOfBox(view, {
            min: [hp[0] - r, hp[1] - r, hp[2] - r],
            max: [hp[0] + r, hp[1] + r, hp[2] + r],
          });
          if (handR && overlaps(rect, handR)) {
            failures.push(`tick ${world.tick}: overlaps ${man}'s hand ${side}`);
          }
        }
      }

      // Player's own hands (wrist + palm/fingers).
      for (const side of ["left", "right"] as const) {
        const h = world.hands[side];
        const wp = h.wrist.p;
        const r = 0.065;
        const handR = rectOfBox(view, {
          min: [wp[0] - r, wp[1] - r, wp[2] - r],
          max: [wp[0] + r, wp[1] + r, wp[2] + r],
        });
        if (handR && overlaps(rect, handR)) {
          failures.push(`tick ${world.tick}: overlaps player ${side} hand`);
        }
      }

      // Player's cards & any held card.
      const cardsBox = playerCardsBox(world);
      if (cardsBox) {
        const cr = rectOfBox(view, cardsBox);
        if (cr && overlaps(rect, cr)) {
          failures.push(`tick ${world.tick}: overlaps player cards`);
        }
      }

      // Active captions.
      for (const cap of u.captions) {
        if (!cap.place) continue;
        const capR = rectOfBox(view, boxOfPlacement(cap.place));
        if (capR && overlaps(rect, capR)) {
          failures.push(`tick ${world.tick}: overlaps caption (${cap.speaker})`);
        }
      }
    }

    expect(checked.length).toBeGreaterThanOrEqual(10);
    expect(failures).toEqual([]);
  });
});

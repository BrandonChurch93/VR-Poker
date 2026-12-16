// VINCE'S HAND ON HIS OWN BOWL AT E4.08 (the lead's B8144 and B8227, Dec 15, 2026).
// The table makes "bowl.Vince" on the first tick of the line and carries it (src/scenes/table/vincebowl.ts);
// src/scenes/vince/bowlhand.ts lays his right arm on it. This reads the real night with the line said in it,
// in both tiers, on every tick: how far the middle of his palm stands from the table's palm point on the bowl,
// how far his wrist goes in a tick, and what his hand does when the game orders a move of his.
// Ticks are counted; nothing waits on wall time.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { vinceBowlInHand, vinceBowlWay } from "../src/scenes/table/vincebowl";
import { BOWL_HAND } from "../src/scenes/vince/bowlhand";
import { readTheList } from "../src/sound/testing/listread";
import { sayLine } from "../src/talk/system";

/** The most the middle of his palm may stand from the bowl's palm point once his hand has come to it, millimetres. */
const ON_MM = 2;
/** The longest step of his wrist in a tick, millimetres (the men's bar). */
const STEP_MM = 60;
/** The ticks of his body's whole step. */
const K = 4;

interface Shown { bowl?: { to: number; inHand: boolean; off: number } }

describe("Vince's right hand is on his bowl from before it is carried until it is given or taken back", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: the line said at tick 600 and at tick 3,400 (his ante comes while he holds it out) of the first night, seed 1987`, async () => {
      await readTheList();
      const seated = await seatThree(tier, true);
      try {
        const vince = seated.men.Vince as unknown as { root: THREE.Object3D; drawAt(world: unknown, tick: number): Shown };
        let hand: THREE.Object3D | null = null;
        vince.root.traverse((o) => { if (!hand && o.name === "hand_R") hand = o; });
        expect(hand).not.toBeNull();
        for (const sayAt of [600, 3400]) {
          const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true } as never);
          const world = night.engine.world as World;
          let said = false, prev: THREE.Vector3 | null = null;
          let onFrom = -1, mostOn = 0, mostStep = 0, inHandTicks = 0, onTicks = 0, gameTicks = 0, offInGame = 0, backOn = -1, lastGame = -1, after = 0, carried = 0;
          let made = -1;
          while (world.tick < sayAt + 720) {
            night.engine.step(1);
            if (world.tick >= sayAt && !said) said = sayLine(world, "E4.08");
            if (world.tick < sayAt) continue;
            const way = vinceBowlWay(world);
            const shown = vince.drawAt(world, world.tick);
            const p = (hand as unknown as THREE.Object3D).getWorldPosition(new THREE.Vector3());
            if (prev) mostStep = Math.max(mostStep, p.distanceTo(prev) * 1000);
            prev = p;
            if (!way) continue;
            if (made < 0) made = way.madeTick;
            const man = world.men.Vince;
            const game = ACTIONS[man.action]?.kind === "game";
            const inHand = vinceBowlInHand(world, world.tick);
            if (!inHand) { if (shown.bowl) after += 1; continue; }
            inHandTicks += 1;
            if (game) {
              gameTicks += 1;
              lastGame = world.tick;
              // His hand is the move's own from the end of the fall: nothing of the bowl's is laid on his arm.
              if (world.tick - man.actionSince >= BOWL_HAND.fallSteps * K) { expect(shown.bowl, `tick ${world.tick}: ${man.action}`).toBeUndefined(); offInGame += 1; }
              continue;
            }
            expect(shown.bowl, `tick ${world.tick}: the table has the bowl in his hand`).toBeDefined();
            const b = shown.bowl!;
            if (b.to >= 1) {
              if (onFrom < 0) onFrom = world.tick;
              if (lastGame >= 0 && backOn < 0) backOn = world.tick;
              onTicks += 1;
              mostOn = Math.max(mostOn, b.off * 1000);
              if (world.tick >= way.fromTick && world.tick <= way.downTick) carried += 1;
            }
          }
          expect(said, "the line was said").toBe(true);
          expect(made, "the table made the bowl").toBeGreaterThan(0);
          // His hand is on it before the table carries it off his edge (its rise is 30 ticks).
          expect(onFrom - made, "ticks from the bowl made to his palm on it").toBeLessThanOrEqual(BOWL_HAND.riseSteps * K);
          expect(carried, "ticks of the carry with his palm on it").toBe(37);
          expect(mostOn, "palm to the bowl's palm point, mm").toBeLessThanOrEqual(ON_MM);
          expect(mostStep, "his wrist's longest step, mm").toBeLessThanOrEqual(STEP_MM);
          if (sayAt === 3400) {
            expect(gameTicks, "ticks of a move of the game while the table has the bowl in his hand").toBeGreaterThan(0);
            expect(offInGame).toBeGreaterThan(0);
            expect(backOn - lastGame, "ticks from the move's end to his palm on the bowl again").toBeLessThanOrEqual(BOWL_HAND.returnSteps * K + 1);
          } else expect(gameTicks).toBe(0);
          console.log(`MEASURED ${tier}, said at ${sayAt}: bowl made ${made}; palm on it from +${onFrom - made}; in his hand ${inHandTicks} ticks, palm on it ${onTicks} of them, at most ${mostOn.toFixed(2)} mm off; wrist's longest step ${mostStep.toFixed(1)} mm; a move of the game ${gameTicks} ticks, hand wholly the move's ${offInGame} of them, on the bowl again +${backOn < 0 ? "-" : backOn - lastGame}; ${after} ticks of the hand going home after`);
        }
      } finally {
        seated.leave();
      }
    }, 600_000);
  }
});

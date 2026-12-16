// VINCE'S HAND ON HIS OWN BOWL AT E4.08 (the lead's B8144 and B8227, Dec 15, 2026).
// The table makes "bowl.Vince" on the first tick of the line and carries it (src/scenes/table/vincebowl.ts);
// src/scenes/vince/bowlhand.ts lays his right arm on it. This reads the real night with the line said in it,
// in both tiers, on every tick: how far the middle of his palm stands from the table's palm point on the bowl,
// how far his wrist goes in a tick, and what his hand does when the game orders a move of his.
// THE TABLE'S cc20ead5 (Dec 15, 2026): the bowl stands 20 ticks at his edge before it rises; a move of the game
// that takes his hand ends the offer (`ended` "game": below the rim in 20 ticks) and the deal's start ends it
// (`ended` "deal"). Two cases: said at 600 (the offer runs its time) and said at 3,400 (his ante ends it in the
// carry). NOT HERE: the night's own route (the talk says it at the shuffle, the deal ends it): on lead/gameplay
// 0fb961bf5 no bowl was made in 30,000 ticks of night.first seed 5, so that case is not read; a case with
// `sayAt: null` reads it where the night says the line.
// Ticks are counted; nothing waits on wall time.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { vinceBowlWay } from "../src/scenes/table/vincebowl";
import { BOWL_HAND, bowlHandOn } from "../src/scenes/vince/bowlhand";
import { readTheList } from "../src/sound/testing/listread";
import { sayLine } from "../src/talk/system";

/** The most the middle of his palm may stand from the bowl's palm point once his hand has come to it, millimetres. */
const ON_MM = 2;
/** The longest step of his wrist in a tick, millimetres (the men's bar). */
const STEP_MM = 60;
/** The ticks of his body's whole step. */
const K = 4;

interface Shown { bowl?: { to: number; inHand: boolean; off: number } }
interface Case { name: string; seed: number; sayAt: number | null; ended: "time" | "deal" | "game" }
const CASES: Case[] = [
  { name: "said at 600", seed: 1987, sayAt: 600, ended: "time" },
  { name: "said at 3,400", seed: 1987, sayAt: 3400, ended: "game" },
];
/** The ticks a night is run for the talk's own E4.08 before the case is called not found. */
const OWN_ROUTE_TICKS = 30000;

describe("Vince's right hand is on his bowl from before it is carried until it is given, taken back, or the game takes his hand", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: the first night, seed 1987: the line said at tick 600 (the offer runs its time) and at tick 3,400 (his ante ends the offer)`, async () => {
      await readTheList();
      const seated = await seatThree(tier, true);
      try {
        const vince = seated.men.Vince as unknown as { root: THREE.Object3D; drawAt(world: unknown, tick: number): Shown };
        let hand: THREE.Object3D | null = null;
        vince.root.traverse((o) => { if (!hand && o.name === "hand_R") hand = o; });
        expect(hand).not.toBeNull();
        for (const c of CASES) {
          const night = startNight({ preset: "night.first", seed: c.seed, mode: "capture", autoplay: true } as never);
          const world = night.engine.world as World;
          let said = false, prev: THREE.Vector3 | null = null;
          let onFrom = -1, mostOn = 0, mostStep = 0, mostStepAt = -1, onHand = 0, onTicks = 0, carry = 0, carried = 0, after = 0, shownLast = -1;
          let made = -1, end = -1;
          const stop = c.sayAt === null ? OWN_ROUTE_TICKS : c.sayAt + 900;
          while (world.tick < stop && (end < 0 || world.tick < end)) {
            night.engine.step(1);
            if (c.sayAt !== null && world.tick >= c.sayAt && !said) said = sayLine(world, "E4.08");
            const way = vinceBowlWay(world);
            if (c.sayAt !== null ? world.tick < c.sayAt : !way && made < 0) continue;
            const shown = vince.drawAt(world, world.tick);
            const p = (hand as unknown as THREE.Object3D).getWorldPosition(new THREE.Vector3());
            if (prev && p.distanceTo(prev) * 1000 > mostStep) { mostStep = p.distanceTo(prev) * 1000; mostStepAt = world.tick; }
            prev = p;
            if (!way) continue;
            if (made < 0) made = way.madeTick;
            // The case is read to 80 ticks past the tick the table has it away, given or let go.
            const over = way.awayTick ?? way.givenTick ?? (!way.held && !way.back && world.tick >= way.letGoTick ? way.letGoTick : null);
            if (end < 0 && over !== null) end = over + 80;
            if (shown.bowl) shownLast = world.tick;
            const man = world.men.Vince;
            const on = bowlHandOn(world, world.tick);
            const inCarry = world.tick >= way.fromTick && world.tick <= way.downTick;
            if (!on) { if (shown.bowl) after += 1; continue; }
            onHand += 1;
            // No move of the game has his hand while it is on the bowl: the table ends the offer on the move's
            // tick (it reads his action a tick after it began; on that one tick his hand is the move's already).
            const game = ACTIONS[man.action]?.kind === "game";
            expect(game && world.tick - man.actionSince > 1, `tick ${world.tick}: ${man.action} with his hand on the bowl`).toBe(false);
            if (game) continue;
            if (inCarry) carry += 1;
            expect(shown.bowl, `tick ${world.tick}: the table has the bowl in his hand`).toBeDefined();
            const b = shown.bowl!;
            if (b.to >= 1) {
              if (onFrom < 0) onFrom = world.tick;
              onTicks += 1;
              mostOn = Math.max(mostOn, b.off * 1000);
              if (inCarry) carried += 1;
            }
          }
          const way = vinceBowlWay(world)!;
          if (c.sayAt !== null) expect(said, "the line was said").toBe(true);
          expect(made, `${c.name}: the table made the bowl`).toBeGreaterThan(0);
          expect(way.ended, `${c.name}: why the offer ended`).toBe(c.ended);
          // His hand is on it before the table lifts it off his edge (it stands 20 ticks, then rises 30).
          expect(onFrom - made, "ticks from the bowl made to his palm on it").toBeLessThanOrEqual(BOWL_HAND.riseSteps * K);
          expect(onFrom, "his palm is on it before it rises").toBeLessThanOrEqual(way.riseTick + K);
          // Every tick of the carry the table gave him, his palm is on it.
          expect(carry, "ticks of the carry").toBeGreaterThan(0);
          expect(carried, "ticks of the carry with his palm on it").toBe(carry);
          if (c.ended !== "game") expect(carry, "the carry ran whole").toBe(37);
          expect(mostOn, "palm to the bowl's palm point, mm").toBeLessThanOrEqual(ON_MM);
          expect(mostStep, `his wrist's longest step, mm (tick ${mostStepAt}, made +${mostStepAt - made})`).toBeLessThanOrEqual(STEP_MM);
          // Off the bowl his hand is home in its fall, and nothing of the bowl's is on his arm after.
          expect(after, "ticks of the fall").toBeLessThanOrEqual(BOWL_HAND.fallSteps * K);
          expect(end, "the offer ended inside the read").toBeGreaterThan(0);
          expect(shownLast, "the last tick the bowl's hand is laid").toBeLessThan(end - 80 + BOWL_HAND.fallSteps * K + 1);
          if (c.ended === "game") {
            // The move of the game has his hand: off the bowl from the tick it starts back, not following it down.
            expect(shownLast - way.restTick, "ticks from the bowl starting back to his hand wholly the move's").toBeLessThanOrEqual(BOWL_HAND.fallSteps * K);
          }
          console.log(`MEASURED ${tier}, ${c.name}, seed ${c.seed}: bowl made ${made}, rises +${way.riseTick - made}; palm on it from +${onFrom - made}; his hand on it ${onHand} ticks, palm at it ${onTicks} of them, at most ${mostOn.toFixed(2)} mm off; carry ${carried} of ${carry} ticks; wrist's longest step ${mostStep.toFixed(1)} mm at +${mostStepAt - made}; ended "${way.ended}" at +${way.restTick - made}, away +${(way.awayTick ?? -1) - made}; the bowl's hand last laid +${shownLast - made}, ${after} ticks of fall`);
        }
      } finally {
        seated.leave();
      }
    }, 900_000);
  }
});

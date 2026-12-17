// PROPOSED (sal2, B10723; the lead owns the approval): the sum of where Sal's head is drawn, as the hands and the
// table read it (world.men.Sal.headDrawn), against his head as drawn on EVERY tick of a roll he breaks: the
// plan of his hand for the roll and its change (./rollbreak.ts), from the game's own `roll_broken` of a night
// by the hands' own push. No tick of the night is written here: the event is the game's, the ticks the plan's.
//
// Why: no row held it. MEASURED seed 5, rough, ABC 85f9888b as it stood: the sum left out the lean of his trunk
// for the roll (headdrawn.ts `slideLean` gave a lean for a slide back alone) and stood up to 216.11 mm from the
// drawn head (asked in steps, the grab) and 227.40 mm as the world has it, 85.38 mm from the let go to the
// action's end. A hand pressed at his head (tests/hands.head-drawn) reads that sum.
//
// The bar is tests/scene.sal.head-slice's own: within 30 mm of the drawn head's middle on every tick. No new number.
import * as THREE from "three";
import { describe, expect, test } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { makeSystems } from "../src/core/systems";
import type { Ctx, FrameInfo, Stage, Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { playerHands } from "../src/hands/player-script";
import { tablePort } from "../src/hands/table-port";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { rollBreakIn, type RollBreak } from "../src/scenes/sal/built/rollbreak";
import { slideBackShare } from "../src/scenes/sal/built/slideback";
import { headBoxOf } from "../src/scenes/sal/built/headsteps.tool";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk as joinSalFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";

/** tests/scene.sal.head-slice.test.ts `WITHIN_M`, in mm. */
const WITHIN_MM = 30;

describe("world.men.Sal.headDrawn stands where his head is drawn while he breaks a roll of the player's (seed 5, by the hands' own push)", () => {
  test.each(["rough", "film"] as const)("%s: on every tick of the plan, from the game's roll_broken, the sum is within 30 mm of the drawn head's middle", async (tier) => {
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    const sal = await builtSal({ standIn: (): never => { throw new Error("a stand-in was asked for"); }, load: () => joinSalFromDisk(tier) })(SAL, stage, ctx);
    await tableSystem.build!(stage, ctx);
    // The middle of his head's drawn skin, in his head's own space (as tests/men.salslideback.test.ts reads it).
    const whole = builtSalState().man! as unknown as BuiltSal;
    const box = headBoxOf(whole);
    whole.root.updateMatrixWorld(true);
    const own = whole.head.root.worldToLocal(new THREE.Vector3(box.middleOwn[0], box.middleOwn[1], box.middleOwn[2]).applyMatrix4(whole.body.head.matrixWorld));
    seatSal(whole, config);
    const { systems } = makeSystems({ playerByHands: true });
    const engine = createEngine({ seed: 5, systems });
    const world = engine.world as World;
    let pushed = false;
    engine.setSource(
      playerHands(config, tablePort, engine.ctx.random, {
        override: (step, view, tries) => {
          if (pushed || tries > 0 || step.what !== "turn" || view.round !== "before_draw" || view.handNumber < 2 || view.toCallStacks !== 0) return undefined;
          pushed = true;
          return { do: "push_stacks", stacks: view.betStacks + 3 };
        },
      }),
    );
    const skin = new THREE.Vector3();
    let T = -1;
    let plan: RollBreak | null = null;
    let first = -1;
    let last = -1;
    let brokenMore = 0;
    let most = { mm: 0, at: 0 };
    let over = 0;
    let ticks = 0;
    let unwritten = 0;
    // The ticks the plan has a share and the look has his shoulders turned at all: the ticks a square can act on.
    let shared = 0;
    let after = 0;
    for (let i = 0; i < 60_000 && !world.game.over; i++) {
      engine.step(1);
      const tick = world.tick;
      // The game's own event, on the tick it is said: every tick from it is drawn and read.
      const said = (world.game.happenings as GameEvent[]).filter((h) => h.kind === "roll_broken").length;
      if (T < 0) {
        if (said === 0) continue;
        T = tick;
      } else brokenMore += said;
      const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed: 5, tier, diagnostic: "none", captions: false };
      sal.draw(world, f);
      tableSystem.draw!(world, f);
      root.updateMatrixWorld(true);
      const now = rollBreakIn(world.things.list as Thing[], tick);
      if (now) {
        plan = now;
        if (first < 0) first = tick;
        last = tick;
      } else if (plan && ++after > 8) break;
      else if (!plan && tick - T > 400) break;
      if (!now) continue;
      ticks++;
      if (slideBackShare(now, tick, world.men.Sal as never) > 0) shared++;
      const sum = (world.men.Sal as unknown as { headDrawn?: { p: number[] } }).headDrawn;
      if (!sum) {
        unwritten++;
        continue;
      }
      skin.copy(own).applyMatrix4(whole.head.root.matrixWorld);
      const off = Math.hypot(sum.p[0]! - skin.x, sum.p[1]! - skin.y, sum.p[2]! - skin.z) * 1000;
      if (off > WITHIN_MM) over++;
      if (off > most.mm) most = { mm: off, at: tick - T };
    }
    console.log(`MEASURED ${tier}, seed 5 by the hands' own push, the game's roll_broken on tick ${T}: the plan's ticks +${first - T} to +${last - T} after it (${ticks} ticks, ${shared} with a share; his action +${plan ? plan.since - T : NaN} to +${plan ? plan.until - T : NaN}); world.men.Sal.headDrawn.p from the middle of his head's drawn skin: at the most ${most.mm.toFixed(2)} mm (+${most.at}), over ${WITHIN_MM} mm on ${over} ticks, not written on ${unwritten}`);
    expect(T, "the game's roll_broken").toBeGreaterThan(0);
    expect(brokenMore, "another roll_broken before the plan ran out").toBe(0);
    expect(plan, "a plan for the roll").not.toBeNull();
    // Every tick of the plan was read: from its first to its last none is missing, and it is the action's whole length at the least.
    expect(ticks).toBe(last - first + 1);
    expect(ticks).toBeGreaterThanOrEqual(plan!.until - plan!.since);
    expect(shared).toBeGreaterThanOrEqual(plan!.until - plan!.since - 1);
    expect(unwritten, "ticks of the plan on which the sum is not written").toBe(0);
    expect(over, `ticks of the plan with the sum over ${WITHIN_MM} mm from the drawn head's middle (the most ${most.mm.toFixed(2)} mm at +${most.at})`).toBe(0);
  }, 600_000);
});

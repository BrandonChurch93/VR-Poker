// PROPOSED (sal2, B10710; the lead owns the approval): the sum of where Sal's head is drawn against the head as
// drawn, on the ticks his hand's plan for the extra he slides back runs (./slideback.ts), by the hands' own push.
//
// Why: tests/men.salslideback.test.ts prints this distance on the same night and holds nothing to it, and no row
// of tests/scene.sal.head-slice, tests/hands.head-drawn or tests/scene.sal.headsum-once has a slide back in its
// ticks. MEASURED seed 1, rough, from his idle (ABC 85f9888b): 1.44 mm at the most as the source stood. With his
// chest squared for the reach in the drawer alone (man.ts `rollSquare` from `slideBackShare`) the sum stood
// 69.41 mm from the drawn head (+39 after the move), over 30 mm on 24 ticks: the drawer held the look's turn of
// his shoulders and the sum (headdrawn.ts) did not.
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
import { slideBackIn, slideBackShare, type SlideBack } from "../src/scenes/sal/built/slideback";
import { headBoxOf } from "../src/scenes/sal/built/headsteps.tool";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk as joinSalFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";

/** tests/scene.sal.head-slice.test.ts `WITHIN_M`, in mm. */
const WITHIN_MM = 30;

describe("world.men.Sal.headDrawn stands where his head is drawn while his hand slides the extra back (seed 1, by the hands' own push)", () => {
  test.each(["rough", "film"] as const)("%s: on every tick of the plan the sum is within 30 mm of the drawn head's middle, and the plan squares his chest on some of them", async (tier) => {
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
    const engine = createEngine({ seed: 1, systems });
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
    let plan: SlideBack | null = null;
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
      if (T < 0) {
        const e = (world.game.happenings as GameEvent[]).find((h) => h.kind === "move" && h.seat === "You" && (h as { stacksSlidBack: number }).stacksSlidBack > 0);
        if (!e) continue;
        T = tick;
      }
      const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed: 1, tier, diagnostic: "none", captions: false };
      sal.draw(world, f);
      tableSystem.draw!(world, f);
      root.updateMatrixWorld(true);
      const now = slideBackIn(world.things.list as Thing[], tick);
      if (now) plan = now;
      else if (plan && ++after > 8) break;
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
    console.log(`MEASURED ${tier}, seed 1 by the hands' own push, the move on tick ${T}: world.men.Sal.headDrawn.p from the middle of his head's drawn skin over the plan's ${ticks} ticks (${shared} with a share): at the most ${most.mm.toFixed(2)} mm (+${most.at}), over ${WITHIN_MM} mm on ${over} ticks, not written on ${unwritten}`);
    expect(T, "the player's push with stacks slid back").toBeGreaterThan(0);
    expect(plan, "a plan for the extra").not.toBeNull();
    expect(ticks).toBeGreaterThan(50);
    expect(shared).toBeGreaterThan(50);
    expect(unwritten, "ticks of the plan on which the sum is not written").toBe(0);
    expect(over, `ticks of the plan with the sum over ${WITHIN_MM} mm from the drawn head's middle (the most ${most.mm.toFixed(2)} mm at +${most.at})`).toBe(0);
  }, 600_000);
});

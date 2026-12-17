// THE PLAYER'S CHANGE IN SAL'S HAND, A STACK ALONE IN ITS PILE (the lead's B9942, Dec 17, 2026: "a red control for
// the lonely fifth stack in column two of change stack.You.16, seed 6, 61.2 vs 60 mm ... no bar changes").
// MEASURED by the table's builder (tests/table.awardride, seed 6, 1:13 AM MT): the roll's change sent on tick
// 68927, in his hand from +221 to +329 of it; two of the player's three stacks land in one pile, the third alone in the
// other, about 86 mm from them; no bone of his right hand within 60 mm of that one on 109 of 109 ticks, 61.2 mm.
// What this reads: the night the engine plays alone (startNight, autoplay), the three men seated as the game seats
// them, his hand drawn on every tick of the grip, each stack where the table draws it. The bar is the table's own
// (60 mm from a bone of his right hand on every tick of the grip) and is not this file's to move.
// Ticks are counted; nothing waits on wall time.
import * as THREE from "three";
import { describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, Vec3 } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { CHANGE_OUT } from "../src/scenes/sal/built/rollbreak";
import { readTheList } from "../src/sound/testing/listread";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";

const SEED = 6;
/** The tick the table breaks the roll and stamps its change (the table's builder writes the change "sent 68927", the tick before). */
const SENT = 68928;
const BAR_M = 0.06;
const mm = (v: number): string => (v * 1000).toFixed(1);

/**
 * The other four as they were before this (MEASURED on the tree before it, the same night, both tiers alike): the
 * two that land in one pile at rest where his hand let them go, and the pot's two with their longest step in a
 * tick on their way from his hand, in mm. Nothing of this file's fit may move them.
 */
const POT_STEP_MM: Readonly<Record<string, string>> = { "stack.You.18": "43.0", "stack.You.19": "42.5" };

describe("the player's change in Sal's hand, one stack alone in its pile (B9942)", () => {
  test.each(["rough", "film"] as const)(`seed ${SEED}, the roll broken on tick ${SENT}: a bone of his right hand within 60 mm of every stack on every tick of its grip (%s)`, async (tier) => {
    await readTheList();
    const seated = await seatThree(tier);
    const off = registerSalHandSteps(seated.men.Sal as never, config);
    try {
      const { engine } = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true } as never);
      const world = engine.world as unknown as { tick: number; things: { list: Thing[] } };
      const sal = seated.men.Sal as unknown as { root: THREE.Object3D; drawAt: (w: unknown, t: number) => unknown };
      const bones: THREE.Object3D[] = [];
      seated.bones.Sal.R.traverse((o) => { if ((o as THREE.Bone).isBone) bones.push(o); });
      const v = new THREE.Vector3();
      const rows = new Map<string, { touch: number; letGo: number; ticks: number; over: number; most: number; bone: string; at: Vec3; lands: Vec3; rest: Vec3 | null; stepMost: number; was: Vec3 | null }>();
      while (world.tick < SENT + 400) {
        engine.step(1);
        if (world.tick < SENT) continue;
        const pieces = world.things.list.filter((t) => t && t.kind === "stack" && t.data?.mvSeat === "Sal" && t.data?.mvKind === CHANGE_OUT && t.data?.mvFirst === SENT);
        if (pieces.length === 0) continue;
        sal.drawAt(world, world.tick);
        sal.root.updateMatrixWorld(true);
        for (const t of pieces) {
          const sm = stepsOnMove(world.things.list as never, t as never);
          if (!sm || sm.alone || world.tick < sm.steps.touch) continue;
          const d = drawnOnMove(world as never, t as never, world.tick) as { p: Vec3 } | null;
          const at = d ? d.p : t.p;
          const had = rows.get(t.id);
          if (had && world.tick > sm.steps.letGo) {
            // After his let go: its step in a tick (the first of them from his hand), and where it comes to rest.
            if (had.was) had.stepMost = Math.max(had.stepMost, Math.hypot(at[0] - had.was[0], at[1] - had.was[1], at[2] - had.was[2]));
            had.was = [at[0], at[1], at[2]];
            had.rest = [at[0], at[1], at[2]];
            continue;
          }
          if (world.tick > sm.steps.letGo) continue;
          let near = Infinity, who = "";
          for (const o of bones) {
            const far = o.getWorldPosition(v).distanceTo(new THREE.Vector3(...at));
            if (far < near) { near = far; who = o.name; }
          }
          const row = had ?? { touch: sm.steps.touch, letGo: sm.steps.letGo, ticks: 0, over: 0, most: 0, bone: "", at: [at[0], at[1], at[2]] as Vec3, lands: [NaN, NaN, NaN] as Vec3, rest: null, stepMost: 0, was: null };
          row.ticks++;
          if (near > BAR_M) row.over++;
          if (near > row.most) { row.most = near; row.bone = who; }
          row.lands = [at[0], at[1], at[2]];
          row.was = [at[0], at[1], at[2]];
          rows.set(t.id, row);
        }
      }
      const all = [...rows.entries()].sort((a, b) => a[0].localeCompare(b[0]));
      for (const [id, r] of all) console.log(`MEASURED ${tier} ${id}: touch +${r.touch - SENT}, let go +${r.letGo - SENT}, ${r.ticks} ticks in the grip, nearest bone most ${mm(r.most)} mm (${r.bone}), over 60 mm on ${r.over}; at the touch ${r.at.map(mm).join(", ")}, at the let go ${r.lands.map(mm).join(", ")}, at rest ${r.rest ? r.rest.map(mm).join(", ") : "-"}, longest step after the let go ${mm(r.stepMost)} mm`);
      expect(all.length, "stacks of that change in his hand").toBe(5);
      // Alone in its pile: no other stack of the change within a stack's width of it, flat, at the touch.
      const alone = all.filter(([id, r]) => all.every(([other, o]) => other === id || Math.hypot(o.at[0] - r.at[0], o.at[2] - r.at[2]) > 0.03));
      expect(alone.map(([id]) => id), "the stack that rides alone in its pile").toEqual(["stack.You.16"]);
      // What his hand sets down before the player (in it to the end of his carry) comes to rest at its place with
      // no step over a thing's step in a tick; the two in one pile at rest where his hand let them go, as before.
      for (const [id, r] of all.filter(([, r]) => r.letGo - r.touch > 8)) {
        expect.soft(r.stepMost, `${id}: its step in a tick after his let go`).toBeLessThanOrEqual(id === "stack.You.16" ? BAR_M : 1e-6);
      }
      // The pot's two go as they went before this.
      for (const [id, step] of Object.entries(POT_STEP_MM)) expect.soft(mm(rows.get(id)?.stepMost ?? NaN), `${id}: its longest step on its way from his hand, as before`).toBe(step);
      for (const [id, r] of all) expect.soft(r.most, `${id}: a bone of his right hand within 60 mm on every tick of its grip (${r.ticks} ticks, over on ${r.over}, ${r.bone})`).toBeLessThanOrEqual(BAR_M);
    } finally {
      off();
      seated.leave();
    }
  }, 900_000);
});

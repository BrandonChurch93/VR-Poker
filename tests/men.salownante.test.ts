// SAL'S OWN ANTE, HIS WRIST HELD TO THE HANDS' BAR (the lead's B9122, Dec 16, 2026: "Keep the 60 mm bar under
// ante's own test. Salfine should measure its own action and the end of the payment, and say what follows; no
// waiving an ante failure there unless the ante regression is retained in its own suite").
//
// The night is the one of tests/men.salfine.test.ts: the gag temper.sal.3, the three men seated from their
// shipped bodies with the hands' givers registered. Sal is drawn on EVERY TICK from the first, and each "ante"
// of his is read by itself, from the tick it begins to its last: his right wrist (hand_R) in the room against
// the tick before. THE BAR is the table's STEPS.stepMostM (60 mm), said here and not tuned toward.
// By ticks, never by seconds. (His CALL of the ante, another action, is read by tests/men.salante.test.ts.)
//
// FOUND Dec 16, 2026 (12:57 PM MT, on lead/gameplay 61dca31919, rough and film): since the talk holds the
// ante's nudge while a man still owes his ante (57a868d941) Sal pays his own ante 160 ticks after his take of the
// fine ends (began 1136, to 1188), and on its tick 1176 (its step 10) his right wrist goes 82.8 mm. That row is
// RED here until the step is mended; it is not waived and not marked as expected.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers } from "../src/core/config";
import type { Vec3, World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { TAKE_ACTION } from "../src/scenes/sal/built/fine";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { STEPS } from "../src/scenes/table/handsteps";
import { presetOfGag } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;
const mm = (m: number): string => (m * 1000).toFixed(1);
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

/** One ante of his, as read: its ticks, its variant, whether it came after his take, the stacks stamped his ante, and his wrist's longest step in it. */
interface Ante {
  since: number;
  until: number;
  variant: number;
  afterTake: boolean;
  /** His stacks stamped as his ante on its last tick. */
  paid: string[];
  wrist: number;
  wristAt: number;
  ticks: number;
}

const read = async (tier: "rough" | "film"): Promise<{ antes: Ante[]; take: { since: number; until: number } | null }> => {
  await readTheList();
  const seated = await seatThree(tier, true);
  try {
    const sal = seated.men.Sal as unknown as BuiltSal;
    const root = sal.root;
    const wrist = (): Vec3 => root.getObjectByName("hand_R")!.getWorldPosition(new THREE.Vector3()).toArray() as Vec3;
    const night = startNight({ preset: presetOfGag("temper.sal.3") });
    const world = night.engine.world as World;
    const antes: Ante[] = [];
    let take: { since: number; until: number } | null = null;
    let now: Ante | null = null;
    let prev: Vec3 | null = null;
    let end = 6000;
    for (let n = 0; world.tick < end; n++) {
      if (n > 0) night.engine.step(1);
      const tick = world.tick;
      const s = world.men.Sal;
      if (!take && s.action === TAKE_ACTION) take = { since: s.actionSince, until: s.actionUntil };
      if (s.action === "ante" && (!now || now.since !== s.actionSince)) {
        now = { since: s.actionSince, until: s.actionUntil, variant: s.variant, afterTake: !!take && s.actionSince >= take.until, paid: [], wrist: 0, wristAt: 0, ticks: 0 };
        antes.push(now);
        // The night is read to the end of his first ante after the take, and no further.
        if (now.afterTake) end = s.actionUntil + 1;
      }
      sal.stepped = false;
      sal.drawAt(world, tick);
      root.updateMatrixWorld(true);
      const at = wrist();
      if (now && s.action === "ante" && s.actionSince === now.since && tick < now.until) {
        if (prev && tick > now.since) {
          const d = far(at, prev);
          if (d > now.wrist) [now.wrist, now.wristAt] = [d, tick];
        }
        now.ticks++;
        now.paid = world.things.list.filter((t) => t && t.kind === "stack" && t.data.mvKind === "ante" && t.data.mvSeat === "Sal").map((t) => t.id);
      }
      prev = at;
    }
    console.log(
      `MEASURED ${tier}, temper.sal.3, Sal's antes read tick by tick: ` +
        antes.map((a) => `since ${a.since} to ${a.until} (variant ${a.variant}${a.afterTake ? ", after his take of the fine" : ""}): ${a.ticks} ticks read, his wrist's longest step ${mm(a.wrist)} mm on tick ${a.wristAt} (its step ${Math.floor((a.wristAt - a.since) / K)}), stamped his ante: ${a.paid.join(", ") || "none"}`).join(" | ") +
        `; his take ${take ? `${take.since} to ${take.until}` : "none"}.`,
    );
    return { antes, take };
  } finally {
    seated.leave();
  }
};

const runs = new Map<string, ReturnType<typeof read>>();
const readOnce = (tier: "rough" | "film"): ReturnType<typeof read> => {
  if (!runs.has(tier)) runs.set(tier, read(tier));
  return runs.get(tier)!;
};

describe("Sal's own ante in the night of the fine (temper.sal.3)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: what follows the take: he pays his own ante once, after the take has ended, and it is read whole`, async () => {
      const { antes, take } = await readOnce(tier);
      expect(take, "his take of the fine").not.toBeNull();
      const after = antes.filter((a) => a.afterTake);
      expect(after.length, "antes of his begun after the take ended").toBe(1);
      const a = after[0]!;
      expect(a.since).toBeGreaterThanOrEqual(take!.until);
      expect(a.ticks, "ticks of it read").toBe(a.until - a.since);
      // One stack of his is stamped his ante: it is the game's own payment, not a second fine.
      expect(a.paid.length, "stacks stamped his ante").toBe(1);
    });

    it(`${tier}: in every ante of his read, his right wrist goes no further than ${mm(STEPS.stepMostM)} mm in one tick`, async () => {
      const { antes } = await readOnce(tier);
      expect(antes.length, "antes of his read: with 0 the row has read nothing").toBeGreaterThan(0);
      for (const a of antes) expect(a.wrist, `his ante since ${a.since} (variant ${a.variant}): his wrist's longest step, metres, on tick ${a.wristAt} (its step ${Math.floor((a.wristAt - a.since) / K)})`).toBeLessThanOrEqual(STEPS.stepMostM);
    });
  }
});

// FOR SAL'S TESTS, in Node: the moments of a laugh of his, found by his pose and not by a tick's number (the
// lead's B2461 (2), Dec 7, 2026: "What changes is how the collar's file finds its two moments: by the pose and not
// by a tick's number. The peak is the tick where the laugh's weight is greatest; the rest after it is the first
// tick after the laugh where the head's yaw is under 2 degrees and the laugh's weight is 0. If no such tick stands
// in the clip, say so and read the row at the clip's last tick with its yaw named.").
//
// WHY: a row that names tick 58 and tick 124 reads whatever the game has him do on those ticks. MEASURED Dec 7 on
// the merge a4a0502c: his laugh under the row D2.10 begins on tick 16 and no longer on tick 4, and on tick 124 his
// head stands 20.1 degrees to his right where it stood 1.2; both rows of tests/scene.sal.collar.browser.test.ts
// then read another pose than the one their bars were written for.
//
// How: the night the page plays (the same preset, seed and row, WITH THE LIST READ so its ticks are the page's),
// stepped in Node with Sal joined from the rough files and drawn by his scene's own `drawAt` on every tick, his
// face drawn smooth. The bones are the same on both tiers, so one reading serves both.
// THE LAUGH'S WEIGHT, as read here:
//  - while his action is the laugh: the angle his chest stands off its turn on the first tick read (his lean in
//    the laugh), degrees. The peak is the FIRST tick on which it is greatest.
//  - after it: the size of the laugh laid over the action he is in (src/scenes/men/laughover.ts, `laidSizeOf`).
//    It is 0 when his action is not the laugh and nothing of the laugh is laid over.
// THE HEAD'S YAW: the turn of sal_head_mount in the room about the upright, degrees; under 0 is toward his right.
// Not a test file itself (no row here); tests/scene.sal.collar.browser.test.ts reads it.
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { laidSizeOf } from "../src/scenes/men/laughover";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

/** The head's yaw stands at rest under this, degrees (B2461 (2)). */
export const REST_YAW_MOST_DEG = 2;
/** The turned head of B2461 (3): its yaw to his right, degrees. */
export const TURNED_YAW_DEG = [15, 25] as const;
/** The rest is looked for on this many ticks after the laugh's last and no further (the row D2.10 ends 100 ticks after it). */
export const AFTER_TICKS = 160;

export interface NightAsk { preset: string; seed: number; line: string }

export interface Moment {
  /** Ticks from the night's start, what the page is stepped by. */
  tick: number;
  action: string;
  actionSince: number;
  clip: string;
  step: number;
  /** The head's yaw in the room, degrees; under 0 is toward his right. */
  yawDeg: number;
  /** The angle his chest stands off its turn on the first tick read, degrees. */
  chestOffDeg: number;
  /** The size of the laugh laid over his action, 0 to 1. */
  laid: number;
}

export interface Moments {
  /** The world's tick at the night's start (a Moment's `tick` is counted from it). */
  start: number;
  /** The laugh's first tick and the first tick after it. */
  laugh: { from: number; to: number };
  /** The first tick of the laugh on which his chest stands furthest off its rest. */
  peak: Moment;
  /** The first tick after the laugh with the head's yaw under REST_YAW_MOST_DEG and nothing of the laugh left; null: no such tick in the ticks read. */
  rest: Moment | null;
  /** The tick after the laugh and before his rest on which his head stands furthest to his right; null: it never stands in TURNED_YAW_DEG there. */
  turned: Moment | null;
  /** The last tick read. */
  last: Moment;
}

const withPublicMen = async <T>(fn: () => Promise<T>): Promise<T> => {
  const prevBody = process.env.FACES_BODY_DIR;
  const prevHead = process.env.FACES_HEAD_DIR;
  process.env.FACES_BODY_DIR = "public/assets/men";
  process.env.FACES_HEAD_DIR = "public/assets/men";
  try {
    return await fn();
  } finally {
    if (prevBody === undefined) delete process.env.FACES_BODY_DIR;
    else process.env.FACES_BODY_DIR = prevBody;
    if (prevHead === undefined) delete process.env.FACES_HEAD_DIR;
    else process.env.FACES_HEAD_DIR = prevHead;
  }
};

/**
 * The night of `ask` from its start, Sal joined from the files of `tier` in public/assets/men and drawn on every
 * tick; `each` is called after each tick's drawing with the ticks stepped from the start (0: the start itself),
 * and the stepping ends when it returns false. The caller disposes of the man.
 */
export const playSal = async (
  ask: Readonly<NightAsk>,
  tier: "film" | "rough",
  each: (n: number, world: World, man: BuiltSal, shown: { now?: { name?: string; step?: number } }) => boolean,
): Promise<BuiltSal> =>
  withPublicMen(async () => {
    const said = (await readTheList()) ? "the list read" : "silent lengths";
    if (said !== "the list read") throw new Error("tests/scene.sal.moments: the list of rows was not read (public/audio/manifest.json and its files): the ticks would not be the page's.");
    const man = await joinFromDisk(tier, { stepped: false });
    seatSal(man, config);
    const night = startNight({ preset: ask.preset, seed: ask.seed, mode: "capture", line: ask.line, captions: false });
    const world = night.engine.world as World;
    for (let n = 0; ; n++) {
      if (n > 0) night.engine.step(1);
      const shown = man.drawAt(world as never, world.tick) as { now?: { name?: string; step?: number } };
      man.root.updateMatrixWorld(true);
      if (!each(n, world, man, shown)) break;
    }
    return man;
  });

const held = new Map<string, Promise<Moments>>();

/** The moments of his first laugh in the night of `ask`. Read once for a process. */
export const momentsOf = (ask: Readonly<NightAsk>): Promise<Moments> => {
  const key = `${ask.preset}|${ask.seed}|${ask.line}`;
  let got = held.get(key);
  if (!got) {
    got = (async (): Promise<Moments> => {
      const q = new THREE.Quaternion();
      const q0 = new THREE.Quaternion();
      const e = new THREE.Euler();
      let from = -1, to = -1, start = 0;
      let peak: Moment | null = null, rest: Moment | null = null, turned: Moment | null = null, last: Moment | null = null;
      const man = await playSal(ask, "rough", (n, world, m, shown) => {
        const chest = m.body.root.getObjectByName("chest")!;
        const mount = m.root.getObjectByName("sal_head_mount")!;
        chest.getWorldQuaternion(q);
        if (n === 0) { q0.copy(q); start = world.tick; }
        const chestOffDeg = (q.angleTo(q0) * 180) / Math.PI;
        mount.getWorldQuaternion(q);
        e.setFromQuaternion(q, "YXZ");
        const s = world.men.Sal;
        const now: Moment = { tick: n, action: s.action, actionSince: s.actionSince, clip: shown.now?.name ?? "-", step: shown.now?.step ?? -1, yawDeg: (e.y * 180) / Math.PI, chestOffDeg, laid: laidSizeOf(m.root) };
        last = now;
        if (from < 0) {
          if (s.action === "laugh") from = n;
          else return n < 2000;
        }
        if (to < 0) {
          if (s.action === "laugh") {
            if (!peak || chestOffDeg > peak.chestOffDeg + 1e-9) peak = now;
            return true;
          }
          to = n;
        }
        if (-now.yawDeg >= TURNED_YAW_DEG[0] && -now.yawDeg <= TURNED_YAW_DEG[1] && (!turned || now.yawDeg < turned.yawDeg - 1e-9)) turned = now;
        if (!rest && now.laid === 0 && Math.abs(now.yawDeg) < REST_YAW_MOST_DEG) rest = now;
        return !rest && n < to + AFTER_TICKS;
      });
      man.dispose();
      if (from < 0 || !peak || !last) throw new Error(`tests/scene.sal.moments: no laugh of Sal's in the first 2,000 ticks of ${key}.`);
      return { start, laugh: { from, to: to < 0 ? (last as Moment).tick + 1 : to }, peak, rest, turned, last };
    })();
    held.set(key, got);
  }
  return got;
};

export const sayMoment = (m: Readonly<Moment>): string =>
  `tick ${m.tick} (${m.action} since ${m.actionSince}, ${m.clip} step ${m.step.toFixed(2)}; head's yaw ${m.yawDeg.toFixed(2)} deg, chest ${m.chestOffDeg.toFixed(2)} deg off its rest, laugh laid over ${m.laid.toFixed(3)})`;

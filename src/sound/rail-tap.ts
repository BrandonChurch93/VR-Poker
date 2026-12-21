import type { ShowcaseConfig } from "../core/config";
import type { Vec3, World } from "../core/world";
import { drummingAt } from "../scenes/donnie/built/drum-cue";
import { HEAD_SUM } from "../scenes/donnie/built/headdrawn";
import { HOME_PERFORMANCE, ownDrawnAt } from "../scenes/donnie/built/played";
import { cashPoseAt } from "../scenes/men/cashplay";
import { actionMarks } from "../scenes/sal/puppet/api";
import { TABLE } from "../scenes/table/layout";

// The two rigid offsets of the home hand, in metres, before the chest's
// yaw and rise. tests/B16330 reads these on both tiers from the bare pose:
// chest to knuckle, then knuckle to drum.ts's underside marker. All steps
// of this one clip have the same arm pose. No mesh or draw history here.
const fingers = [
  { joint: [-.304263, -.107925, -.064951], pad: [-.011278, -.042739, .063634] },
  { joint: [-.325079, -.111891, -.082398], pad: [-.011919, -.049552, .065426] },
] as const;

/** Place an already due knock. Null leaves the existing seat sound alone. */
export function railTapAt(world: Readonly<World>, c: ShowcaseConfig, k: number): Vec3 | null {
  const t = world.tick, s = world.men?.Donnie;
  if (!s || !Number.isSafeInteger(t) || !Number.isSafeInteger(k) || k < 1 ||
      !Array.isArray(world.talk?.speaking) || !Array.isArray(world.things?.list) || !Array.isArray(world.sound?.events) ||
      !c?.clock || k !== Math.round(c.clock.tickHz / c.clock.puppetStepHz) ||
      !Number.isSafeInteger(world.seed) || !Array.isArray(s.carried)) return null;
  try {
    if (!drummingAt(world, t) || (s.gesture && s.gesture.cue <= t && t < s.gesture.until) ||
        cashPoseAt(world, "Donnie", t, k)) return null;
    const marks = actionMarks(world, "Donnie").filter(m => m.mark === "knock");
    const n = marks.findIndex(m => m.tick === t);
    if (n < 0 || marks.length !== 6) return null;
    // A banked swap return, an arm laid over the pose, or a laugh needs
    // more than the home transform. Never substitute the home hand there.
    for (let d: ReturnType<typeof ownDrawnAt> | undefined = ownDrawnAt(s, t, k); d; d = d.from) {
      if (d.name !== HOME_PERFORMANCE || d.arm?.side === "R" ||
          (d.over && d.over.name !== HOME_PERFORMANCE)) return null;
    }
    if (HEAD_SUM.laidAt(world, t, c).laugh > 0) return null;
    const { chest, yaw, riseM } = HEAD_SUM.trunkAt(world, t, c);
    const { joint: [x, y, z], pad: [dx, dy, dz] } = fingers[n % 2];
    const rail = TABLE.feltY + TABLE.railRise;
    const down = chest[1] + riseM + y - (rail + .00135);
    // drum.ts turns the pad outward .09 rad then flexes around the
    // horizontal perpendicular. Its horizontal direction is unchanged
    // by that flex. Project the reached point onto the leather itself.
    const length = Math.hypot(dx, dy, dz);
    if (!(down > -dy && down < length)) return null;
    const scale = Math.sqrt(length * length - down * down) / Math.hypot(dx, dz);
    const turn = yaw + .09;
    const px = chest[0] + x * Math.cos(yaw) + z * Math.sin(yaw) + scale * (dx * Math.cos(turn) + dz * Math.sin(turn));
    const pz = chest[2] + z * Math.cos(yaw) - x * Math.sin(yaw) + scale * (dz * Math.cos(turn) - dx * Math.sin(turn));
    const radius = Math.hypot(px, pz);
    return radius > TABLE.feltRadius && radius <= TABLE.radius ? [px, rail, pz] : null;
  } catch {
    // Incomplete pose history in a partial world is not a rail contact.
    return null;
  }
}

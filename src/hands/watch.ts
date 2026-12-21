// Where a fingertip presses on the left wrist: the watch's own button, and the two press-and-hold items
// of the open help card. The two items are NOT numbers of this folder: they are read from where the
// page draws them (src/ui/help.ts, helpOnWrist), so what is pressed is what is seen. The left wrist's
// frame is the same in both folders: +y out of the back of the wrist, -z toward the fingers.
import type { ShowcaseConfig } from "../core/config";
import type { Pose, Vec3 } from "../core/world";
import { helpOnWrist } from "../ui/help";
import { handsTuning as T } from "./tuning";
import { watchButton } from "./watch-seat";

export type WatchItem = "watch" | "seat" | "leave";
export interface WatchSpot {
  /** The middle of the spot, in the left wrist's frame. */
  at: Vec3;
  /** Half its size along the wrist's x and z (0: a point). */
  halfX: number;
  halfZ: number;
}

/**
 * The three spots in the left wrist's frame. The watch's own button follows the watch's seat (watch-seat.ts), which
 * rides the sleeve's bone: give the left wrist's pose of the frame, or the sleeve is taken as straight.
 */
export const watchSpots = (c: ShowcaseConfig, leftWrist?: Pose): Record<WatchItem, WatchSpot> => {
  const help = helpOnWrist(c);
  // the card's own right is the wrist's -z and its up is the wrist's -x (help.right, help.up)
  const item = (s: { at: Vec3; halfRightM: number; halfUpM: number }): WatchSpot => ({
    at: [s.at[0], s.at[1], s.at[2]],
    halfX: Math.abs(help.up[0]) * s.halfUpM + Math.abs(help.right[0]) * s.halfRightM,
    halfZ: Math.abs(help.up[2]) * s.halfUpM + Math.abs(help.right[2]) * s.halfRightM,
  });
  const button = watchButton(leftWrist, c).at;
  return { watch: { at: [button[0], button[1], button[2]], halfX: 0, halfZ: 0 }, seat: item(help.spots.setSeat), leave: item(help.spots.leave) };
};

/** How far a fingertip (in the left wrist's frame) is from a spot: 0 anywhere on the drawn item. */
export const farFromSpot = (tip: Vec3, spot: WatchSpot): number =>
  Math.hypot(Math.max(0, Math.abs(tip[0] - spot.at[0]) - spot.halfX), tip[1] - spot.at[1], Math.max(0, Math.abs(tip[2] - spot.at[2]) - spot.halfZ));

/** What a fingertip (in the left wrist's frame) presses: the nearest spot within reach; the help's two items only while it is open. `leftWrist`: the wrist's pose of the frame, so the button stands on the watch. */
export const touchedSpot = (c: ShowcaseConfig, tip: Vec3, helpOpen: boolean, leftWrist?: Pose, dialTip = tip): WatchItem | null => {
  const spots = watchSpots(c, leftWrist);
  let best: WatchItem | null = null;
  let least: number = T.watchTouchM;
  for (const name of ["watch", "seat", "leave"] as const) {
    if (name !== "watch" && !helpOpen) continue;
    // The dial rides the presented forearm; the help sheet stays on the game wrist.
    const far = farFromSpot(name === "watch" ? dialTip : tip, spots[name]);
    if (far <= least && (best === null || far < least)) {
      best = name;
      least = far;
    }
  }
  return best;
};

/** Normalized press-and-hold progress in [0, 1] for a held watch item ("seat" or "leave"); 0 otherwise. */
export const watchHoldProgress = (
  watch: { up: boolean; touching: string | null; touchingSince: number },
  tick: number,
  tickHz: number,
): number => {
  if (!watch.up || watch.touching === null || watch.touching === "watch") return 0;
  if (!Number.isFinite(tick) || !Number.isFinite(watch.touchingSince) || !Number.isFinite(tickHz) || tickHz <= 0) return 0;
  const holdTicks = Math.max(1, Math.round(T.watchHoldSeconds * tickHz));
  const raw = (tick - watch.touchingSince) / holdTicks;
  return raw <= 0 ? 0 : raw >= 1 ? 1 : raw;
};

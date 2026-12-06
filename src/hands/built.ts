// THE BUILT CLAY HANDS IN THE GAME. The hands unit ships its two sculpted hands as files
// (public/models/hands/{left,right}-hand.{film,rough}.glb) and its one poser (./clay-pose.ts). This loads the two
// files of the tier and poses them with the unit's own poser from world.hands on every draw. It was first written
// on the whole-game join (Dec 4, 2026; kit/notes/whole_game_join.md) beside the stand-in balls of ./draw.ts, which
// it hid; those balls are no longer built in a browser (B441): where a file does not load the build FAILS, by name,
// and nothing is drawn in the hands' place. With no browser (a test) there is nothing to load and null comes back.
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config, type ShowcaseConfig } from "../core/config";
import { HAND_SIDES, type FiveFingers, type FrameInfo, type HandSide, type Pose, type Stage, type Vec3, type World } from "../core/world";
import { captureClayHandRest, disposeClayHandRig, poseClayHand, showClayWatch, type ClayHandRig } from "./clay-pose";
import { clamp01 } from "./math";
import { REACH } from "./reach";
import { SLEEVE_SHUTTER, sleeveSampleShare, type ArmPose } from "./sleeve";
import { pageWatchDrawn } from "./watch-seat";

export interface BuiltHands {
  /** Poses both hands from the world; the frame, if given, names the wrists of the ticks before (the sleeve's ease). */
  draw(world: Readonly<World>, frame?: Partial<Pick<FrameInfo, "wristsBefore" | "shutter" | "tier">>): void;
  dispose(): void;
}

export const builtHandFile = (base: string, side: HandSide, tier: Stage["tier"]): string => `${base}models/hands/${side}-hand.${tier === "film" ? "film" : "rough"}.glb`;

/**
 * What the unit's poser is given for one built hand, read from the world: the wrist, the pinch, the five curls, and
 * `around`, the thumb's way round a thing held across the palm (state.ts; not 0 only while a whole-hand grip holds its
 * thing). `around` is passed on as the hands' own drawing of the bones does (draw.ts), so the clay thumb closes where
 * the grip was worked out (the lead, 4:22 PM MT, Dec 4, 2026). No browser needed: tests/join.hands.test.ts reads it.
 */
/**
 * How far the player's head stands from its place over the seat, for the shoulders that go with it (./reach.ts); null
 * off that flag, and where the world gives no head.
 */
export const headLean = (world: Readonly<World>, c: ShowcaseConfig = config): Vec3 | null => {
  const p = world.hands?.head?.p;
  if (!REACH.on || !p || p.length !== 3 || !p.every(Number.isFinite)) return null;
  return [p[0], p[1] - c.seat.eyeHeightM, p[2] - (c.seat.tableDiameterM / 2 + 0.3)];
};

export const builtHandPose = (world: Readonly<World>, side: HandSide): { wrist: Pose; pinch: number; curl: FiveFingers; around: number } => {
  const hand = world.hands[side];
  const curl: FiveFingers = [clamp01(hand?.curl?.[0] ?? 0), clamp01(hand?.curl?.[1] ?? 0), clamp01(hand?.curl?.[2] ?? 0), clamp01(hand?.curl?.[3] ?? 0), clamp01(hand?.curl?.[4] ?? 0)];
  const around = world.hands.more?.[side]?.around;
  return { wrist: hand?.wrist, pinch: clamp01(hand?.pinch ?? 0), curl, around: typeof around === "number" && Number.isFinite(around) ? clamp01(around) : 0 };
};

/**
 * Loads both built hands under the stage's root. With no browser (a test) there is nothing to load: null. In a
 * browser a file that does not load is an error thrown by name: no stand-in is drawn in the hands' place.
 * `load` is the loader's own call, named so that a test can stand in for the network.
 */
export const loadBuiltHands = async (
  stage: Stage,
  load: (url: string) => Promise<{ scene: ClayHandRig["root"] }> = (url) => new GLTFLoader().loadAsync(url),
): Promise<BuiltHands | null> => {
  if (typeof window === "undefined") return null;
  const base = ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/").replace(/\/?$/, "/");
  const scenes = await Promise.all(
    HAND_SIDES.map(async (side) => {
      const url = builtHandFile(base, side, stage.tier);
      try {
        const file = await load(url);
        file.scene.name = `hands.built.${side}`;
        return file.scene;
      } catch (cause) {
        throw new Error(`hands: the built ${side} hand did not load (${url}): ${cause instanceof Error ? cause.message : String(cause)}. No stand-in is drawn for it.`);
      }
    }),
  );
  const rigs = Object.fromEntries(HAND_SIDES.map((side, i) => [side, captureClayHandRest(scenes[i]!)])) as Record<HandSide, ClayHandRig>;
  stage.root.add(rigs.left.root, rigs.right.root);
  let disposed = false;
  return {
    draw(world, frame) {
      if (disposed) return;
      const lean = headLean(world);
      // the sleeve's end thins by the samples' coverage: each sample of the frame's tier moves the pattern on by its
      // own share (sleeve.ts, sleeveSampleShare; ruling B866). 0 with one sample, and where no frame is named.
      SLEEVE_SHUTTER.value = sleeveSampleShare(frame?.shutter ?? 0, (frame?.tier && config.tiers[frame.tier]?.samples) || 1);
      for (const side of HAND_SIDES) {
        const g = builtHandPose(world, side);
        // no forearm is given: the poser aims the sleeve at the elbow (./sleeve.ts), on the mean line of this tick
        // and the ticks before it that the frame names (SLEEVE.easeTicks)
        // on the reach's flag (./reach.ts) the wrist carries the head's lean, and the shoulders go with the head
        const wrist: ArmPose = lean && g.wrist ? { ...g.wrist, lean } : g.wrist;
        poseClayHand(rigs[side], side, wrist, g.pinch, g.curl, g.around, undefined, frame?.wristsBefore?.map((at): ArmPose => (lean ? { ...at[side], lean } : at[side])));
      }
      // one watch only (ruling B561, 3): the hand's own case and face are not drawn while the page draws its watch
      showClayWatch(rigs.left, !pageWatchDrawn(world));
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      disposeClayHandRig(rigs.left);
      disposeClayHandRig(rigs.right);
    },
  };
};

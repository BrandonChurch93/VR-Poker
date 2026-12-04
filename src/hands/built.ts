// THE BUILT CLAY HANDS IN THE GAME (the whole-game join, Dec 4, 2026; kit/notes/whole_game_join.md).
// The hands unit ships its two sculpted hands as files (public/models/hands/{left,right}-hand.{film,rough}.glb)
// and its one poser (./clay-pose.ts), but the game's own drawer (./draw.ts) still drew the stand-in balls and
// sticks: nothing in the page loaded the files. This is the least that draws them: load the two files of the
// tier, pose them with the unit's own poser from world.hands on every draw, and hide the stand-in groups.
// Where a file is missing or does not load, nothing changes and the stand-ins draw exactly as before.
// In a browser only (as src/scenes/table/draw.ts does it): a test with no browser keeps the stand-ins.
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HAND_SIDES, type FiveFingers, type HandSide, type Stage, type World } from "../core/world";
import { captureClayHandRest, disposeClayHandRig, poseClayHand, type ClayHandRig } from "./clay-pose";
import { clamp01 } from "./math";

export interface BuiltHands {
  draw(world: Readonly<World>): void;
  dispose(): void;
}

/** The names of the stand-in groups of ./draw.ts, hidden while the built hands draw. */
const STAND_IN_GROUPS: readonly string[] = HAND_SIDES.map((side) => `hands.${side}-hand`);

export const builtHandFile = (base: string, side: HandSide, tier: Stage["tier"]): string => `${base}models/hands/${side}-hand.${tier === "film" ? "film" : "rough"}.glb`;

/** Loads both built hands under the stage's root, or gives null (no browser, or a file that did not load). */
export const loadBuiltHands = async (stage: Stage): Promise<BuiltHands | null> => {
  if (typeof window === "undefined") return null;
  const base = ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/").replace(/\/?$/, "/");
  const loader = new GLTFLoader();
  let rigs: Record<HandSide, ClayHandRig>;
  try {
    const [left, right] = await Promise.all(HAND_SIDES.map((side) => loader.loadAsync(builtHandFile(base, side, stage.tier))));
    left.scene.name = "hands.built.left";
    right.scene.name = "hands.built.right";
    rigs = { left: captureClayHandRest(left.scene), right: captureClayHandRest(right.scene) };
  } catch {
    return null;
  }
  stage.root.add(rigs.left.root, rigs.right.root);
  const hidden = stage.root.children.filter((c) => STAND_IN_GROUPS.includes(c.name));
  for (const group of hidden) group.visible = false;
  let disposed = false;
  return {
    draw(world) {
      if (disposed) return;
      for (const side of HAND_SIDES) {
        const hand = world.hands[side];
        const curl: FiveFingers = [clamp01(hand?.curl?.[0] ?? 0), clamp01(hand?.curl?.[1] ?? 0), clamp01(hand?.curl?.[2] ?? 0), clamp01(hand?.curl?.[3] ?? 0), clamp01(hand?.curl?.[4] ?? 0)];
        poseClayHand(rigs[side], side, hand?.wrist, clamp01(hand?.pinch ?? 0), curl);
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const group of hidden) group.visible = true;
      disposeClayHandRig(rigs.left);
      disposeClayHandRig(rigs.right);
    },
  };
};

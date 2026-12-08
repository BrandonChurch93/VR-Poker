// THE BUILT CLAY HANDS IN THE GAME. The hands unit ships its two sculpted hands as files
// (public/models/hands/{left,right}-hand.{film,rough}.glb) and its one poser (./clay-pose.ts). This loads the two
// files of the tier and poses them with the unit's own poser from world.hands on every draw. It was first written
// on the whole-game join (Dec 4, 2026; kit/notes/whole_game_join.md) beside the stand-in balls of ./draw.ts, which
// it hid; those balls are no longer built in a browser (B441): where a file does not load the build FAILS, by name,
// and nothing is drawn in the hands' place. With no browser (a test) there is nothing to load and null comes back.
import { LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace, TextureLoader, type Texture } from "three";
import { loadGlb } from "../core/prefetch";
import { config, type ShowcaseConfig } from "../core/config";
import { HAND_SIDES, type FiveFingers, type FrameInfo, type HandSide, type Pose, type Stage, type Vec3, type World } from "../core/world";
import { captureClayHandRest, disposeClayHandRig, poseClayHand, showClayWatch, type ClayHandRig } from "./clay-pose";
import { clamp01 } from "./math";
import { REACH } from "./reach";
import { SLEEVE_SHUTTER, SLEEVE_TILE, SLEEVE_TILE_FILM, sleeveSampleShare, type ArmPose, type SleeveHead, type SleeveTileOf } from "./sleeve";
import { pageWatchDrawn } from "./watch-seat";

export interface BuiltHands {
  /** Poses both hands from the world; the frame, if given, names the wrists of the ticks before (the sleeve's ease). */
  /** `heads`: the men's heads as drawn on this tick (the port's headsDrawn), which the sleeves go round (./sleeve.ts, clearOfHeads). */
  draw(world: Readonly<World>, frame?: Partial<Pick<FrameInfo, "wristsBefore" | "shutter" | "tier">>, heads?: readonly SleeveHead[]): void;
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
 * ONE SET OF SHEETS FOR BOTH HANDS (ruling B1043, 3). The rough tier's two files each carry the same sheets (colour,
 * normal, rough/metal and the two of the shine: the same bytes, held by tests/hands.sheets.test.ts), and a card sent
 * both held six pictures of 5.00 MB where three do. Before anything is drawn, each picture of `to` that `from` has
 * under the same material's name, in the same slot, by the same picture's name and size and with the same settings,
 * is dropped, and `from`'s is used in its place. A picture with no name, or one that differs in any of these, stays.
 * Returns how many were shared. The rough tier only: the film files' pictures are not the same bytes.
 */
export const shareHandSheets = (from: ClayHandRig["root"], to: ClayHandRig["root"]): number => {
  type Tex = { isTexture?: boolean; name?: string; image?: { width?: number; height?: number; close?: () => void } | null; dispose?: () => void } & Record<string, unknown>;
  type Mat = Record<string, unknown> & { name?: string };
  const SETTINGS = ["flipY", "colorSpace", "wrapS", "wrapT", "magFilter", "minFilter", "channel", "generateMipmaps", "premultiplyAlpha", "format", "type", "anisotropy"];
  const pair = (v: unknown): string => { const o = v as { x?: number; y?: number } | undefined; return o ? `${o.x},${o.y}` : ""; };
  const isTex = (v: unknown): v is Tex => !!v && typeof v === "object" && (v as Tex).isTexture === true;
  const materialsOf = (root: ClayHandRig["root"]): Mat[] => {
    const out = new Set<Mat>();
    root.traverse((o) => { const m = (o as { material?: unknown }).material; for (const one of Array.isArray(m) ? m : m ? [m] : []) out.add(one as Mat); });
    return [...out];
  };
  const have = new Map<string, Mat>();
  for (const m of materialsOf(from)) if (m.name && !have.has(m.name)) have.set(m.name, m);
  const mine = materialsOf(to);
  const dropped = new Set<Tex>();
  let shared = 0;
  for (const m of mine) {
    const theirs = m.name ? have.get(m.name) : undefined;
    if (!theirs) continue;
    for (const slot of Object.keys(m)) {
      const a = m[slot], b = theirs[slot];
      if (!isTex(a) || !isTex(b) || a === b || !a.name || a.name !== b.name) continue;
      if (!a.image || !b.image || a.image.width !== b.image.width || a.image.height !== b.image.height) continue;
      if (SETTINGS.some((k) => a[k] !== b[k]) || pair(a.offset) !== pair(b.offset) || pair(a.repeat) !== pair(b.repeat) || a.rotation !== b.rotation) continue;
      m[slot] = b;
      dropped.add(a);
      shared++;
    }
  }
  // a dropped picture still held by another slot of `to` is kept; the rest are let go before the card ever sees them
  for (const m of mine) for (const v of Object.values(m)) if (isTex(v)) dropped.delete(v);
  for (const t of dropped) { t.dispose?.(); t.image?.close?.(); }
  return shared;
};

/**
 * A trial (sleeve.ts, SLEEVE_TILE): the rough tier's tile of plain denim, set up to tile both ways and to be read as
 * the sheet's colour picture is (rows from the top, sRGB, smaller copies made). A tile that does not load is an error
 * thrown by name, as a hand's file is.
 */
const loadSleeveTile = async (base: string, load: (url: string) => Promise<Texture>, of: SleeveTileOf, tier: string): Promise<Texture> => {
  const url = `${base}${of.file}`;
  let tile: Texture;
  try {
    tile = await load(url);
  } catch (cause) {
    throw new Error(`hands: the ${tier} sleeve's tile did not load (${url}): ${cause instanceof Error ? cause.message : String(cause)}. No stand-in is drawn for it.`);
  }
  tile.name = `hands.sleeve-tile.${tier}`;
  tile.flipY = false;
  tile.wrapS = tile.wrapT = RepeatWrapping;
  tile.colorSpace = SRGBColorSpace;
  tile.generateMipmaps = true;
  tile.minFilter = LinearMipmapLinearFilter;
  tile.magFilter = LinearFilter;
  tile.needsUpdate = true;
  return tile;
};

/**
 * Loads both built hands under the stage's root. With no browser (a test) there is nothing to load: null. In a
 * browser a file that does not load is an error thrown by name: no stand-in is drawn in the hands' place.
 * `load` is the loader's own call, named so that a test can stand in for the network.
 */
export const loadBuiltHands = async (
  stage: Stage,
  load: (url: string) => Promise<{ scene: ClayHandRig["root"] }> = (url) => loadGlb(url),
  loadTile?: (url: string) => Promise<Texture>,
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
  // the rough tier: one set of sheets on the card for both hands (ruling B1043, 3), before the first draw
  if (stage.tier !== "film") shareHandSheets(scenes[HAND_SIDES.indexOf("left")]!, scenes[HAND_SIDES.indexOf("right")]!);
  // a trial (sleeve.ts, SLEEVE_TILE): the rough tier's one tile of plain denim, one picture on the card for both hands
  // (a picture is decoded by the page: where a test stands in for the network with `load` alone and there is no page
  // to decode one, no tile is asked for and the sleeve is the sheet's; a test of the tile hands in `loadTile`)
  const tileLoader = loadTile ?? (typeof document !== "undefined" ? (url: string) => new TextureLoader().loadAsync(url) : undefined);
  // (the film tier has a tile of its own, of its own cloth's plain rows: sleeve.ts, SLEEVE_TILE_FILM)
  const sleeveTileOf: SleeveTileOf = stage.tier === "film" ? SLEEVE_TILE_FILM : SLEEVE_TILE;
  const sleeveTile = tileLoader ? await loadSleeveTile(base, tileLoader, sleeveTileOf, stage.tier === "film" ? "film" : "rough") : undefined;
  const rigs = Object.fromEntries(HAND_SIDES.map((side, i) => [side, captureClayHandRest(scenes[i]!, sleeveTile ? { sleeveTile, sleeveTileOf } : {})])) as Record<HandSide, ClayHandRig>;
  stage.root.add(rigs.left.root, rigs.right.root);
  let disposed = false;
  return {
    draw(world, frame, heads) {
      if (disposed) return;
      const round = heads && heads.length > 0 ? heads : undefined;
      const lean = headLean(world);
      // the sleeve's end thins by the samples' coverage: each sample of the frame's tier moves the pattern on by its
      // own share (sleeve.ts, sleeveSampleShare; ruling B866). 0 with one sample, and where no frame is named.
      SLEEVE_SHUTTER.value = sleeveSampleShare(frame?.shutter ?? 0, (frame?.tier && config.tiers[frame.tier]?.samples) || 1);
      for (const side of HAND_SIDES) {
        const g = builtHandPose(world, side);
        // no forearm is given: the poser aims the sleeve at the elbow (./sleeve.ts), on the mean line of this tick
        // and the ticks before it that the frame names (SLEEVE.easeTicks)
        // on the reach's flag (./reach.ts) the wrist carries the head's lean, and the shoulders go with the head
        // and the men's heads as drawn, which the sleeve goes round: this tick's heads for the wrists before too
        const carried = (at: Pose): ArmPose => (lean || round ? { ...at, ...(lean ? { lean } : {}), ...(round ? { heads: round } : {}) } : at);
        const wrist: ArmPose = g.wrist ? carried(g.wrist) : g.wrist;
        poseClayHand(rigs[side], side, wrist, g.pinch, g.curl, g.around, undefined, frame?.wristsBefore?.map((at): ArmPose => carried(at[side])));
      }
      // one watch only (ruling B561, 3): the hand's own case and face are not drawn while the page draws its watch
      showClayWatch(rigs.left, !pageWatchDrawn(world));
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      disposeClayHandRig(rigs.left);
      disposeClayHandRig(rigs.right);
      sleeveTile?.dispose();
    },
  };
};

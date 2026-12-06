// On the rough tier a man's head and his two eyeballs draw nothing into the lamp's shadow picture (the lead's
// rulings B1045 (2), B1067 (2) and B1078 (1), Dec 5, 2026). Written by the table's packer, who counted the frame.
//
// Why: the lamp hangs over the table's middle and the men sit round it, so a head's shadow from the lamp falls on
// the man's own chest and lap and behind him, not on what the seat sees lit. MEASURED on the rough tier of the
// join 62613079, hand.whole from the seat (room.v1), every 10th frame (343 frames) at 1280 by 720, the heads and
// eyeballs out of the pass against in, in the same page: the same bytes on every frame (on 223 of the 343 Sal's
// cigar was out as well for the reading; the 120 others, frames 260 and 930 among them, were read with all else
// as it was). At 3840 by 2160 the same bytes on the 12 frames read (0, 10, 260, 1109, 1190, 2200, 2210, 2220,
// 2221, 2790, 2800, 3079) and on hand.before-draw 33. The pass loses 1 draw and 8,081 triangles a frame (Sal's
// head, in it on every frame), and 2 draws and 21,061 triangles on the frames where Vince's head is in it too
// (1190, 2200 to 2220, 2790, 2800 of those counted); Donnie's head and the eyeballs were in it on no frame read.
// The readings and their tools: pipeline/look/bench/table_pack/B1067.md on agent/table-pack.
//
// What stays: the thing a head's file carries for the mouth (Sal's `cigar`, Vince's `toothpick`) and Donnie's
// `mouth` keep what their file and their loader say. Sal's cigar must cast: MEASURED on hand.whole frame 260,
// with the cigar out too, 406 pixels of 1280 by 720 change (largest step 88 of 255).
//
// How: the mark the men's loaders already read. Each of src/scenes/<man>/built/load.ts sets
// `mesh.castShadow = mesh.userData.castShadow !== false`; this sets `userData.castShadow = false` (and
// `castShadow = false`) on the shapes named below, in the head's own loaded scene, before it is hung on the body.
//
// The film tier is not touched: there each man's own top light casts too (src/world/lights.ts) and the heads'
// shadows are seen (MEASURED on film, hand.before-draw 33 at 1280 by 720: 53,922 pixels change with them out).
//
// Back in for a measure: ?headsCast=1 on the page, or VITE_HEADS_CAST=1 when the page is built.
import type * as THREE from "three";

const asked = (query: string, env: string): string | null => {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location?.search ?? "").get(query) ?? (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.[env] ?? null;
};

/** True: the rough heads cast as their files say (for a measure). */
export const HEADS_CAST = asked("headsCast", "VITE_HEADS_CAST") === "1";

/** The shapes of a head's file that leave the lamp's pass on rough: the head and the eyeballs (a file may cut an eyeball in parts: `eyeball_L_1`). */
export const isHeadOrEye = (name: string): boolean => name === "head" || /^eyeball_[LR](_\d+)?$/.test(name);

/**
 * Marks the head and the eyeballs of a head's loaded scene as casting nothing, for the rough tier; any other tier
 * and `cast: true` change nothing. Gives the names it marked.
 */
export const roughHeadCastsNone = (headScene: THREE.Object3D, tier: string, cast: boolean = HEADS_CAST): string[] => {
  const marked: string[] = [];
  if (tier !== "rough" || cast) return marked;
  headScene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !isHeadOrEye(mesh.name)) return;
    mesh.castShadow = false;
    mesh.userData.castShadow = false;
    marked.push(mesh.name);
  });
  return marked;
};

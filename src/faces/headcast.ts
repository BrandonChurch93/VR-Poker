// On the rough tier a man's head and his two eyeballs draw nothing into the lamp's shadow picture (the lead's
// rulings B1045 (2), B1067 (2) and B1078 (1), Dec 5, 2026; B1765 (1), Dec 6, 2026: they stay out for now, and
// this file says what that saves and what it loses). Written by the table's packer, who counted the frame.
//
// The numbers below are MEASURED on the rough tier of a06ad906 (Brandon's heads, the heads' merge 20), hand.whole
// from the seat (room.v1) at 1280 by 720, the heads and eyeballs out of the pass against in, in the same page,
// on 190 of the 343 frames that every 10th frame gives (0 to 980, 1710 to 2610); 153 are not read yet.
//
// What it saves: 1 draw and 11,646 triangles a frame in the lamp's pass (Sal's head, in it on every frame read);
// 2 draws and 24,292 triangles at frame 2220; 3 draws and 12,566 triangles at frame 970.
//
// What it loses: Sal's own head's shadow on his face, his hands and his body's front while he leans over the
// table, frames 921 to 979 of hand.whole (920 and 980 are the same bytes both ways; the frames between the tens
// are not read). The pixels that differ of 921,600, and the largest step of 255 on a channel: frame 930 106 and
// 6; 940 131 and 7; 950 398 and 12; 960 678 and 13; 970 505 and 18. And on two fingers of his right hand at
// frame 2280: 12 px, 11. At each of the six, Sal's head alone moves them: his eyeballs, Vince's head and
// Donnie's head change no pixel. The other 184 frames read are the same bytes both ways. The loss is pinned by
// a row of tests/table.far.browser.test.ts (B1765 (2), B1943 (2)), so that it cannot grow unseen.
//
// The same eight frames on other trees, MEASURED by that row (the 343 frames are read on none of them):
// main's tip aa7af350 as a06ad906 above. 83d52402 (batch (a)): 930 106 and 7; 940 132 and 8; 950 409 and 12;
// 960 678 and 14; 970 504 and 19; 2280 12 and 11. 81685149 (the scratch after (a), the faces' merges 29 to 31
// in it): all eight the same bytes both ways, with 1 draw more in the pass at each. What moved them between
// the trees is not traced, and whether another frame of 81685149 shows a loss is not read.
//
// Before, on the heads of the join 62613079 (not Brandon's), the same reading gave the same bytes on all 343
// frames; that is why the heads went out (the lamp hangs over the table's middle and the men sit round it).
// The readings and their tools: pipeline/look/bench/table_pack/B1067.md on agent/table-pack.
//
// What stays: the thing a head's file carries for the mouth (Sal's `cigar`, Vince's `toothpick`) and Donnie's
// `mouth` keep what their file and their loader say. Sal's cigar must cast: MEASURED on the join 62613079,
// hand.whole frame 260, with the cigar out too, 406 pixels of 1280 by 720 change (largest step 88 of 255).
//
// How: the mark the men's loaders already read. Each of src/scenes/<man>/built/load.ts sets
// `mesh.castShadow = mesh.userData.castShadow !== false`; this sets `userData.castShadow = false` (and
// `castShadow = false`) on the shapes named below, in the head's own loaded scene, before it is hung on the body.
//
// The film tier is not touched: there each man's own top light casts too (src/world/lights.ts) and the heads'
// shadows are seen (MEASURED on film on the join 62613079, hand.before-draw 33 at 1280 by 720: 53,922 pixels
// change with them out).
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

// On the rough tier a man's head and his two eyeballs draw nothing into the lamp's shadow picture (the lead's
// rulings B1045 (2), B1067 (2) and B1078 (1), Dec 5, 2026; B1765 (1), B1969 and B2032 (1), Dec 6, 2026: they
// stay out, and this file says what that saves and what it loses). Written by the table's packer, who counted
// the frame.
//
// MEASURED on the rough tier of 81685149 (the join's scratch after batch (a): Brandon's heads with the faces'
// merges 29 to 31), hand.whole from the seat (room.v1) at 1280 by 720, every tenth frame 0 to 3420, the five
// shapes that would cast (Sal's head and his two eyeballs, Vince's head, Donnie's head) out of the pass
// against in, both drawn in one page:
//
// What it saves: 1 draw and 12,366 triangles a frame in the lamp's pass at 342 of the 343 frames; 2 draws and
// 25,012 triangles at frame 2220.
//
// What it loses: nothing that was seen. 343 of 343 frames are the same bytes both ways. A control on the same
// tree with the same tool: Sal's cigar's two shapes out of the pass at frame 260 change 423 pixels (largest
// step 26 of 255), so the pass is live and the switch works. Not read: the frames between the tens, another
// take, another seat.
//
// It was not always so, and a head's pose can bring it back. On a06ad906 (the heads' merge 20; main's tip
// aa7af350 reads the same) 316 of the 343 frames were read and 10 differed: Sal's own head's shadow on his
// face, his hands and his body's front while he leans over the table. The pixels that differ of 921,600 and
// the largest step of 255 on a channel: frame 930 106 and 6; 940 131 and 7; 950 398 and 12; 960 678 and 13;
// 970 505 and 18; 1040 8 and 11; 1110 6 and 16; 1120 195 and 13; 2280 12 and 11; 3160 54 and 5. On 83d52402
// (batch (a)) frame 970 read 504 and 19. What changed between those trees and 81685149 is not traced.
// So the twelve frames 920 to 980, 1040, 1110, 1120, 2280 and 3160 are pinned at the same bytes by three rows
// of tests/table.far.browser.test.ts (B1765 (2), B2032 (2), (3), B2095 (2)): if a head's pose brings the loss back, a row
// goes red and the lead rules again. On ac150967 (next19, merged under this commit) the twelve read the same
// bytes; its other 331 frames are not read.
//
// Before Brandon's heads, on the heads of the join 62613079, the same reading gave the same bytes on all 343
// frames; that is why the heads went out (the lamp hangs over the table's middle and the men sit round it).
// The readings and their tools: pipeline/look/bench/table_pack/B1067.md on agent/table-pack.
//
// What stays: the thing a head's file carries for the mouth (Sal's `cigar`, Vince's `toothpick`) and Donnie's
// `mouth` keep what their file and their loader say. Sal's cigar must cast: see the control above (and on the
// join 62613079, hand.whole frame 260, 406 pixels of 1280 by 720 changed with the cigar out too, largest step
// 88 of 255).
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

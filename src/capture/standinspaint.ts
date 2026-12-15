// The `standins` diagnostic view of the game's scene (src/core/CONTRACT.md, section F: "The `standins` diagnostic
// view paints every marked object in `STAND_IN_COLOUR` and everything else black"). `npm run parts` counts every
// pixel of that view that is not black as a flagged one (tools/lib/measures.mjs, flaggedPixels), so a shape that is
// not flagged must leave no colour in it.
import * as THREE from "three";
import { INSTANCES_ROW } from "../core/instances";
import { STAND_IN_COLOUR, STAND_IN_MARK } from "../core/parts";

export interface StandInPaints {
  /** The one stand-in colour, unlit; and the same for the shapes that draw many things at once. */
  readonly flagged: THREE.Material;
  readonly flaggedMany: THREE.Material;
  /** Black, unlit, for a solid shape that is not flagged; and the same for the shapes that draw many things at once. */
  readonly black: THREE.Material;
  readonly blackMany: THREE.Material;
}

const BLACK = new THREE.Color(0x000000);
const FLAG = new THREE.Color(STAND_IN_COLOUR).getHex();

/**
 * Does this material write the stand-in colour itself in this frame? Two ways are in the game: a material of the
 * shared look or of the room with a `flagged` number its own system sets to 1 for a `standins` frame (the draw of
 * the frame comes before the paint), and a plain material whose colour its system set to the stand-in colour.
 */
export const flagsItself = (material: THREE.Material): boolean => {
  const m = material as THREE.Material & { uniforms?: { flagged?: { value?: unknown } }; color?: unknown };
  const flagged = m.uniforms?.flagged?.value;
  if (typeof flagged === "number" && flagged > 0.5) return true;
  return m.color instanceof THREE.Color && m.color.getHex() === FLAG;
};

/** Can the shape be seen through, wholly or in part? Then black over its whole outline would hide more than the shape hides. */
const seenThrough = (material: THREE.Material): boolean => {
  const m = material as THREE.Material & { alphaMap?: unknown };
  return m.transparent || m.alphaTest > 0 || !!m.alphaMap || m.opacity < 1 || m.colorWrite === false;
};

/**
 * Paints the scene for the `standins` view; returns what puts the scene back as it was.
 * - A marked shape (Stage.standIn) is the one stand-in colour, as it always was.
 * - A shape that flags itself keeps its own material.
 * - Every other solid shape is black and still drawn, so it hides what it hides in the game.
 * - Every other shape that can be seen through, and every point, line and sprite, is not drawn: it leaves no colour,
 *   and a flagged shape behind it shows whole (the view is never kinder than the game).
 * - The ground behind everything is black.
 */
export const paintStandIns = (scene: THREE.Scene, root: THREE.Object3D, paints: StandInPaints): (() => void) => {
  const was: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
  const masks: [THREE.Object3D, number][] = [];
  const marked = new Set<THREE.Object3D>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.material || o.userData[STAND_IN_MARK] === undefined) return;
    marked.add(o);
    was.push([mesh, mesh.material]);
    mesh.material = mesh.geometry?.getAttribute(INSTANCES_ROW) ? paints.flaggedMany : paints.flagged;
  });
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.material || marked.has(o)) return;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const itself = list.map(flagsItself);
    if (itself.every(Boolean)) return;
    const solid = mesh.isMesh && list.every((m, i) => itself[i] || !seenThrough(m));
    if (!solid) {
      // Left out by its layer, not hidden: a hidden shape hides what hangs under it, a layer does not.
      if (itself.some(Boolean)) return; // part of it is a flag: it stays as it is, colour and all, and counts as flagged
      masks.push([o, o.layers.mask]);
      o.layers.mask = 0;
      return;
    }
    const black = mesh.geometry?.getAttribute(INSTANCES_ROW) ? paints.blackMany : paints.black;
    was.push([mesh, mesh.material]);
    mesh.material = Array.isArray(mesh.material) ? list.map((m, i) => (itself[i] ? m : black)) : black;
  });
  const background = scene.background;
  scene.background = BLACK;
  return () => {
    scene.background = background;
    for (const [mesh, material] of was) mesh.material = material;
    for (const [o, mask] of masks) o.layers.mask = mask;
  };
};

// The paper coming out of the camera's slot, drawn (the row is in src/shop/slotpaper.ts). ONE shape, the print's
// own box (the table's kind `print`: its width, its thickness, its length, its colour), its near short edge on
// the slot's middle, lying along the camera's +z; only the part that is out is there (the box is drawn that share
// of its length), so nothing of it stands inside the body or out of its back. Hidden, and so no draw, whenever no
// print is on its way: before the first snap, on the snap's own tick, from the tick the table makes the print,
// and while the camera is put away.
import * as THREE from "three";
import { config, type ShowcaseConfig } from "../core/config";
import type { Thing, World } from "../core/world";
import { KINDS } from "../scenes/table/kinds";
import { cameraSlotAt, paperOut, printOutTicks, slotOf } from "./slotpaper";

export interface SlotPaper {
  readonly mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  /** Lays the paper from the world alone. */
  draw(world: Readonly<World>): void;
  dispose(): void;
}

export const SLOT_PAPER_NAME = "shop.slot.paper";

export const buildSlotPaper = (parent: THREE.Object3D, castShadow: boolean, cfg: ShowcaseConfig = config): SlotPaper => {
  const kind = KINDS.print;
  const [wide, thick, long] = kind.size;
  const shape = new THREE.BoxGeometry(wide, thick, long);
  // Its near short edge's middle on its own origin; it lies along +z.
  shape.translate(0, 0, long / 2);
  // Its box and sphere are made here, once, and not on the first frame that sees it (tests/shop.vr-and-culling.test.ts).
  shape.computeBoundingBox();
  shape.computeBoundingSphere();
  // The plain print's own material (src/shop/props3d.ts, a kind with no model: its colour, roughness 0.7, no metal).
  const material = new THREE.MeshStandardMaterial({ color: kind.colour, roughness: 0.7, metalness: 0 });
  material.name = SLOT_PAPER_NAME;
  const mesh = new THREE.Mesh(shape, material);
  mesh.name = SLOT_PAPER_NAME;
  mesh.visible = false;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  // The paper's own depth material for the lamp's shadow pass. Every caster that has none is drawn there with ONE
  // depth material that three.js shares among them, and that material asks for a program anew only when a caster
  // differs from the one drawn before it (instanced or not, and the like); what it then asks for hangs on that
  // caster's side and corners too. So a shape that comes into the shadow pass and leaves it again changes what the
  // casters after it ask for: on the rough tier a program was made on the tick the paper left (tick 660 of a snap
  // on 600: programs 70 to 71, depth, not instanced, no normals, both sides; tests/shop.printpicture.rows.ts, P8,
  // red, Dec 9, 2026). With a depth material of its own the paper is not in that run of casters.
  const depth = new THREE.MeshDepthMaterial();
  depth.name = `${SLOT_PAPER_NAME}.depth`;
  mesh.customDepthMaterial = depth;
  parent.add(mesh);
  const at = cameraSlotAt(cfg);
  const ticks = printOutTicks(cfg);

  const cameraOf = (world: Readonly<World>): Thing | null => {
    const list = world.things?.list;
    if (!Array.isArray(list)) return null;
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      if (t && t.kind === "camera" && t.where !== "away") return t;
    }
    return null;
  };

  return {
    mesh,
    draw(world): void {
      mesh.visible = false;
      const rows = Array.isArray(world.shop?.prints) ? world.shop.prints : [];
      if (rows.length === 0) return;
      const out = paperOut(world.tick, rows, ticks);
      if (!(out > 0)) return;
      const camera = cameraOf(world);
      const p = camera ? slotOf(camera, at) : null;
      if (!camera || !p) return;
      mesh.position.set(p[0], p[1], p[2]);
      mesh.quaternion.set(camera.q[0], camera.q[1], camera.q[2], camera.q[3]);
      mesh.scale.set(1, 1, out);
      mesh.visible = true;
    },
    dispose(): void {
      material.dispose();
      depth.dispose();
      shape.dispose();
      mesh.removeFromParent();
    },
  };
};

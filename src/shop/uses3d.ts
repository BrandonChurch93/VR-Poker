// WHAT A USED THING SHOWS, DRAWN (kit/13-SHOP.md, section 5). src/shop/uses.ts says which pieces there are from
// the world and the tick alone; this file puts them in the room as one shape of flat pieces that face the lens
// (src/shop/pieces3d.ts: one draw, as the flare's sparks and smoke are). It holds no light and writes nothing.
import * as THREE from "three";
import { config, type ShowcaseConfig } from "../core/config";
import type { FrameInfo, World } from "../core/world";
import { buildFlatPieces } from "./pieces3d";
import { USES_LOOK, USES_MOST_PIECES, usePieces, type PutPiece, type UsesShown } from "./uses";

export interface UsesFx {
  readonly group: THREE.Group;
  /** Places everything from the world and the frame alone. */
  draw(world: Readonly<World>, frame: FrameInfo | undefined): void;
  /** What was counted at the last draw: for the capture tools and the tests. */
  last(): Readonly<UsesShown>;
  /** Every piece drawn last, by its name (`shop.lighter.flame.outer`, `shop.extinguisher.blast.3`, ...). */
  pieces(): readonly { name: string; at: [number, number, number]; size: number; alpha: number }[];
  dispose(): void;
}

/** The round of the shape with nothing used, metres about its place over the table. */
export const USES_REST_ROUND_M = 0.05;

/**
 * `pictures`: the two soft spots the pieces wear. The shop's scene gives the flare's own two (one pair of pictures
 * for both burning shapes; they stay the flare's to let go of).
 */
export const buildUsesFx = (parent: THREE.Object3D, pictures: { readonly soft: THREE.Texture; readonly lumpy: THREE.Texture }, cfg: ShowcaseConfig = config): UsesFx => {
  const group = new THREE.Group();
  group.name = "shop.uses";
  parent.add(group);
  // Light, glow and smoke can overlap for separate purchases. Keep them in the same draw.
  const extraStrings = Math.max(0, cfg.shop.maxLooseOfAKind - 1);
  const extraHorns = Math.max(0, cfg.shop.maxLooseOfAKind - 2);
  const flat = buildFlatPieces("shop.uses.pieces", USES_MOST_PIECES + extraStrings * 3 * USES_LOOK.stringPops +
    extraHorns * (USES_LOOK.blastPuffs + USES_LOOK.cloudSheets), pictures.soft, pictures.lumpy);
  group.add(flat.mesh);
  // THE SHAPE STAYS IN THE DRAW AND IS LEFT OUT BY THE LENS WHEN IT LOOKS AWAY (tests/shop.vr-and-perf.test.ts: the
  // count of the shop's shapes in the draw does not move while things are used, and every shape in the draw has
  // true bounds). With nothing used it holds no piece: a draw of nothing, in a small round at its place. With pieces
  // its round holds every one of them, each with its own width, about the place of this draw (the pieces are
  // written from that place: src/shop/pieces3d.ts, begin).
  flat.mesh.visible = true;
  flat.mesh.frustumCulled = true;
  const geometry = flat.mesh.geometry;
  const points = geometry.getAttribute("position") as THREE.BufferAttribute;
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), USES_REST_ROUND_M);
  geometry.boundingBox = new THREE.Box3(new THREE.Vector3(-USES_REST_ROUND_M, -USES_REST_ROUND_M, -USES_REST_ROUND_M), new THREE.Vector3(USES_REST_ROUND_M, USES_REST_ROUND_M, USES_REST_ROUND_M));
  let reach = 0;
  let most = 0;
  // The shape takes its place among the other see-through shapes where its first piece is in THIS draw, and with
  // no piece at its rest over the table. It was where the first piece of the draw before had been, a frame late:
  // the same tick drawn twice then stood in two places among the see-through shapes and 1 to 3 px of the eye's
  // picture differed (MEASURED Dec 15, 2026, tests/shop.printpicture.browser.test.ts P13 and P16.5 on the camera's
  // flash). The pieces are asked for twice: once for the first one's place alone, once to be written.
  const rest: readonly [number, number, number] = [0, cfg.seat.tableHeightM + 0.15, 0];
  const from: [number, number, number] = [rest[0], rest[1], rest[2]];
  let firstSeen = false;
  const seek: PutPiece = (_name, x, y, z, size, alpha) => {
    // The same pieces the shape takes (src/shop/pieces3d.ts, put).
    if (firstSeen || !(alpha > 0.002 && size > 0)) return;
    firstSeen = true;
    from[0] = x;
    from[1] = y;
    from[2] = z;
  };
  const put: PutPiece = (name, x, y, z, size, alpha, r, g, b, picture, adds, notForLens) => {
    if (!flat.put(name, x, y, z, size, alpha, r, g, b, picture, adds, false, false, notForLens === true)) return;
    // How far this piece reaches from the place the pieces of this draw are written from (`from`).
    reach = Math.max(reach, Math.hypot(x - from[0], y - from[1], z - from[2]) + size);
  };
  let shown: Readonly<UsesShown> = { flame: false, spray: false, fire: 0, flash: 0, pops: 0, blast: false, cloud: 0, rocket: 0 };
  return {
    group,
    draw(world, frame): void {
      const now = (Number.isFinite(world.tick) ? world.tick : 0) + (Number.isFinite(frame?.shutter) ? (frame as FrameInfo).shutter : 0);
      firstSeen = false;
      from[0] = rest[0];
      from[1] = rest[1];
      from[2] = rest[2];
      usePieces(world, now, seek, cfg);
      reach = 0;
      flat.begin(from);
      shown = usePieces(world, now, put, cfg);
      const n = flat.end();
      // The pieces of an earlier draw that this one did not write over go back to the shape's own place, so that no
      // corner of the shape lies outside its round.
      for (let v = n * 4; v < most * 4; v++) points.setXYZ(v, 0, 0, 0);
      if (most > n) points.needsUpdate = true;
      most = n;
      const round = Math.max(USES_REST_ROUND_M, reach);
      (geometry.boundingSphere as THREE.Sphere).radius = round;
      (geometry.boundingBox as THREE.Box3).min.set(-round, -round, -round);
      (geometry.boundingBox as THREE.Box3).max.set(round, round, round);
      group.updateMatrixWorld(true);
      flat.mesh.visible = true;
    },
    last: () => shown,
    pieces: () => flat.list(),
    dispose(): void {
      flat.begin(rest);
      flat.end();
      flat.dispose();
      parent.remove(group);
    },
  };
};

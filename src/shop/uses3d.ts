// WHAT A USED THING SHOWS, DRAWN (kit/13-SHOP.md, section 5). src/shop/uses.ts says which pieces there are from
// the world and the tick alone; this file puts them in the room as one shape of flat pieces that face the lens
// (src/shop/pieces3d.ts: one draw, as the flare's sparks and smoke are). It holds no light and writes nothing.
import * as THREE from "three";
import { config, type ShowcaseConfig } from "../core/config";
import type { FrameInfo, World } from "../core/world";
import { buildFlatPieces } from "./pieces3d";
import { USES_MOST_PIECES, usePieces, type PutPiece, type UsesShown } from "./uses";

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
  const flat = buildFlatPieces("shop.uses.pieces", USES_MOST_PIECES, pictures.soft, pictures.lumpy);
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
  // The shape takes its place among the other see-through shapes where its first piece was at the last draw
  // (a frame late: the pieces themselves are where this draw puts them).
  const at: [number, number, number] = [0, cfg.seat.tableHeightM + 0.15, 0];
  let firstSeen = false;
  const put: PutPiece = (name, x, y, z, size, alpha, r, g, b, picture, adds) => {
    if (!flat.put(name, x, y, z, size, alpha, r, g, b, picture, adds)) return;
    // How far this piece reaches from the place the pieces of this draw are written from (`from`, below).
    reach = Math.max(reach, Math.hypot(x - from[0], y - from[1], z - from[2]) + size);
    if (!firstSeen) {
      firstSeen = true;
      at[0] = x;
      at[1] = y;
      at[2] = z;
    }
  };
  const from: [number, number, number] = [at[0], at[1], at[2]];
  let shown: Readonly<UsesShown> = { flame: false, spray: false, fire: 0, flash: 0, pops: 0, blast: false, cloud: 0, rocket: 0 };
  return {
    group,
    draw(world, frame): void {
      const now = (Number.isFinite(world.tick) ? world.tick : 0) + (Number.isFinite(frame?.shutter) ? (frame as FrameInfo).shutter : 0);
      firstSeen = false;
      from[0] = at[0];
      from[1] = at[1];
      from[2] = at[2];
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
      flat.begin(at);
      flat.end();
      flat.dispose();
      parent.remove(group);
    },
  };
};

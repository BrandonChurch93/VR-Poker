// WHAT A USED THING SHOWS, DRAWN (kit/13-SHOP.md, section 5). src/shop/uses.ts says which pieces there are from
// the world and the tick alone; this file puts them in the room as one shape of flat pieces that face the lens
// (src/shop/pieces3d.ts: one draw, as the flare's sparks and smoke are). It holds no light and writes nothing.
import * as THREE from "three";
import { config, type ShowcaseConfig } from "../core/config";
import type { FrameInfo, World } from "../core/world";
import { spotTexture } from "./flare3d";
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

export const buildUsesFx = (parent: THREE.Object3D, cfg: ShowcaseConfig = config): UsesFx => {
  const group = new THREE.Group();
  group.name = "shop.uses";
  parent.add(group);
  const soft = spotTexture(64, 0, "shop.uses.spot");
  const lumpy = spotTexture(64, 0.45, "shop.uses.smoke");
  const flat = buildFlatPieces("shop.uses.pieces", USES_MOST_PIECES, soft, lumpy);
  group.add(flat.mesh);
  // The shape takes its place among the other see-through shapes where its first piece was at the last draw
  // (a frame late: the pieces themselves are where this draw puts them).
  const at: [number, number, number] = [0, cfg.seat.tableHeightM + 0.15, 0];
  let firstSeen = false;
  const put: PutPiece = (name, x, y, z, size, alpha, r, g, b, picture, adds) => {
    if (flat.put(name, x, y, z, size, alpha, r, g, b, picture, adds) && !firstSeen) {
      firstSeen = true;
      at[0] = x;
      at[1] = y;
      at[2] = z;
    }
  };
  let shown: Readonly<UsesShown> = { flame: false, spray: false, fire: 0, flash: 0, pops: 0, blast: false, cloud: 0 };
  return {
    group,
    draw(world, frame): void {
      const now = (Number.isFinite(world.tick) ? world.tick : 0) + (Number.isFinite(frame?.shutter) ? (frame as FrameInfo).shutter : 0);
      firstSeen = false;
      flat.begin(at);
      shown = usePieces(world, now, put, cfg);
      if (flat.end() > 0) group.updateMatrixWorld(true);
    },
    last: () => shown,
    pieces: () => flat.list(),
    dispose(): void {
      flat.begin(at);
      flat.end();
      flat.dispose();
      soft.dispose();
      lumpy.dispose();
      parent.remove(group);
    },
  };
};

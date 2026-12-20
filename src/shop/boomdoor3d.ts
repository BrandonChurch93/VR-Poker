// The boombox's tape door, drawn (the row is in src/shop/boomdoor.ts). ONE shape for each boombox in the room,
// 80 triangles, one draw: a dark plate that closes the well, the door's frame of four bars hinged on its lower
// edge, and the tape that rides in the door (its body, its window, its two hubs). Shut, the tape is seen through
// the frame. Open (after an eject), the frame leans out on its hinge and the tape stands up out of it: the tape
// is in the machine and in view. The first Play from open swings it shut (world.shop.tapeDoorOpen and
// tapeDoorMovedAtTick and tapeDoorOpenAtMove; the share of a tick is doorShareOf). Laid on the thing where the table has it.
import * as THREE from "three";
import type { Thing, World } from "../core/world";
import { BOOM_DOOR, doorShare } from "./boomdoor";
import { SHOP_CAP } from "./cap";
import { deliveredDeck, hingeOf, previewDeck } from "./decks";

export const BOOM_DOOR_NAME = "shop.boombox.door";
/** The most boomboxes whose door is drawn at once (as many as have keys: src/shop/boomkeys3d.ts). */
export const BOOM_DOOR_MOST = SHOP_CAP.things;
export const BOOM_DOOR_TRIANGLES = 80;

const WELL = new THREE.Color(0x141211);
const FRAME = new THREE.Color(0x9a968e);
const TAPE = new THREE.Color(0xd8a832);
const WINDOW = new THREE.Color(0x1c1a19);
const HUB = new THREE.Color(0xe8dcc2);

export interface BoomDoorTold {
  /** The boomboxes whose door is shown in the frame last drawn, by thing id, and how far open each is drawn (0 to 1). */
  shown: { thing: string; share: number }[];
  /** The shapes the drawer holds: all made when it is put up (BOOM_DOOR_MOST), none on a frame. */
  made: number;
}

export interface BoomDoorDrawer {
  draw(world: Readonly<World>): void;
  last(): BoomDoorTold;
  dispose(): void;
}

/** What a corner does when the door moves: stands (the well), turns with the door, or turns with it and is lifted (the tape). */
const STANDS = 0, TURNS = 1, RIDES = 2;

interface Door {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  /** Each corner with the door shut, its normal, and what it does. */
  shutAt: Float32Array;
  shutNormal: Float32Array;
  does: Uint8Array;
  share: number;
}

const buildDoor = (parent: THREE.Object3D): Door => {
  const at: number[] = [], colour: number[] = [], normal: number[] = [], index: number[] = [], does: number[] = [];
  const D = BOOM_DOOR;
  const quad = (a: number[], b: number[], c: number[], d: number[], n: number[], col: THREE.Color, what: number): void => {
    const first = at.length / 3;
    at.push(...a, ...b, ...c, ...d);
    for (let k = 0; k < 4; k++) {
      colour.push(col.r, col.g, col.b);
      normal.push(...n);
      does.push(what);
    }
    index.push(first, first + 1, first + 2, first, first + 2, first + 3);
  };
  /** A box by its two corners; `back` false leaves its back side out (it lies on the thing). */
  const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, col: THREE.Color, what: number, back: boolean): void => {
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], col, what);
    if (back) quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], col, what);
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], col, what);
    quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], col, what);
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], col, what);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], col, what);
  };
  const lowY = D.hingeY, highY = D.hingeY + D.highM, w = D.halfWideM, b = D.barM;
  // The well's plate, over the model's own drawn tape: 5 sides, 10 triangles.
  box(-D.tapeHalfWideM - 0.003, D.tapeLowY - 0.002, D.wellZ - 0.011, D.tapeHalfWideM + 0.003, D.tapeHighY + 0.002, D.wellZ, WELL, STANDS, false);
  // The frame: lower bar, upper bar, the two sides between them. 4 boxes, 48 triangles.
  box(-w, lowY, D.frameBackZ, w, lowY + b, D.frameFrontZ, FRAME, TURNS, true);
  box(-w, highY - b, D.frameBackZ, w, highY, D.frameFrontZ, FRAME, TURNS, true);
  box(-w, lowY + b, D.frameBackZ, -w + b, highY - b, D.frameFrontZ, FRAME, TURNS, true);
  box(w - b, lowY + b, D.frameBackZ, w, highY - b, D.frameFrontZ, FRAME, TURNS, true);
  // The tape: its body (12), its window (2), its two hubs (4 each).
  box(-D.tapeHalfWideM, D.tapeLowY, D.tapeBackZ, D.tapeHalfWideM, D.tapeHighY, D.tapeFrontZ, TAPE, RIDES, true);
  const midY = (D.tapeLowY + D.tapeHighY) / 2, face = D.tapeFrontZ + 0.0003;
  quad([-0.03, midY - 0.009, face], [0.03, midY - 0.009, face], [0.03, midY + 0.009, face], [-0.03, midY + 0.009, face], [0, 0, 1], WINDOW, RIDES);
  for (const hx of [-0.017, 0.017]) {
    const r = 0.006, z = face + 0.0003, s = r * 0.5, c = r * 0.866;
    quad([hx + r, midY, z], [hx + s, midY + c, z], [hx - s, midY + c, z], [hx - r, midY, z], [0, 0, 1], HUB, RIDES);
    quad([hx - r, midY, z], [hx - s, midY - c, z], [hx + s, midY - c, z], [hx + r, midY, z], [0, 0, 1], HUB, RIDES);
  }
  const shape = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(at), 3);
  position.setUsage(THREE.DynamicDrawUsage);
  const normals = new THREE.BufferAttribute(new Float32Array(normal), 3);
  normals.setUsage(THREE.DynamicDrawUsage);
  shape.setAttribute("position", position);
  shape.setAttribute("normal", normals);
  shape.setAttribute("color", new THREE.BufferAttribute(new Float32Array(colour), 3));
  shape.setIndex(index);
  // The box and the sphere are made here, once, wide enough for the door shut or open, and not on a frame that sees them.
  const reach = D.highM + D.liftM + 0.01;
  shape.boundingBox = new THREE.Box3(new THREE.Vector3(-w - 0.005, D.hingeY - 0.01, D.wellZ - 0.02), new THREE.Vector3(w + 0.005, D.hingeY + reach, D.hingeZ + reach));
  shape.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, D.hingeY + reach / 2, D.hingeZ + reach / 2), Math.hypot(w + 0.005, reach, reach));
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.1 });
  material.name = BOOM_DOOR_NAME;
  const mesh = new THREE.Mesh(shape, material);
  mesh.name = BOOM_DOOR_NAME;
  mesh.visible = false;
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return { mesh, shutAt: new Float32Array(at), shutNormal: new Float32Array(normal), does: new Uint8Array(does), share: 0 };
};

/** Writes the door at a share of its swing into the shape: the corners that turn, about the hinge; the tape lifted along the door. */
const setShare = (door: Door, share: number): void => {
  if (door.share === share) return;
  door.share = share;
  const position = door.mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
  const normals = door.mesh.geometry.getAttribute("normal") as THREE.BufferAttribute;
  const turn = BOOM_DOOR.openRad * share, cos = Math.cos(turn), sin = Math.sin(turn);
  const lift = BOOM_DOOR.liftM * share;
  for (let i = 0; i < door.does.length; i++) {
    const what = door.does[i];
    if (what === STANDS) continue;
    const y = door.shutAt[i * 3 + 1] - BOOM_DOOR.hingeY + (what === RIDES ? lift : 0);
    const z = door.shutAt[i * 3 + 2] - BOOM_DOOR.hingeZ;
    position.setY(i, BOOM_DOOR.hingeY + y * cos - z * sin);
    position.setZ(i, BOOM_DOOR.hingeZ + y * sin + z * cos);
    const ny = door.shutNormal[i * 3 + 1], nz = door.shutNormal[i * 3 + 2];
    normals.setY(i, ny * cos - nz * sin);
    normals.setZ(i, ny * sin + nz * cos);
  }
  position.needsUpdate = true;
  normals.needsUpdate = true;
};

export const buildBoomDoor = (parent: THREE.Object3D): BoomDoorDrawer => {
  // Every shape is made here, when the drawer is put up, and none on a frame (tests/shop.vr-and-perf.test.ts).
  const made: Door[] = [];
  for (let i = 0; i < BOOM_DOOR_MOST; i++) made.push(buildDoor(parent));
  const told: BoomDoorTold = { shown: [], made: made.length };

  return {
    draw(world): void {
      for (const door of made) door.mesh.visible = false;
      told.shown.length = 0;
      const list = world.things?.list;
      if (!Array.isArray(list)) return;
      let n = 0, previews = 0;
      for (let i = 0; i < list.length && n < BOOM_DOOR_MOST; i++) {
        const t = list[i] as Thing | undefined;
        if (!t || t.kind !== "boombox" || t.where === "away") continue;
        if (!(t.p.every(Number.isFinite) && t.q.every(Number.isFinite))) continue;
        if (!deliveredDeck(world, t) && (!previewDeck(world, t) || ++previews > 2)) continue;
        const door = made[n++];
        const hinge = hingeOf(world.shop, t.id);
        const share = doorShare(hinge.tapeDoorOpen, hinge.tapeDoorMovedAtTick, hinge.tapeDoorOpenAtMove, world.tick);
        setShare(door, share);
        door.mesh.position.set(t.p[0], t.p[1], t.p[2]);
        door.mesh.quaternion.set(t.q[0], t.q[1], t.q[2], t.q[3]);
        door.mesh.visible = true;
        told.shown.push({ thing: t.id, share });
      }
    },
    last: () => told,
    dispose(): void {
      for (const door of made) {
        door.mesh.geometry.dispose();
        door.mesh.material.dispose();
        door.mesh.removeFromParent();
      }
      made.length = 0;
    },
  };
};

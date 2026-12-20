// The boombox's three keys, drawn (the row is in src/shop/boomkeys.ts). ONE shape for each boombox in the room:
// three keys on the top bar in front of the handle, each with its sign on its top (play: a triangle; stop: a
// square; eject: a triangle over a bar), 42 triangles, one draw. A key stands `upM` out of the bar; it is drawn
// down at `downM` while a fingertip is on it, and the play key stays down while the tape plays
// (world.shop.boomboxPlaying). Laid on the thing where the table has it, by the same numbers the press is read by.
import * as THREE from "three";
import type { Thing, World } from "../core/world";
import { BOOM_KEYS, BOOM_KEY_NAMES, keyUnder, type BoomKey } from "./boomkeys";
import { SHOP_CAP } from "./cap";
import { deckPlaying, deliveredDeck, previewDeck } from "./decks";

export const BOOM_KEYS_NAME = "shop.boombox.keys";
/** The most boomboxes whose keys are drawn at once. */
export const BOOM_KEYS_MOST = SHOP_CAP.things;

const KEY_COLOUR = new THREE.Color(0xb9b4a8);
const SIGN_COLOUR = new THREE.Color(0x1c1a19);
/** How far a sign stands over its key's top, metres. */
const SIGN_LIFT_M = 0.0003;

export interface BoomKeysTold {
  /** The boomboxes whose keys are shown in the frame last drawn, by thing id, and the keys drawn down of each. */
  shown: { thing: string; down: BoomKey[] }[];
  /** The shapes the drawer holds: all made when it is put up (BOOM_KEYS_MOST), none on a frame. */
  made: number;
}

export interface BoomKeysDrawer {
  draw(world: Readonly<World>): void;
  last(): BoomKeysTold;
  dispose(): void;
}

interface Keys {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  /** The corners of each key (its box and its sign), first and one past the last, and each corner's height with the key up. */
  runs: Record<BoomKey, [number, number]>;
  upY: Float32Array;
  down: Record<BoomKey, boolean>;
}

/** One key's box and sign as flat lists, the key up: corners (x, y, z), their colours, and the triangles' corners. */
const keyShape = (key: BoomKey, at: number[], colour: number[], index: number[]): void => {
  const hw = BOOM_KEYS.wideM / 2, hd = BOOM_KEYS.deepM / 2;
  const cx = BOOM_KEYS.x[key], cz = BOOM_KEYS.z;
  // The box reaches from under the bar's top (so that the pressed key leaves no gap) to its own top. Its 12
  // triangles are written here corner by corner, each side's own four corners (flat sides), and no shape of the
  // library is made for it: a shape made and thrown away is one the page's counts never see given back.
  const y0 = BOOM_KEYS.topY - 0.004, y1 = BOOM_KEYS.topY + BOOM_KEYS.upM;
  const side = (a: number[], b: number[], c: number[], d: number[]): void => {
    const n = at.length / 3;
    at.push(...a, ...b, ...c, ...d);
    for (let k = 0; k < 4; k++) colour.push(KEY_COLOUR.r, KEY_COLOUR.g, KEY_COLOUR.b);
    index.push(n, n + 1, n + 2, n, n + 2, n + 3);
  };
  const x0 = cx - hw, x1 = cx + hw, z0 = cz - hd, z1 = cz + hd;
  side([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); // top
  side([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); // bottom
  side([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); // toward the speakers
  side([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]); // toward the handle
  side([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); // +x
  side([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); // -x
  // The sign, flat on the key's top, counter-clockwise seen from above.
  const y = BOOM_KEYS.topY + BOOM_KEYS.upM + SIGN_LIFT_M;
  const s = Math.min(hw, hd) * 0.55;
  const tri = (ax: number, az: number, bx: number, bz: number, c2x: number, c2z: number): void => {
    const n = at.length / 3;
    at.push(cx + ax, y, cz + az, cx + bx, y, cz + bz, cx + c2x, y, cz + c2z);
    for (let k = 0; k < 3; k++) colour.push(SIGN_COLOUR.r, SIGN_COLOUR.g, SIGN_COLOUR.b);
    index.push(n, n + 1, n + 2);
  };
  const quad = (x0: number, z0: number, x1: number, z1: number): void => {
    tri(x0, z1, x1, z1, x1, z0);
    tri(x0, z1, x1, z0, x0, z0);
  };
  if (key === "play") tri(-s * 0.8, s, s, 0, -s * 0.8, -s);
  else if (key === "stop") quad(-s * 0.8, -s * 0.8, s * 0.8, s * 0.8);
  else {
    // Eject: the triangle points away from the speakers (up, read from the front), the bar under it.
    tri(-s, s * 0.15, s, s * 0.15, 0, -s);
    quad(-s, s * 0.45, s, s * 0.9);
  }
};

const buildKeys = (parent: THREE.Object3D): Keys => {
  const at: number[] = [], colour: number[] = [], index: number[] = [];
  const runs = {} as Record<BoomKey, [number, number]>;
  for (const key of BOOM_KEY_NAMES) {
    const first = at.length / 3;
    keyShape(key, at, colour, index);
    runs[key] = [first, at.length / 3];
  }
  const shape = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(at), 3);
  position.setUsage(THREE.DynamicDrawUsage);
  shape.setAttribute("position", position);
  shape.setAttribute("color", new THREE.BufferAttribute(new Float32Array(colour), 3));
  shape.setIndex(index);
  shape.computeVertexNormals();
  // The box and the sphere are made here, once, wide enough for a key up or down, and not on a frame that sees them.
  shape.computeBoundingBox();
  shape.computeBoundingSphere();
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.15 });
  material.name = BOOM_KEYS_NAME;
  const mesh = new THREE.Mesh(shape, material);
  mesh.name = BOOM_KEYS_NAME;
  mesh.visible = false;
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  parent.add(mesh);
  const upY = new Float32Array(at.length / 3);
  for (let i = 0; i < upY.length; i++) upY[i] = at[i * 3 + 1];
  return { mesh, runs, upY, down: { play: false, stop: false, eject: false } };
};

/** Writes one key up or down into the shape: every corner of it over the bar's top moves by the key's travel. */
const setDown = (keys: Keys, key: BoomKey, down: boolean): void => {
  if (keys.down[key] === down) return;
  keys.down[key] = down;
  const position = keys.mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
  const [first, end] = keys.runs[key];
  const travel = BOOM_KEYS.upM - BOOM_KEYS.downM;
  for (let i = first; i < end; i++) {
    const up = keys.upY[i];
    position.setY(i, down && up > BOOM_KEYS.topY ? up - travel : up);
  }
  position.needsUpdate = true;
};

export const buildBoomKeys = (parent: THREE.Object3D): BoomKeysDrawer => {
  // Every shape is made here, when the drawer is put up, and none on a frame (tests/shop.vr-and-perf.test.ts: no
  // shape is made or given back while the game runs).
  const made: Keys[] = [];
  for (let i = 0; i < BOOM_KEYS_MOST; i++) made.push(buildKeys(parent));
  const told: BoomKeysTold = { shown: [], made: made.length };
  const sides = ["left", "right"] as const;

  return {
    draw(world): void {
      for (const keys of made) keys.mesh.visible = false;
      told.shown.length = 0;
      const list = world.things?.list;
      if (!Array.isArray(list)) return;
      let fingers: ({ thing: string; key: BoomKey } | null)[] | null = null;
      let n = 0, previews = 0;
      for (let i = 0; i < list.length && n < BOOM_KEYS_MOST; i++) {
        const t = list[i] as Thing | undefined;
        if (!t || t.kind !== "boombox" || t.where === "away") continue;
        if (!(t.p.every(Number.isFinite) && t.q.every(Number.isFinite))) continue;
        if (!deliveredDeck(world, t) && (!previewDeck(world, t) || ++previews > 2)) continue;
        const keys = made[n++];
        fingers ??= sides.map((side) => keyUnder(world, side));
        const row: { thing: string; down: BoomKey[] } = { thing: t.id, down: [] };
        for (const key of BOOM_KEY_NAMES) {
          const down = (key === "play" && deckPlaying(world.shop, t.id)) || fingers.some((f) => f !== null && f.thing === t.id && f.key === key);
          setDown(keys, key, down);
          if (down) row.down.push(key);
        }
        keys.mesh.position.set(t.p[0], t.p[1], t.p[2]);
        keys.mesh.quaternion.set(t.q[0], t.q[1], t.q[2], t.q[3]);
        keys.mesh.visible = true;
        told.shown.push(row);
      }
    },
    last: () => told,
    dispose(): void {
      for (const keys of made) {
        keys.mesh.geometry.dispose();
        keys.mesh.material.dispose();
        keys.mesh.removeFromParent();
      }
      made.length = 0;
    },
  };
};

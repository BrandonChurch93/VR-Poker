// Hinged open/shut lid drawer for the Zippo-style lighter (kind "lighter"), driven by `thing.data.open === true`
// (B8141 / B8163). The shipped GLB lighter (`table.thing.lighter`) has its hollow brass lid baked open 116 deg
// around the 5-barrel hinge at (maxX - 0.036, minY + 0.038, 0). Splitting those lid triangles into a child mesh
// pivoted at the hinge lets `data.open === true` show the open lid (0 rad) and absent/other `data.open` close it
// flush onto the case rim (-116 deg around Z) with zero new art and zero per-frame allocations.
import * as THREE from "three";
import type { Thing } from "../../core/world";

export const LIGHTER_SHUT_RAD = (-116 * Math.PI) / 180;
const CASE_WIDTH_M = 0.036;
const BODY_HEIGHT_M = 0.038;

/** True only when the lighter is explicitly open (`data.open === true`). Absent key means shut. */
export const isLighterOpen = (thing: Readonly<Pick<Thing, "data">> | null | undefined): boolean =>
  thing?.data?.open === true;

export interface SplitLighter {
  body: THREE.BufferGeometry;
  lid: THREE.BufferGeometry;
  hinge: [number, number, number];
  /** True when the split came from the real Zippo GLB mesh rather than the stand-in box fallback. */
  fromGlb: boolean;
}

const buildSubsetGeometry = (
  source: THREE.BufferGeometry,
  triIndices: readonly number[],
  offsetX = 0,
  offsetY = 0,
  offsetZ = 0,
): THREE.BufferGeometry => {
  const out = new THREE.BufferGeometry();
  const idx = source.getIndex();
  const vertCount = triIndices.length * 3;
  for (const [name, attr] of Object.entries(source.attributes)) {
    if (!(attr instanceof THREE.BufferAttribute)) continue;
    const itemSize = attr.itemSize;
    const dst = new Float32Array(vertCount * itemSize);
    for (let t = 0; t < triIndices.length; t++) {
      const tri = triIndices[t]!;
      for (let k = 0; k < 3; k++) {
        const srcV = idx ? idx.getX(tri * 3 + k) : tri * 3 + k;
        const dstBase = (t * 3 + k) * itemSize;
        for (let c = 0; c < itemSize; c++) {
          let v = attr.array[srcV * itemSize + c] ?? 0;
          if (name === "position") {
            if (c === 0) v += offsetX;
            else if (c === 1) v += offsetY;
            else if (c === 2) v += offsetZ;
          }
          dst[dstBase + c] = v;
        }
      }
    }
    out.setAttribute(name, new THREE.BufferAttribute(dst, itemSize, attr.normalized));
  }
  out.computeBoundingBox();
  out.computeBoundingSphere();
  return out;
};

/**
 * Splits `table.thing.lighter` into a static `body` geometry and a `lid` geometry whose local origin sits on the
 * hinge axis `(hingeX, hingeY, 0)`. Falls back to a hinged two-box geometry if given a plain stand-in box.
 */
export const splitLighterGeometry = (source: THREE.BufferGeometry): SplitLighter => {
  const pos = source.getAttribute("position") as THREE.BufferAttribute | undefined;
  if (!pos || pos.count < 3) {
    const body = new THREE.BoxGeometry(CASE_WIDTH_M, BODY_HEIGHT_M, 0.013);
    const lid = new THREE.BoxGeometry(CASE_WIDTH_M, 0.018, 0.013);
    lid.translate(CASE_WIDTH_M * 0.5, 0.009, 0);
    return { body, lid, hinge: [-CASE_WIDTH_M * 0.5, BODY_HEIGHT_M * 0.5, 0], fromGlb: false };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
  }
  const hingeX = maxX - CASE_WIDTH_M;
  const hingeY = minY + BODY_HEIGHT_M;
  const idx = source.getIndex();
  const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
  const bodyTris: number[] = [];
  const lidTris: number[] = [];

  for (let t = 0; t < triCount; t++) {
    const i0 = idx ? idx.getX(t * 3) : t * 3;
    const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    const cx = (pos.getX(i0) + pos.getX(i1) + pos.getX(i2)) / 3;
    const cy = (pos.getY(i0) + pos.getY(i1) + pos.getY(i2)) / 3;
    const isLid = cx < hingeX - 0.0029 || (cx < hingeX - 0.0005 && cy > hingeY + 0.003);
    if (isLid) lidTris.push(t);
    else bodyTris.push(t);
  }

  // Real GLB lighter has both body and lid triangles; plain stand-in box has none in the open-lid region.
  if (lidTris.length > 0 && bodyTris.length > 0) {
    const body = buildSubsetGeometry(source, bodyTris);
    const lid = buildSubsetGeometry(source, lidTris, -hingeX, -hingeY, 0);
    return { body, lid, hinge: [hingeX, hingeY, 0], fromGlb: true };
  }

  const body = new THREE.BoxGeometry(CASE_WIDTH_M, BODY_HEIGHT_M, 0.013);
  body.translate(0, minY + BODY_HEIGHT_M * 0.5, 0);
  const lid = new THREE.BoxGeometry(CASE_WIDTH_M, 0.018, 0.013);
  lid.translate(CASE_WIDTH_M * 0.5, 0.009, 0);
  // Orient fallback lid open by +116 deg so 0 rad = open and LIGHTER_SHUT_RAD = shut, matching GLB convention.
  lid.rotateZ(-LIGHTER_SHUT_RAD);
  return { body, lid, hinge: [-CASE_WIDTH_M * 0.5, minY + BODY_HEIGHT_M, 0], fromGlb: false };
};

export interface LighterDrawSlot {
  root: THREE.Group;
  body: THREE.Mesh;
  lid: THREE.Mesh;
}

export interface LighterDraw {
  group: THREE.Group;
  hinge: [number, number, number];
  fromGlb: boolean;
  begin(): void;
  put(thing: Readonly<Thing>, pos: readonly [number, number, number], quat: readonly [number, number, number, number]): void;
  end(): void;
  dispose(): void;
}

export const makeLighterDraw = (
  sourceGeometry: THREE.BufferGeometry,
  material: THREE.Material | THREE.Material[],
  opts: { castShadow?: boolean; receiveShadow?: boolean } = {},
): LighterDraw => {
  const split = splitLighterGeometry(sourceGeometry);
  const group = new THREE.Group();
  group.name = "table.thing.lighter.hinged";
  group.userData.rows = [] as Array<{ id: string; open: boolean; lidRad: number }>;

  const pool: LighterDrawSlot[] = [];
  let used = 0;
  let disposed = false;

  const ensureSlot = (index: number): LighterDrawSlot => {
    while (pool.length <= index) {
      const root = new THREE.Group();
      root.name = `lighter.${pool.length}`;
      root.visible = false;
      const body = new THREE.Mesh(split.body, material);
      body.name = "lighter.body";
      body.castShadow = opts.castShadow ?? true;
      body.receiveShadow = opts.receiveShadow ?? true;
      const lid = new THREE.Mesh(split.lid, material);
      lid.name = "lighter.lid";
      lid.position.set(split.hinge[0], split.hinge[1], split.hinge[2]);
      lid.castShadow = opts.castShadow ?? true;
      lid.receiveShadow = opts.receiveShadow ?? true;
      root.add(body, lid);
      group.add(root);
      pool.push({ root, body, lid });
    }
    return pool[index]!;
  };

  const begin = (): void => {
    used = 0;
    for (const slot of pool) slot.root.visible = false;
    (group.userData.rows as Array<{ id: string; open: boolean; lidRad: number }>).length = 0;
  };

  const put = (
    thing: Readonly<Thing>,
    pos: readonly [number, number, number],
    quat: readonly [number, number, number, number],
  ): void => {
    if (disposed) return;
    const slot = ensureSlot(used++);
    const open = isLighterOpen(thing);
    const lidRad = open ? 0 : LIGHTER_SHUT_RAD;
    slot.root.visible = true;
    slot.root.position.set(pos[0], pos[1], pos[2]);
    slot.root.quaternion.set(quat[0], quat[1], quat[2], quat[3]);
    slot.lid.rotation.set(0, 0, lidRad);
    slot.root.userData.thingId = thing.id;
    slot.root.userData.open = open;
    (group.userData.rows as Array<{ id: string; open: boolean; lidRad: number }>).push({
      id: thing.id ?? "",
      open,
      lidRad,
    });
  };

  const end = (): void => {
    for (let i = used; i < pool.length; i++) pool[i]!.root.visible = false;
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    split.body.dispose();
    split.lid.dispose();
    pool.length = 0;
    group.clear();
  };

  return { group, hinge: split.hinge, fromGlb: split.fromGlb, begin, put, end, dispose };
};

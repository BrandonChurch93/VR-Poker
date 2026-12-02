// A SMALL READER OF A HEAD FILE (.glb) WITH NO BROWSER AND NO three.js: for the tests and for tools.
// It finds the head's parts by the names of their nodes and its shapes by their names
// (meshes[].extras.targetNames). It keeps no number of a point.
export interface GlbPart {
  name: string;
  /** Where the part sits in its parent: translation, turn (x, y, z, w), scale. */
  translation: [number, number, number];
  rotation: [number, number, number, number];
  scale: [number, number, number];
  primitives: GlbPrimitive[];
  children: string[];
  /** What the head's builder wrote on the node about it (CONTRACT, section 8). Empty when nothing. */
  extras: Record<string, unknown>;
}
export interface GlbPrimitive {
  positions: Float32Array;
  indices: Uint32Array;
  /** Shape name to its offsets: three numbers a point, the same count as positions. */
  shapes: Map<string, Float32Array>;
  /** The names of what every point carries (POSITION, NORMAL, _PART, ...). */
  attributes: string[];
  /** One number a point when the file carries `_PART` (0 skin, 1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 inside of the mouth); else null. */
  partOfPoint: Uint8Array | null;
}
export interface Glb {
  parts: Map<string, GlbPart>;
  shapeNames: string[];
}

const SIZES: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

export const readGlb = (bytes: Uint8Array): Glb => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0, true) !== 0x46546c67) throw new Error("faces: not a .glb file");
  let at = 12;
  let json: any = null;
  let bin: Uint8Array | null = null;
  while (at < bytes.byteLength) {
    const length = view.getUint32(at, true);
    const kind = view.getUint32(at + 4, true);
    const body = bytes.subarray(at + 8, at + 8 + length);
    if (kind === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(body));
    else if (kind === 0x004e4942) bin = body;
    at += 8 + length;
  }
  if (!json || !bin) throw new Error("faces: the .glb file has no JSON or no data");
  const data = bin;
  const dv = new DataView(data.buffer, data.byteOffset, data.byteLength);

  const readView = (viewIndex: number, offset: number, type: number, per: number, count: number): number[] => {
    const bv = json.bufferViews[viewIndex];
    const width = type === 5126 || type === 5125 ? 4 : type === 5123 || type === 5122 ? 2 : 1;
    const stride = bv.byteStride ?? width * per;
    const start = (bv.byteOffset ?? 0) + offset;
    const out: number[] = new Array(count * per);
    for (let i = 0; i < count; i++) {
      for (let k = 0; k < per; k++) {
        const p = start + i * stride + k * width;
        out[i * per + k] = type === 5126 ? dv.getFloat32(p, true) : type === 5125 ? dv.getUint32(p, true) : type === 5123 ? dv.getUint16(p, true) : type === 5122 ? dv.getInt16(p, true) : type === 5121 ? dv.getUint8(p) : dv.getInt8(p);
      }
    }
    return out;
  };
  const accessor = (index: number): number[] => {
    const a = json.accessors[index];
    const per = SIZES[a.type] ?? 1;
    const out = a.bufferView !== undefined ? readView(a.bufferView, a.byteOffset ?? 0, a.componentType, per, a.count) : new Array(a.count * per).fill(0);
    if (a.sparse) {
      const which = readView(a.sparse.indices.bufferView, a.sparse.indices.byteOffset ?? 0, a.sparse.indices.componentType, 1, a.sparse.count);
      const values = readView(a.sparse.values.bufferView, a.sparse.values.byteOffset ?? 0, a.componentType, per, a.sparse.count);
      for (let i = 0; i < which.length; i++) for (let k = 0; k < per; k++) out[which[i]! * per + k] = values[i * per + k]!;
    }
    return out;
  };

  const parts = new Map<string, GlbPart>();
  const shapeNames: string[] = [];
  (json.nodes as any[]).forEach((node) => {
    const part: GlbPart = {
      name: String(node.name ?? ""),
      translation: node.translation ?? [0, 0, 0],
      rotation: node.rotation ?? [0, 0, 0, 1],
      scale: node.scale ?? [1, 1, 1],
      primitives: [],
      children: (node.children ?? []).map((c: number) => String(json.nodes[c].name ?? "")),
      extras: node.extras && typeof node.extras === "object" ? node.extras : {},
    };
    if (node.mesh !== undefined) {
      const mesh = json.meshes[node.mesh];
      const names: string[] = mesh.extras?.targetNames ?? [];
      for (const prim of mesh.primitives as any[]) {
        const positions = Float32Array.from(accessor(prim.attributes.POSITION));
        const indices = prim.indices !== undefined ? Uint32Array.from(accessor(prim.indices)) : Uint32Array.from({ length: positions.length / 3 }, (_, i) => i);
        const shapes = new Map<string, Float32Array>();
        (prim.targets ?? []).forEach((target: any, i: number) => {
          const name = names[i];
          if (name === undefined || target.POSITION === undefined) return;
          shapes.set(name, Float32Array.from(accessor(target.POSITION)));
          if (!shapeNames.includes(name)) shapeNames.push(name);
        });
        const attributes = Object.keys(prim.attributes);
        const partOfPoint = prim.attributes._PART !== undefined ? Uint8Array.from(accessor(prim.attributes._PART)) : null;
        part.primitives.push({ positions, indices, shapes, attributes, partOfPoint });
      }
    }
    parts.set(part.name, part);
  });
  return { parts, shapeNames };
};

/** The points of a primitive with a face on it: the rest points plus every named shape times its value. */
export const posed = (prim: GlbPrimitive, shapes: Readonly<Record<string, number>>): Float32Array => {
  const out = Float32Array.from(prim.positions);
  for (const [name, offsets] of prim.shapes) {
    const w = shapes[name] ?? 0;
    if (w === 0) continue;
    for (let i = 0; i < out.length; i++) out[i]! += offsets[i]! * w;
  }
  return out;
};

/**
 * How much of an eyeball shows from straight in front, counted on the eyeball's own points: a point
 * shows when nothing of the skin lies in front of it. `skin` are the head's points with a face on;
 * `eye` the eyeball's points in the head's own space. Gives the count of points that show and of the
 * front points looked at.
 */
export const eyeShowing = (skin: Float32Array, indices: Uint32Array, eye: Float32Array): { showing: number; front: number; showingPoints: number[] } => {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, sumZ = 0;
  const n = eye.length / 3;
  for (let i = 0; i < n; i++) {
    minX = Math.min(minX, eye[i * 3]!);
    maxX = Math.max(maxX, eye[i * 3]!);
    minY = Math.min(minY, eye[i * 3 + 1]!);
    maxY = Math.max(maxY, eye[i * 3 + 1]!);
    sumZ += eye[i * 3 + 2]!;
  }
  const midZ = sumZ / n;
  // The triangles of the skin that lie over the eye, seen from the front.
  const near: number[] = [];
  for (let t = 0; t < indices.length; t += 3) {
    const a = indices[t]! * 3, b = indices[t + 1]! * 3, c = indices[t + 2]! * 3;
    const x0 = Math.min(skin[a]!, skin[b]!, skin[c]!), x1 = Math.max(skin[a]!, skin[b]!, skin[c]!);
    const y0 = Math.min(skin[a + 1]!, skin[b + 1]!, skin[c + 1]!), y1 = Math.max(skin[a + 1]!, skin[b + 1]!, skin[c + 1]!);
    if (x1 < minX || x0 > maxX || y1 < minY || y0 > maxY) continue;
    near.push(a, b, c);
  }
  let showing = 0;
  let front = 0;
  const showingPoints: number[] = [];
  for (let i = 0; i < n; i++) {
    const px = eye[i * 3]!, py = eye[i * 3 + 1]!, pz = eye[i * 3 + 2]!;
    if (pz <= midZ) continue; // the back half never shows from the front
    front += 1;
    let covered = false;
    for (let t = 0; t < near.length && !covered; t += 3) {
      const a = near[t]!, b = near[t + 1]!, c = near[t + 2]!;
      const ax = skin[a]!, ay = skin[a + 1]!, bx = skin[b]!, by = skin[b + 1]!, cx = skin[c]!, cy = skin[c + 1]!;
      const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(d) < 1e-14) continue;
      const u = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / d;
      const v = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / d;
      const w = 1 - u - v;
      if (u < 0 || v < 0 || w < 0) continue;
      const z = u * skin[a + 2]! + v * skin[b + 2]! + w * skin[c + 2]!;
      if (z > pz) covered = true;
    }
    if (!covered) {
      showing += 1;
      showingPoints.push(i);
    }
  }
  return { showing, front, showingPoints };
};

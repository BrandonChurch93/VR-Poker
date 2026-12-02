// Reads a head's binary glTF: the points of the head mesh at rest, its triangles, and every face
// shape by NAME as the moves it adds to the points. Nothing here knows a point's number ahead of
// time: the scorer finds lips and teeth from the shapes' names and from where the points are.
import fs from "node:fs";

const COMPONENTS = { 5120: [Int8Array, 1], 5121: [Uint8Array, 1], 5122: [Int16Array, 2], 5123: [Uint16Array, 2], 5125: [Uint32Array, 4], 5126: [Float32Array, 4] };
const WIDTH = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

function readView(json, bin, viewIndex, componentType, count, width, byteOffset = 0) {
  const view = json.bufferViews[viewIndex];
  const [Kind, size] = COMPONENTS[componentType];
  const start = (view.byteOffset || 0) + byteOffset;
  const stride = view.byteStride || size * width;
  const out = new Kind(count * width);
  const dv = new DataView(bin.buffer, bin.byteOffset + start, Math.max(0, (count - 1) * stride + size * width));
  const get = { 5120: "getInt8", 5121: "getUint8", 5122: "getInt16", 5123: "getUint16", 5125: "getUint32", 5126: "getFloat32" }[componentType];
  for (let i = 0; i < count; i++) for (let k = 0; k < width; k++) out[i * width + k] = dv[get](i * stride + k * size, true);
  return out;
}

function readAccessor(json, bin, index) {
  const a = json.accessors[index];
  const width = WIDTH[a.type];
  const [Kind] = COMPONENTS[a.componentType];
  let out = a.bufferView === undefined ? new Kind(a.count * width) : readView(json, bin, a.bufferView, a.componentType, a.count, width, a.byteOffset || 0);
  if (a.sparse) {
    const idx = readView(json, bin, a.sparse.indices.bufferView, a.sparse.indices.componentType, a.sparse.count, 1, a.sparse.indices.byteOffset || 0);
    const val = readView(json, bin, a.sparse.values.bufferView, a.componentType, a.sparse.count, width, a.sparse.values.byteOffset || 0);
    for (let i = 0; i < idx.length; i++) for (let k = 0; k < width; k++) out[idx[i] * width + k] = val[i * width + k];
  }
  return out;
}

/** Load the head mesh of a .glb: { positions, indices, shapes: Map(name -> Float32Array of moves), names }. */
export function loadHead(file) {
  const buf = fs.readFileSync(file);
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error(`${file}: not a binary glTF`);
  const jsonLength = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLength).toString("utf8"));
  const bin = buf.subarray(20 + jsonLength + 8);
  // The head is the mesh that carries named shapes; if several do, the one with most points.
  let best = null;
  for (const mesh of json.meshes) {
    const names = (mesh.extras && mesh.extras.targetNames) || [];
    const prim = mesh.primitives[0];
    if (!names.length || !prim.targets) continue;
    const count = json.accessors[prim.attributes.POSITION].count;
    if (!best || count > best.count) best = { mesh, names, prim, count };
  }
  if (!best) throw new Error(`${file}: no mesh with named shapes`);
  if (best.mesh.primitives.length !== 1) throw new Error(`${file}: the head mesh has ${best.mesh.primitives.length} parts; one is expected`);
  const positions = readAccessor(json, bin, best.prim.attributes.POSITION);
  const indices = readAccessor(json, bin, best.prim.indices);
  const shapes = new Map();
  best.names.forEach((name, i) => shapes.set(name, readAccessor(json, bin, best.prim.targets[i].POSITION)));
  return { file, positions, indices, shapes, names: best.names, points: best.count };
}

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
  return parseHead(fs.readFileSync(file), file);
}

export function parseHead(buf, file) {
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error(`${file}: not a binary glTF`);
  const jsonLength = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLength).toString("utf8"));
  const bin = buf.subarray(20 + jsonLength + 8);
  // The head is the mesh that carries named shapes; if several do, the one with most points.
  let best = null;
  for (const mesh of json.meshes) {
    if (mesh.name === "teeth_upper" || mesh.name === "teeth_lower") continue;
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
  const head = { file, positions, indices, shapes, names: best.names, points: best.count };
  // pipeline/mouth/teeth_nodes.py removes both rows from the head on split files.
  // Don't mistake the gums still in that draw for teeth, even if the row was lost.
  const part = best.prim.attributes._PART;
  const split = json.nodes?.some(n => n.name === "teeth_upper" || n.name === "teeth_lower")
    || json.meshes.some(m => m.extras?.by === "pipeline/mouth/teeth_nodes.py")
    || (best.mesh.extras.mouthInside && part !== undefined && !readAccessor(json, bin, part).includes(1));
  if (split) attachUpperTeeth(head, best.mesh, json, bin);
  return head;
}

// Reassemble the split upper row in memory only. Both draws must share a frame:
// the common parent's transform cancels, and neither child has a local transform.
// Keep the head's own vertex numbers and shape list; the row has only the targets
// that actually move it, not the same target order as the head.
function attachUpperTeeth(head, mesh, json, bin) {
  const fail = reason => { throw new Error(`${head.file}: teeth_upper: ${reason}`); };
  const nodes = json.nodes || [];
  const rows = nodes.filter(n => n.name === "teeth_upper");
  if (rows.length !== 1) fail("expected one named upper row");
  const row = rows[0], teeth = json.meshes[row.mesh];
  if (teeth?.name !== "teeth_upper" || teeth.primitives?.length !== 1) fail("expected its own upper-teeth mesh with one primitive");
  const h = nodes.findIndex(n => json.meshes[n.mesh] === mesh);
  const r = nodes.indexOf(row);
  const roots = json.scenes?.[json.scene ?? 0]?.nodes || [];
  if (h < 0 || !roots.some(i => nodes[i]?.children?.includes(h) && nodes[i].children.includes(r)))
    fail("not attached beside the head under the same scene root");
  if ([nodes[h], row].some(n => n.matrix || n.translation || n.rotation || n.scale || n.skin !== undefined))
    fail("expected untransformed siblings in the head's local frame");

  const prim = teeth.primitives[0], names = teeth.extras?.targetNames || [];
  const read = (index, type) => {
    const a = json.accessors[index];
    if (!a?.count || a.type !== type || (type === "VEC3" ? a.componentType !== 5126 : ![5121, 5123, 5125].includes(a.componentType)))
      fail(`invalid ${type} accessor`);
    const data = readAccessor(json, bin, index);
    if (!data.every(Number.isFinite)) fail("non-finite geometry");
    return data;
  };
  const positions = read(prim.attributes?.POSITION, "VEC3");
  const indices = read(prim.indices, "SCALAR");
  const points = positions.length / 3;
  if (indices.length % 3 || indices.some(i => !Number.isInteger(i) || i < 0 || i >= points)) fail("invalid triangles");
  if (names.length !== (prim.targets?.length ?? 0) || new Set(names).size !== names.length || names.some(n => !head.shapes.has(n)))
    fail("invalid named morph targets");
  const join = (a, b) => {
    const out = new Float32Array(a.length + positions.length);
    out.set(a);
    if (b) out.set(b, a.length);
    return out;
  };
  for (const [name, values] of head.shapes) {
    const i = names.indexOf(name);
    const delta = i < 0 ? null : read(prim.targets[i].POSITION, "VEC3");
    if (delta && delta.length !== positions.length) fail(`wrong number of deltas for ${name}`);
    head.shapes.set(name, join(values, delta));
  }
  const triangles = new Uint32Array(head.indices.length + indices.length);
  triangles.set(head.indices);
  for (let i = 0; i < indices.length; i++) triangles[head.indices.length + i] = head.points + indices[i];
  head.indices = triangles;
  head.positions = join(head.positions, positions);
  head.upperTeethStart = head.points;
  head.points += points;
}

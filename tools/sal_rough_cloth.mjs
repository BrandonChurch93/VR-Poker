#!/usr/bin/env node
// `npm run sal:roughcloth` (node tools/sal_rough_cloth.mjs [glb] [out]): reads the rough body file and writes
// down the colour its build painted on Sal's tie, to src/scenes/sal/built/rough.cloth.json, a committed file.
//
// Why (B2026 (2)): on the rough tier the tie, the shirt, the vest and the hands are one mesh, sal_body, each
// part's colour painted on its corners (COLOR_0). tests/scene.sal.collar.test.ts counts the tie's knot in that
// mesh by place and by colour. The colour was a band set by hand in the test; when b13717c7 tuned the tie's
// colour the band no longer held it and the row read 0 triangles of a knot that had not moved. The row now
// reads the tie's colour from this file, so a tune of the colour is followed by this command and not by an
// edit of the test.
//
// How the tie is told from the rest here, without a colour: the file lays only the tie on its one picture,
// sal_tie_stripes_rough (the tie's stripes); every other corner of sal_body carries one and the same UV, a
// plain texel of that picture. So the tie is: the triangles of sal_body with a corner off that shared UV.
// The tool stops with a plain line when that no longer tells a tie (no picture of that name, no shared UV,
// no such triangle), or when a triangle that is not the tie has the tie's colour (the colour would then not
// tell the knot from the shirt).
//
// Written: the sha256 of the file read; the count of the tie's triangles; over those triangles' mean corner
// colours (linear, as the file holds them): the mean, the least and greatest red, and the least and greatest
// of green over red and of blue over red (the tie's shade changes along it, its hue does not).
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const glbPath = resolve(process.argv[2] ?? resolve(root, "public/assets/men/sal-body.rough.glb"));
const outPath = resolve(process.argv[3] ?? resolve(root, "src/scenes/sal/built/rough.cloth.json"));
const MESH = "sal_body";
const PICTURE = "sal_tie_stripes_rough";

const stop = (line) => {
  console.error(`sal:roughcloth STOPPED: ${line}`);
  process.exit(1);
};

const raw = readFileSync(glbPath);
if (raw.toString("ascii", 0, 4) !== "glTF") stop(`${glbPath} is not a .glb file`);
const jsonLen = raw.readUInt32LE(12);
const gltf = JSON.parse(raw.toString("utf8", 20, 20 + jsonLen));
const binOff = 20 + jsonLen;
const bin = raw.subarray(binOff + 8, binOff + 8 + raw.readUInt32LE(binOff));
const COMP_SIZE = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 };
const TYPE_CNT = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const readAccessor = (i) => {
  const acc = gltf.accessors[i];
  const bv = gltf.bufferViews[acc.bufferView];
  const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const cnt = TYPE_CNT[acc.type];
  const cs = COMP_SIZE[acc.componentType];
  const stride = bv.byteStride ?? cnt * cs;
  const out = acc.componentType === 5126 ? new Float32Array(acc.count * cnt) : new Uint32Array(acc.count * cnt);
  for (let k = 0; k < acc.count; k++) {
    for (let c = 0; c < cnt; c++) {
      const p = off + k * stride + c * cs;
      out[k * cnt + c] =
        acc.componentType === 5126
          ? bin.readFloatLE(p)
          : acc.componentType === 5121
            ? bin.readUInt8(p)
            : acc.componentType === 5123
              ? bin.readUInt16LE(p)
              : bin.readUInt32LE(p);
    }
  }
  return { data: out, cnt };
};

const mesh = (gltf.meshes ?? []).find((m) => m.name === MESH);
if (!mesh) stop(`no mesh named ${MESH} in ${glbPath}`);
const prim = mesh.primitives[0];
const material = gltf.materials?.[prim.material];
const texture = gltf.textures?.[material?.pbrMetallicRoughness?.baseColorTexture?.index ?? -1];
const picture = gltf.images?.[texture?.source ?? -1];
if (!picture || picture.name !== PICTURE) stop(`${MESH} is not laid on a picture named ${PICTURE} (found ${picture?.name ?? "none"})`);
if (prim.attributes.COLOR_0 === undefined || prim.attributes.TEXCOORD_0 === undefined) stop(`${MESH} has no COLOR_0 or no TEXCOORD_0`);
const col = readAccessor(prim.attributes.COLOR_0);
const uv = readAccessor(prim.attributes.TEXCOORD_0).data;
const idx = readAccessor(prim.indices).data;
const corners = uv.length / 2;
const tris = idx.length / 3;

// The one UV that the corners which are not the tie share: the UV most corners carry.
const uvCount = new Map();
for (let v = 0; v < corners; v++) {
  const key = `${uv[v * 2]},${uv[v * 2 + 1]}`;
  uvCount.set(key, (uvCount.get(key) ?? 0) + 1);
}
const [sharedKey, sharedCorners] = [...uvCount.entries()].sort((a, b) => b[1] - a[1])[0];
if (sharedCorners * 2 <= corners) stop(`${MESH} has no UV shared by more than half its corners (most shared: ${sharedCorners} of ${corners})`);
const onTie = (v) => `${uv[v * 2]},${uv[v * 2 + 1]}` !== sharedKey;

// The same sum, in the same order, as tests/scene.sal.collar.test.ts makes for a triangle's mean colour.
const meanColour = (t) => {
  const a = idx[t * 3], b = idx[t * 3 + 1], c = idx[t * 3 + 2];
  const n = col.cnt;
  return [
    (col.data[a * n] + col.data[b * n] + col.data[c * n]) / 3,
    (col.data[a * n + 1] + col.data[b * n + 1] + col.data[c * n + 1]) / 3,
    (col.data[a * n + 2] + col.data[b * n + 2] + col.data[c * n + 2]) / 3,
  ];
};

const tie = [];
for (let t = 0; t < tris; t++) if (onTie(idx[t * 3]) || onTie(idx[t * 3 + 1]) || onTie(idx[t * 3 + 2])) tie.push(t);
if (tie.length === 0) stop(`no triangle of ${MESH} has a corner off the shared UV ${sharedKey}: the file lays no tie on ${PICTURE}`);

const range = () => [Infinity, -Infinity];
const widen = (r, v) => {
  if (v < r[0]) r[0] = v;
  if (v > r[1]) r[1] = v;
};
const red = range(), greenOverRed = range(), blueOverRed = range();
const sum = [0, 0, 0];
for (const t of tie) {
  const [r, g, b] = meanColour(t);
  if (!(r > 0)) stop(`a triangle of the tie (${t}) has no red at all; green over red cannot be taken`);
  sum[0] += r; sum[1] += g; sum[2] += b;
  widen(red, r);
  widen(greenOverRed, g / r);
  widen(blueOverRed, b / r);
}
const within = (r, v) => v >= r[0] && v <= r[1];
const isTieColour = ([r, g, b]) => r > 0 && within(red, r) && within(greenOverRed, g / r) && within(blueOverRed, b / r);
const tieSet = new Set(tie);
let elsewhere = 0;
for (let t = 0; t < tris; t++) if (!tieSet.has(t) && isTieColour(meanColour(t))) elsewhere++;
if (elsewhere > 0) stop(`${elsewhere} triangles of ${MESH} that are not the tie have the tie's colour; the colour does not tell the tie from the rest`);

const repoPath = relative(root, glbPath).split("\\").join("/");
const record = {
  about:
    "Made by `npm run sal:roughcloth` (tools/sal_rough_cloth.mjs) from the rough body file. Do not edit by hand; after any change of that file run the command again and commit this file with it. tie: the colour the build painted on the corners (COLOR_0, linear) of the tie's triangles in mesh sal_body, taken over each triangle's mean corner colour: mean, the least and greatest red, the least and greatest green over red and blue over red. The tie's triangles are those with a corner off the one UV all other corners share (only the tie is laid on the picture sal_tie_stripes_rough). tests/scene.sal.collar.test.ts counts the tie's knot by place and by this colour, and holds this file to the sha256 of the file on the disk.",
  from: { file: repoPath.startsWith("..") ? glbPath : repoPath, sha256: createHash("sha256").update(raw).digest("hex") },
  mesh: MESH,
  triangles: tris,
  tie: {
    picture: PICTURE,
    sharedUv: sharedKey.split(",").map(Number),
    triangles: tie.length,
    mean: sum.map((s) => s / tie.length),
    red,
    greenOverRed,
    blueOverRed,
    sameColourElsewhere: elsewhere,
  },
};
writeFileSync(outPath, JSON.stringify(record, null, 1) + "\n");
console.log(
  `sal:roughcloth: ${record.from.file} sha256 ${record.from.sha256.slice(0, 12)}: tie ${tie.length} of ${tris} triangles, mean [${record.tie.mean.map((v) => v.toFixed(4)).join(", ")}], red ${red.map((v) => v.toFixed(4)).join("..")}, g/r ${greenOverRed.map((v) => v.toFixed(4)).join("..")}, b/r ${blueOverRed.map((v) => v.toFixed(4)).join("..")}, same colour elsewhere ${elsewhere} -> ${relative(root, outPath)}`,
);

// B2960 (1)(c): At Sal's F1.03 frame 124 laugh, brown patches under both eyes
// (m80 boxes L: x 90-128, y 98-110; R: x 191-234, y 98-114; F1 laughing cell copy bar:
// L=96 px, R=6 px -> bar <= 126 px = copy L 96 px + 30 px width) are driven by
// rest vertex normals pointing sharply downward (ny < -0.35) and dark albedo/normalMap
// spots in the under-eye skin band (|x| in [18, 58] mm, y in [-22, -4] mm, z > 15 mm)
// that mouthSmile + cheekSquint lift into the overhead key light.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

interface UnderEyeMetrics {
  steepDownVerts: number;
  minNy: number;
  darkAlbVerts: number;
  minAlbLum: number;
  harshNrmVerts: number;
  minNrmG: number;
}

function measureUnderEyeNormalsAndMaps(tier: "film" | "rough"): UnderEyeMetrics {
  const glbPath = resolve(`public/assets/men/sal-head.${tier}.glb`);
  const script = `
import io, json, struct, sys
import numpy as np
from PIL import Image

data = open(sys.argv[1], 'rb').read()
jlen = struct.unpack_from('<I', data, 12)[0]
gltf = json.loads(data[20:20+jlen].decode('utf-8'))
blen = struct.unpack_from('<I', data, 20+jlen)[0]
blob = data[20+jlen+8 : 20+jlen+8+blen]
def read_acc(idx):
    acc = gltf['accessors'][idx]; cnt = acc['count']
    c = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[acc['type']]
    dt = {5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}[acc['componentType']]
    bv = gltf['bufferViews'][acc['bufferView']]
    arr = np.frombuffer(blob, dtype=dt, count=cnt*c, offset=bv.get('byteOffset',0)+acc.get('byteOffset',0))
    return arr.reshape(cnt, c) if c > 1 else arr
mesh = next(m for m in gltf['meshes'] if m.get('extras', {}).get('targetNames'))
prim = mesh['primitives'][0]
pos = read_acc(prim['attributes']['POSITION'])
nrm = read_acc(prim['attributes']['NORMAL'])
uv  = read_acc(prim['attributes']['TEXCOORD_0'])
part = read_acc(prim['attributes']['_PART'])
alb_i = next(i for i, im in enumerate(gltf['images']) if 'albedo' in im.get('name',''))
nrm_i = next(i for i, im in enumerate(gltf['images']) if 'normal' in im.get('name',''))
def load_img(ii):
    bv = gltf['bufferViews'][gltf['images'][ii]['bufferView']]
    return np.array(Image.open(io.BytesIO(blob[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB'))
alb = load_img(alb_i)
nmp = load_img(nrm_i)
H, W, _ = alb.shape
H2, W2, _ = nmp.shape
m = (part == 0) & (np.abs(pos[:,0]) >= 0.018) & (np.abs(pos[:,0]) <= 0.058) & (pos[:,1] >= -0.022) & (pos[:,1] <= -0.004) & (pos[:,2] > 0.015)
us = np.clip((uv[m,0] * W).astype(int), 0, W-1)
vs = np.clip((uv[m,1] * H).astype(int), 0, H-1)
a = alb[vs, us]
al = 0.2126*a[:,0] + 0.7152*a[:,1] + 0.0722*a[:,2]
us2 = np.clip((uv[m,0] * W2).astype(int), 0, W2-1)
vs2 = np.clip((uv[m,1] * H2).astype(int), 0, H2-1)
nm = nmp[vs2, us2]
print(json.dumps({
    'steepDownVerts': int((nrm[m,1] < -0.35).sum()),
    'minNy': float(nrm[m,1].min()),
    'darkAlbVerts': int((al < 115.0).sum()),
    'minAlbLum': float(al.min()),
    'harshNrmVerts': int((nm[:,1] < 110).sum()),
    'minNrmG': int(nm[:,1].min()),
}))
`;
  return JSON.parse(execFileSync("python3", ["-c", script, glbPath], { encoding: "utf8" }).trim());
}

describe("B2960 (1)(c): Sal laugh under-eye brown patches (albedo + normal)", () => {
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: no steep downward rest normals (ny < -0.35), dark albedo (< 115 Lum), or harsh normalMap (G < 110) in laugh under-eye band`, () => {
      const m = measureUnderEyeNormalsAndMaps(tier);
      console.log(
        `MEASURED B2960(1c) ${tier} under-eye: steepDown=${m.steepDownVerts} minNy=${m.minNy.toFixed(2)} | darkAlb=${m.darkAlbVerts} minAlbLum=${m.minAlbLum.toFixed(1)} | harshNrm=${m.harshNrmVerts} minNrmG=${m.minNrmG}`
      );
      expect(m.steepDownVerts, `${tier} steep downward rest normals (ny < -0.35)`).toBe(0);
      expect(m.darkAlbVerts, `${tier} dark albedo verts (< 115 Lum)`).toBe(0);
      expect(m.harshNrmVerts, `${tier} harsh normalMap verts (G < 110)`).toBe(0);
    });
  }
});

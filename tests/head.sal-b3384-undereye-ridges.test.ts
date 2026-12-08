// B3384 (2) / B3400: Film under-eye ridges & morphed vertex normals in mouthSmileL/R + cheekSquintL/R.
// Rendered pixel check (b3384-undereye-row.mjs, 640x480 fov=13.3 dart=0, R_under x=190..265 y=228..268, Copy F1=90/3000):
//   5b5c4448c: laugh_peak <75 = 831/3000, D2.10 <75 = 775/3000 (FAIL)
//   trial    : laugh_peak <75 = 638/3000, D2.10 <75 = 242/3000, 0 px moved at rest (PASS)
// This unit row enforces that mouthSmileL/R and cheekSquintL/R carry NORMAL morph targets easing
// downward-facing under-eye normals at D2.10 so the cheek lift does not shade into dark horizontal bands.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

interface UnderEyeMorphNormStats {
  missingNormalTargets: string[];
  rDownVerts: number;
  rP10Ny: number;
  lDownVerts: number;
  lP10Ny: number;
}

function measureFilmUnderEyeMorphNormals(): UnderEyeMorphNormStats {
  const glbPath = resolve("public/assets/men/sal-head.film.glb");
  const script = `
import json, struct, sys
import numpy as np

raw = open(sys.argv[1], 'rb').read()
jlen = struct.unpack_from('<I', raw, 12)[0]
gltf = json.loads(raw[20:20+jlen].decode('utf-8'))
blen = struct.unpack_from('<I', raw, 20+jlen)[0]
blob = raw[20+jlen+8 : 20+jlen+8+blen]

def read_acc(idx):
    acc = gltf['accessors'][idx]; cnt = acc['count']
    c = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[acc['type']]
    dt = {5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}[acc['componentType']]
    out = np.zeros((cnt, c) if c > 1 else cnt, dtype=dt)
    if 'bufferView' in acc:
        bv = gltf['bufferViews'][acc['bufferView']]
        arr = np.frombuffer(blob, dtype=dt, count=cnt*c, offset=bv.get('byteOffset',0)+acc.get('byteOffset',0))
        out[:] = arr.reshape(cnt, c) if c > 1 else arr
    if 'sparse' in acc:
        sp = acc['sparse']
        ibv = gltf['bufferViews'][sp['indices']['bufferView']]
        idt = {5121:np.uint8,5123:np.uint16,5125:np.uint32}[sp['indices']['componentType']]
        idx_arr = np.frombuffer(blob, dtype=idt, count=sp['count'], offset=ibv.get('byteOffset',0)+sp['indices'].get('byteOffset',0))
        vbv = gltf['bufferViews'][sp['values']['bufferView']]
        val_arr = np.frombuffer(blob, dtype=dt, count=sp['count']*c, offset=vbv.get('byteOffset',0)+sp['values'].get('byteOffset',0)).reshape(sp['count'], c)
        out[idx_arr] = val_arr
    return out

hm = next(m for m in gltf['meshes'] if m.get('extras', {}).get('targetNames'))
prim = hm['primitives'][0]
pos = read_acc(prim['attributes']['POSITION'])
nrm = read_acc(prim['attributes']['NORMAL'])
part = read_acc(prim['attributes']['_PART'])
names = hm['extras']['targetNames']; tidx = {n:i for i,n in enumerate(names)}

req = ['mouthSmileLeft', 'mouthSmileRight', 'cheekSquintLeft', 'cheekSquintRight']
missing = [k for k in req if 'NORMAL' not in prim['targets'][tidx[k]]]
ws = {'mouthSmileLeft': 0.78, 'mouthSmileRight': 0.78, 'cheekSquintLeft': 1.00, 'cheekSquintRight': 1.00}
n_eff = nrm.copy()
for k, w in ws.items():
    t = prim['targets'][tidx[k]]
    if 'NORMAL' in t:
        n_eff += w * read_acc(t['NORMAL'])
n_eff /= np.maximum(np.linalg.norm(n_eff, axis=1, keepdims=True), 1e-8)

mR = (part == 0) & (pos[:,0] <= -0.018) & (pos[:,0] >= -0.058) & (pos[:,1] >= -0.032) & (pos[:,1] <= -0.009) & (pos[:,2] > 0.015)
mL = (part == 0) & (pos[:,0] >=  0.018) & (pos[:,0] <=  0.058) & (pos[:,1] >= -0.032) & (pos[:,1] <= -0.009) & (pos[:,2] > 0.015)
print(json.dumps({
    'missingNormalTargets': missing,
    'rDownVerts': int((n_eff[mR, 1] < -0.15).sum()),
    'rP10Ny': float(np.percentile(n_eff[mR, 1], 10)),
    'lDownVerts': int((n_eff[mL, 1] < -0.15).sum()),
    'lP10Ny': float(np.percentile(n_eff[mL, 1], 10)),
}))
`;
  return JSON.parse(execFileSync("python3", ["-c", script, glbPath], { encoding: "utf8" }).trim());
}

describe("B3384 (2): Sal film under-eye ridges & NORMAL morph targets at D2.10", () => {
  it("mouthSmileL/R and cheekSquintL/R carry NORMAL targets that ease downward under-eye normals", () => {
    const s = measureFilmUnderEyeMorphNormals();
    console.log(
      `MEASURED B3384(2) film under-eye normals: missing=[${s.missingNormalTargets.join(",")}] R_down(< -0.15)=${s.rDownVerts} p10Ny=${s.rP10Ny.toFixed(2)} | L_down=${s.lDownVerts} p10Ny=${s.lP10Ny.toFixed(2)}`,
    );
    expect(s.missingNormalTargets, "missing NORMAL morph targets").toEqual([]);
    expect(s.rDownVerts, "R under-eye downward morphed normals (ny < -0.15)").toBeLessThanOrEqual(12);
    expect(s.lDownVerts, "L under-eye downward morphed normals (ny < -0.15)").toBeLessThanOrEqual(12);
  });
});

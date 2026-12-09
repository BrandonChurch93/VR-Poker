// B3303 (1) / B3360: Lower-lip inner-rim dip over mouth width at D2.10 f9
// (jawOpen 0.3963 + mouthSmile L/R + mouthUpperUp/LowerDown + mouthShrugLower + sal_cigarClench + cheekSquint).
// Copy F1 2D reference: dip/W = 0.085, riseR = 0.0 px.
// Red on 093b2f614 (film maxDip=8.49 mm dip/W=0.177 riseR=9.34 mm; rough maxDip=5.96 mm dip/W=0.124 riseR=4.78 mm).
// Green on m178 (film maxDip=5.88 mm dip/W=0.123 riseR=6.06 mm; rough maxDip=0.79 mm dip/W=0.016 riseR=0.00 mm).
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

interface LipDipMetrics {
  maxDipMm: number;
  widthMm: number;
  dipOverW: number;
  riseRMm: number;
}

function measureLowerLipDip(tier: "film" | "rough"): LipDipMetrics {
  const glbPath = resolve(`public/assets/men/sal-head.${tier}.glb`);
  const script = `
import json, struct, sys
import numpy as np

D210_F9 = {
    'jawOpen': 0.3963,
    'mouthSmileLeft': 0.6275, 'mouthSmileRight': 0.5647,
    'mouthUpperUpLeft': 0.2314, 'mouthUpperUpRight': 0.1647,
    'mouthLowerDownLeft': 0.0314, 'mouthLowerDownRight': 0.0314,
    'mouthShrugLower': 0.05, 'sal_cigarClench': 1.0,
    'cheekSquintLeft': 0.7882, 'cheekSquintRight': 0.7882,
}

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
part = read_acc(prim['attributes']['_PART'])
names = hm['extras']['targetNames']; tidx = {n:i for i,n in enumerate(names)}
jo = read_acc(prim['targets'][tidx['jawOpen']]['POSITION'])
p = pos.copy()
for k, w in D210_F9.items():
    if k in tidx and w:
        p += w * read_acc(prim['targets'][tidx[k]]['POSITION'])

m = (part == 0) & (jo[:,1] < -0.006) & (pos[:,1] >= -0.096) & (pos[:,1] <= -0.074) & (pos[:,2] > 0.035) & (np.abs(pos[:,0]) <= 0.032)
pts = p[m]
bins_x, bins_y = [], []
for bx in range(-24, 25, 4):
    bm = (pts[:,0]*1000 >= bx-2) & (pts[:,0]*1000 < bx+2)
    if bm.sum() >= 2:
        bins_x.append(bx)
        bins_y.append(float(np.max(pts[bm, 1]*1000)))
bx = np.array(bins_x, dtype=float); by = np.array(bins_y, dtype=float)
chord = by[0] + (by[-1] - by[0]) * (bx - bx[0]) / (bx[-1] - bx[0])
dip = chord - by
w = float(bx[-1] - bx[0])
print(json.dumps({
    'maxDipMm': float(dip.max()),
    'widthMm': w,
    'dipOverW': float(dip.max() / w),
    'riseRMm': float(by[-1] - by.min()),
}))
`;
  return JSON.parse(execFileSync("python3", ["-c", script, glbPath], { encoding: "utf8" }).trim());
}

describe("B3303 (1) / B3360: Sal lower-lip inner-rim dip at D2.10 f9", () => {
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: lower-lip dip/W <= 0.1235 and right-side rise <= 6.50 mm`, () => {
      const m = measureLowerLipDip(tier);
      console.log(
        `MEASURED B3303 ${tier}: maxDip=${m.maxDipMm.toFixed(2)}mm W=${m.widthMm.toFixed(1)}mm dip/W=${m.dipOverW.toFixed(3)} riseR=${m.riseRMm.toFixed(2)}mm`,
      );
      expect(m.dipOverW, `${tier} lower-lip dip/W`).toBeLessThanOrEqual(0.1235);
      expect(m.riseRMm, `${tier} lower-lip riseR (mm)`).toBeLessThanOrEqual(6.50);
    });
  }
});

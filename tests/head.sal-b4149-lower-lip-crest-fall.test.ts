// B4149: Sal lower-lip crest fall (+2 -> +22 mm) and dip to floor (+18..+34 mm) at F1.03 f124 laugh.
// Red on m294 base (film t4: fall=3.66mm, dip=3.66mm; rough t2: fall=2.92mm, dip=3.57mm).
// Bar at half: film fall<=1.83mm & dip<=1.83mm; rough fall<=1.46mm & dip<=1.79mm.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

interface CrestMetrics {
  yPlus2Mm: number;
  yPlus22Mm: number;
  fall2to22Mm: number;
  dipToFloorMm: number;
}

function measureLaughCrestFall(tier: "film" | "rough"): CrestMetrics {
  const glbPath = resolve(`public/assets/men/sal-head.${tier}.glb`);
  const script = `
import json, struct, sys
import numpy as np

F103_F124 = {
    'eyeLookInLeft': 0.0855, 'eyeLookUpLeft': 0.2454,
    'eyeLookInRight': 0.0819, 'eyeLookUpRight': 0.2454,
    'jawOpen': 0.2957,
    'mouthSmileLeft': 0.78, 'mouthSmileRight': 0.78,
    'mouthFrownLeft': 0.4, 'mouthFrownRight': 0.4,
    'mouthShrugLower': 0.6,
    'mouthLowerDownLeft': 0.0788, 'mouthLowerDownRight': 0.0788,
    'mouthUpperUpLeft': 0.1183, 'mouthUpperUpRight': 0.1183,
    'browInnerUp': 0.12, 'browOuterUpLeft': 0.52, 'browOuterUpRight': 0.11,
    'cheekSquintLeft': 0.6, 'cheekSquintRight': 0.6,
    'noseSneerLeft': 0.14, 'noseSneerRight': 0.14,
    'sal_cigarClench': 1.0, 'sal_laughUpperLip': 0.9949,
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
pos = read_acc(prim['attributes']['POSITION']).astype(np.float64)
part = read_acc(prim['attributes']['_PART'])
names = hm['extras']['targetNames']; tidx = {n:i for i,n in enumerate(names)}
jo = read_acc(prim['targets'][tidx['jawOpen']]['POSITION']).astype(np.float64)
p = pos.copy()
for k, w in F103_F124.items():
    if k in tidx and w:
        p += w * read_acc(prim['targets'][tidx[k]]['POSITION']).astype(np.float64)

ll = (part == 0) & (jo[:,1] < -0.011) & (p[:,2] > 0.032) & (p[:,1] > -0.110) & (p[:,1] < -0.075)
pts = p[ll] * 1000.0
crest = {}
for xc in [+2, +18, +22, +26, +30, +34]:
    sel = pts[(pts[:,0] >= xc - 2.5) & (pts[:,0] <= xc + 2.5)]
    crest[xc] = float(sel[:,1].max())
floor_min = min(crest[x] for x in [+18, +22, +26, +30, +34])
print(json.dumps({
    'yPlus2Mm': crest[+2],
    'yPlus22Mm': crest[+22],
    'fall2to22Mm': crest[+2] - crest[+22],
    'dipToFloorMm': crest[+2] - floor_min,
}))
`;
  return JSON.parse(execFileSync("python3", ["-c", script, glbPath], { encoding: "utf8" }).trim());
}

describe("B4149: Sal lower-lip crest fall at F1.03 f124 laugh (bar at half)", () => {
  it("film: fall(+2->+22) <= 1.83 mm and dip to floor <= 1.83 mm", () => {
    const m = measureLaughCrestFall("film");
    console.log(`MEASURED B4149 film: y(+2)=${m.yPlus2Mm.toFixed(2)}mm y(+22)=${m.yPlus22Mm.toFixed(2)}mm fall=${m.fall2to22Mm.toFixed(2)}mm dip=${m.dipToFloorMm.toFixed(2)}mm`);
    expect(m.fall2to22Mm, "film crest fall +2->+22").toBeLessThanOrEqual(1.83);
    expect(m.dipToFloorMm, "film dip to floor").toBeLessThanOrEqual(1.83);
  });

  it("rough: fall(+2->+22) <= 1.46 mm and dip to floor <= 1.79 mm", () => {
    const m = measureLaughCrestFall("rough");
    console.log(`MEASURED B4149 rough: y(+2)=${m.yPlus2Mm.toFixed(2)}mm y(+22)=${m.yPlus22Mm.toFixed(2)}mm fall=${m.fall2to22Mm.toFixed(2)}mm dip=${m.dipToFloorMm.toFixed(2)}mm`);
    expect(m.fall2to22Mm, "rough crest fall +2->+22").toBeLessThanOrEqual(1.46);
    expect(m.dipToFloorMm, "rough dip to floor").toBeLessThanOrEqual(1.79);
  });
});

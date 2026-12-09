import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

interface RoughRollMetrics {
  rollVerts: number;
  jumpP50: number;
  jumpP90: number;
  jumpMax: number;
  darkRedRightUpLid: number;
  darkRedRightUpLidListed: number;
  minRightUpLidLum: number;
}

function measureRoughRoll(): RoughRollMetrics {
  const glbPath = resolve(process.cwd(), 'public/assets/men/sal-head.rough.glb');
  const listPath = resolve(process.cwd(), 'tests/head.sal-b2936-lash-line-verts.json');
  const script = `
import io, json, struct
import numpy as np
from PIL import Image

data = open(${JSON.stringify(glbPath)}, 'rb').read()
jlen = struct.unpack_from('<I', data, 12)[0]
gltf = json.loads(data[20:20+jlen].decode('utf-8'))
blen = struct.unpack_from('<I', data, 20+jlen)[0]
blob = data[20+jlen+8 : 20+jlen+8+blen]

lash_json = json.load(open(${JSON.stringify(listPath)}))
lash_set = set(lash_json['rough']['L'] + lash_json['rough']['R'])

def read_acc(idx):
    acc = gltf['accessors'][idx]; cnt = acc['count']
    c = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[acc['type']]
    dt = {5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}[acc['componentType']]
    bv = gltf['bufferViews'][acc['bufferView']]
    arr = np.frombuffer(blob, dtype=dt, count=cnt*c, offset=bv.get('byteOffset',0)+acc.get('byteOffset',0))
    return arr.reshape(cnt, c).copy() if c > 1 else arr.copy()

mesh = next(m for m in gltf['meshes'] if m.get('extras', {}).get('targetNames'))
prim = mesh['primitives'][0]
pos = read_acc(prim['attributes']['POSITION'])
nrm = read_acc(prim['attributes']['NORMAL'])
uv  = read_acc(prim['attributes']['TEXCOORD_0'])
part = read_acc(prim['attributes']['_PART'])
idx = read_acc(prim['indices']).reshape(-1, 3)

alb_i = next(i for i, im in enumerate(gltf['images']) if 'albedo' in im.get('name',''))
bv = gltf['bufferViews'][gltf['images'][alb_i]['bufferView']]
alb = np.array(Image.open(io.BytesIO(blob[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB'))

adj = [set() for _ in range(len(pos))]
for a, b, c in idx:
    adj[a].update((b, c)); adj[b].update((a, c)); adj[c].update((a, b))

m_roll = (part == 0) & (np.abs(pos[:,0]) >= 0.018) & (np.abs(pos[:,0]) <= 0.058) & (pos[:,1] >= -0.028) & (pos[:,1] <= -0.008) & (pos[:,2] > 0.015)
jumps = []
for vi in np.where(m_roll)[0]:
    for nb in adj[vi]:
        if m_roll[nb]:
            jumps.append(float(np.linalg.norm(nrm[vi] - nrm[nb])))

m_ul = (part == 0) & (pos[:,0] >= 0.020) & (pos[:,0] <= 0.038) & (pos[:,1] >= 0.0015) & (pos[:,1] <= 0.0065) & (pos[:,2] > 0.028)
ul_inds = np.where(m_ul)[0]
au = np.clip((uv[ul_inds,0]*alb.shape[1]).astype(int), 0, alb.shape[1]-1)
av = np.clip((uv[ul_inds,1]*alb.shape[0]).astype(int), 0, alb.shape[0]-1)
a = alb[av, au]
lum = 0.2126*a[:,0] + 0.7152*a[:,1] + 0.0722*a[:,2]
dark_red = (a[:,0].astype(int) > a[:,1].astype(int) + 45) & (lum < 110.0)
dark_red_unlisted = [int(v) for v, dr in zip(ul_inds, dark_red) if dr and int(v) not in lash_set]
dark_red_listed = [int(v) for v, dr in zip(ul_inds, dark_red) if dr and int(v) in lash_set]

print(json.dumps({
    'rollVerts': int(m_roll.sum()),
    'jumpP50': float(np.median(jumps)),
    'jumpP90': float(np.percentile(jumps, 90)),
    'jumpMax': float(max(jumps)),
    'darkRedRightUpLid': len(dark_red_unlisted),
    'darkRedRightUpLidListed': len(dark_red_listed),
    'minRightUpLidLum': float(lum.min()),
}))
`;
  return JSON.parse(execFileSync('python3', ['-c', script], { encoding: 'utf8' }).trim());
}

describe('B2965: Sal rough under-eye roll smoothness and right upper-lid red line', () => {
  it('rough: smooth under-eye roll normals (edge jump p90 <= 0.45, max <= 1.00) and 0 unlisted dark-red right upper-lid verts at nose', () => {
    const m = measureRoughRoll();
    console.log(
      `MEASURED B2965 rough roll: verts=${m.rollVerts} jumpP50=${m.jumpP50.toFixed(3)} jumpP90=${m.jumpP90.toFixed(3)} jumpMax=${m.jumpMax.toFixed(3)} | R_uplid darkRedUnlisted=${m.darkRedRightUpLid} listed=${m.darkRedRightUpLidListed} minLum=${m.minRightUpLidLum.toFixed(1)}`
    );
    expect(m.jumpP90, 'rough under-eye roll normal jump p90').toBeLessThanOrEqual(0.45);
    expect(m.jumpMax, 'rough under-eye roll normal jump max').toBeLessThanOrEqual(1.00);
    expect(m.darkRedRightUpLid, 'rough right upper-lid unlisted dark-red verts at nose').toBe(0);
  });
});

import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

interface ForeheadMetrics {
  filmMaxDiff: number;
  filmOver4: number;
  filmOver8: number;
  roughMaxDiff: number;
  roughOver4: number;
  roughOver8: number;
}

function measureForeheadAgainst73f(): ForeheadMetrics {
  const root = process.cwd();
  const script = `
import io, json, struct, subprocess, numpy as np
from PIL import Image

ROOT = ${JSON.stringify(root)}
out = {}
for tier in ['film', 'rough']:
    raw73 = subprocess.check_output(['git', '-C', ROOT, 'show', f'73f2fef20:public/assets/men/sal-head.{tier}.glb'])
    rawCur = open(f'{ROOT}/public/assets/men/sal-head.{tier}.glb', 'rb').read()
    def sample_fh(raw):
        jlen = struct.unpack_from('<I', raw, 12)[0]
        gltf = json.loads(raw[20:20+jlen])
        blob = raw[20+jlen+8:]
        mesh = next(m for m in gltf['meshes'] if m.get('extras', {}).get('targetNames'))
        prim = mesh['primitives'][0]
        def ra(idx):
            acc = gltf['accessors'][idx]; bv = gltf['bufferViews'][acc['bufferView']]
            c = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[acc['type']]
            dt = {5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32}[acc['componentType']]
            arr = np.frombuffer(blob, dtype=dt, count=acc['count']*c, offset=bv.get('byteOffset',0)+acc.get('byteOffset',0))
            return arr.reshape(acc['count'], c) if c > 1 else arr
        pos = ra(prim['attributes']['POSITION'])
        uv  = ra(prim['attributes']['TEXCOORD_0'])
        part = ra(prim['attributes']['_PART'])
        alb_i = next(i for i, im in enumerate(gltf['images']) if 'albedo' in im.get('name',''))
        bv = gltf['bufferViews'][gltf['images'][alb_i]['bufferView']]
        alb = np.asarray(Image.open(io.BytesIO(blob[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB'), dtype=np.int16)
        fh = (part == 0) & (pos[:,1] >= 0.028) & (pos[:,1] <= 0.095) & (np.abs(pos[:,0]) < 0.065) & (pos[:,2] > 0.02)
        H, W, _ = alb.shape
        u = np.clip((uv[fh,0]*W).astype(int), 0, W-1)
        v = np.clip((uv[fh,1]*H).astype(int), 0, H-1)
        return alb[v, u]
    f73 = sample_fh(raw73)
    fCur = sample_fh(rawCur)
    diff = np.abs(fCur - f73).max(axis=1)
    out[f'{tier}MaxDiff'] = int(diff.max())
    out[f'{tier}Over4'] = int((diff > 4).sum())
    out[f'{tier}Over8'] = int((diff > 8).sum())
print(json.dumps(out))
`;
  return JSON.parse(execFileSync('python3', ['-c', script], { encoding: 'utf8' }).trim());
}

describe('B3004 (2): Sal forehead albedo unchanged vs 73f2fef20', () => {
  it('film and rough: 0 forehead vertices differ by > 4 RGB levels from 73f2fef20', () => {
    const m = measureForeheadAgainst73f();
    console.log(
      `MEASURED B3004(2) forehead vs 73f2fef20: film(max=${m.filmMaxDiff}, >4=${m.filmOver4}, >8=${m.filmOver8}) | rough(max=${m.roughMaxDiff}, >4=${m.roughOver4}, >8=${m.roughOver8})`
    );
    expect(m.filmOver4, 'film forehead verts >4 from 73f2fef20').toBe(0);
    expect(m.roughOver4, 'rough forehead verts >4 from 73f2fef20').toBe(0);
  });
});

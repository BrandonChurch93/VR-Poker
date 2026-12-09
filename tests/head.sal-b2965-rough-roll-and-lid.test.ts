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
  lashB2965: {
    count: number;
    minYMm: number;
    maxYMm: number;
    minLum: number;
    maxRG: number;
    maxDarkRG: number;
  };
  matchB2965: {
    listed: number;
    matched: number;
    missing: number;
    ambiguous: number;
    maxDistMm: number;
    tolMm: number;
  };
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
b2965_pts = lash_json['roughB2965']
tol_mm = float(lash_json.get('matchToleranceMm', 0.01))
tol_m = tol_mm / 1000.0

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

p0_idx = np.where(part == 0)[0]
p0_pos = pos[p0_idx].astype(np.float64)
b2965_list = []
missing = 0
ambiguous = 0
max_dist_mm = 0.0
for pt in b2965_pts:
    target = np.array(pt, dtype=np.float64)
    dists = np.linalg.norm(p0_pos - target, axis=1)
    hits = np.where(dists <= tol_m)[0]
    if len(hits) == 0:
        missing += 1
    elif len(hits) > 1:
        ambiguous += 1
    else:
        b2965_list.append(int(p0_idx[hits[0]]))
        d_mm = float(dists[hits[0]] * 1000.0)
        if d_mm > max_dist_mm:
            max_dist_mm = d_mm
b2965_set = set(b2965_list)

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
dark_red_unlisted = [int(v) for v, dr in zip(ul_inds, dark_red) if dr and int(v) not in b2965_set]
dark_red_listed = [int(v) for v, dr in zip(ul_inds, dark_red) if dr and int(v) in b2965_set]

l_arr = np.array(b2965_list, dtype=int)
if len(l_arr) > 0:
    lu = np.clip((uv[l_arr,0]*alb.shape[1]).astype(int), 0, alb.shape[1]-1)
    lv = np.clip((uv[l_arr,1]*alb.shape[0]).astype(int), 0, alb.shape[0]-1)
    la = alb[lv, lu].astype(float)
    llum = 0.2126*la[:,0] + 0.7152*la[:,1] + 0.0722*la[:,2]
    lrg = la[:,0] - la[:,1]
    ldark_rg = lrg[llum < 110.0]
    lash_out = {
        'count': int(len(l_arr)),
        'minYMm': float((pos[l_arr, 1] * 1000.0).min()),
        'maxYMm': float((pos[l_arr, 1] * 1000.0).max()),
        'minLum': float(llum.min()),
        'maxRG': float(lrg.max()),
        'maxDarkRG': float(ldark_rg.max()) if len(ldark_rg) else 0.0,
    }
else:
    lash_out = {'count': 0, 'minYMm': 999.0, 'maxYMm': -999.0, 'minLum': 0.0, 'maxRG': 999.0, 'maxDarkRG': 999.0}

print(json.dumps({
    'rollVerts': int(m_roll.sum()),
    'jumpP50': float(np.median(jumps)),
    'jumpP90': float(np.percentile(jumps, 90)),
    'jumpMax': float(max(jumps)),
    'darkRedRightUpLid': len(dark_red_unlisted),
    'darkRedRightUpLidListed': len(dark_red_listed),
    'minRightUpLidLum': float(lum.min()),
    'lashB2965': lash_out,
    'matchB2965': {
        'listed': len(b2965_pts),
        'matched': len(b2965_list),
        'missing': missing,
        'ambiguous': ambiguous,
        'maxDistMm': max_dist_mm,
        'tolMm': tol_mm,
    },
}))
`;
  return JSON.parse(execFileSync('python3', ['-c', script], { encoding: 'utf8' }).trim());
}

describe('B2965: Sal rough under-eye roll smoothness and right upper-lid red line', () => {
  it('rough Row 1: smooth under-eye roll normals (edge jump p90 <= 0.45, max <= 1.00) and 0 unlisted dark-red right upper-lid verts at nose', () => {
    const m = measureRoughRoll();
    console.log(
      `MEASURED B2965 rough roll: verts=${m.rollVerts} jumpP50=${m.jumpP50.toFixed(3)} jumpP90=${m.jumpP90.toFixed(3)} jumpMax=${m.jumpMax.toFixed(3)} | R_uplid darkRedUnlisted=${m.darkRedRightUpLid} listed=${m.darkRedRightUpLidListed} minLum=${m.minRightUpLidLum.toFixed(1)}`
    );
    expect(m.jumpP90, 'rough under-eye roll normal jump p90').toBeLessThanOrEqual(0.45);
    expect(m.jumpMax, 'rough under-eye roll normal jump max').toBeLessThanOrEqual(1.00);
    expect(m.darkRedRightUpLid, 'rough right upper-lid unlisted dark-red verts at nose').toBe(0);
  });

  it('rough Row 2 (B4295): roughB2965 lid-edge list count pinned (9), y in [1.82, 4.15] mm, Lum >= 70, darkened R-G <= 50', () => {
    const m = measureRoughRoll();
    const l = m.lashB2965;
    console.log(
      `MEASURED B4295 roughB2965 lash-line: count=${l.count} y=[${l.minYMm.toFixed(2)}, ${l.maxYMm.toFixed(2)}]mm minLum=${l.minLum.toFixed(1)} maxRG=${l.maxRG.toFixed(1)} maxDarkRG=${l.maxDarkRG.toFixed(1)}`
    );
    expect(l.count, 'roughB2965 lash-line vertex count').toBe(9);
    expect(l.minYMm, 'roughB2965 min y mm').toBeGreaterThanOrEqual(1.81);
    expect(l.maxYMm, 'roughB2965 max y mm').toBeLessThanOrEqual(4.16);
    expect(l.minLum, 'roughB2965 min Lum').toBeGreaterThanOrEqual(70.0);
    expect(l.maxDarkRG, 'roughB2965 darkened max R-G').toBeLessThanOrEqual(50.0);
  });

  it('rough Row 3 (B4347): every listed roughB2965 rest position matches uniquely within 0.01 mm', () => {
    const m = measureRoughRoll();
    const mt = m.matchB2965;
    console.log(
      `MEASURED B4347 roughB2965 rest-match: matched=${mt.matched}/${mt.listed} missing=${mt.missing} ambiguous=${mt.ambiguous} maxDist=${mt.maxDistMm.toFixed(6)}mm tol=${mt.tolMm.toFixed(2)}mm`
    );
    expect(mt.listed, 'roughB2965 listed count').toBe(9);
    expect(mt.missing, 'roughB2965 missing rest-place matches').toBe(0);
    expect(mt.ambiguous, 'roughB2965 ambiguous rest-place matches').toBe(0);
    expect(mt.matched, 'roughB2965 unique matched count').toBe(mt.listed);
    expect(mt.maxDistMm, 'roughB2965 max match dist mm').toBeLessThanOrEqual(mt.tolMm);
  });
});

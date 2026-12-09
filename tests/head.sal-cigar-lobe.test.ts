import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

interface CigarLobeMetrics {
  stubLineYmm: number;
  meanStubYmm: number;
  maxStubYmm: number;
  lobeMinYmm: number;
  lobeDropMm: number;
}

function measureCigarLobe(tier: 'film' | 'rough'): CigarLobeMetrics {
  const glbPath = join(process.cwd(), 'public/assets/men', `sal-head.${tier}.glb`);
  const script = `
import json, struct, sys
import numpy as np

data = open(sys.argv[1], 'rb').read()
jlen = struct.unpack_from('<I', data, 12)[0]
gltf = json.loads(data[20:20+jlen].decode('utf-8'))
blen = struct.unpack_from('<I', data, 20+jlen)[0]
bd = data[28+jlen:28+jlen+blen]

def read_acc(idx):
    a = gltf['accessors'][idx]
    nc = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    dt = {5126:np.float32, 5123:np.uint16, 5125:np.uint32, 5121:np.uint8}[a['componentType']]
    cnt = a['count'] * nc
    if 'bufferView' in a:
        bv = gltf['bufferViews'][a['bufferView']]
        off = bv.get('byteOffset',0) + a.get('byteOffset',0)
        arr = np.frombuffer(bd, dtype=dt, count=cnt, offset=off).copy()
    else:
        arr = np.zeros(cnt, dtype=dt)
    if 'sparse' in a:
        sp = a['sparse']
        ibv = gltf['bufferViews'][sp['indices']['bufferView']]
        ioff = ibv.get('byteOffset',0) + sp['indices'].get('byteOffset',0)
        idt = {5123:np.uint16, 5125:np.uint32, 5121:np.uint8}[sp['indices']['componentType']]
        inds = np.frombuffer(bd, dtype=idt, count=sp['count'], offset=ioff)
        vbv = gltf['bufferViews'][sp['values']['bufferView']]
        voff = vbv.get('byteOffset',0) + sp['values'].get('byteOffset',0)
        vals = np.frombuffer(bd, dtype=dt, count=sp['count']*nc, offset=voff).reshape(sp['count'], nc)
        arr2 = arr.reshape(-1, nc)
        arr2[inds] = vals
        arr = arr2.reshape(-1)
    return arr.reshape(-1, nc) if nc > 1 else arr

WEIGHTS = {
    'jawOpen': 0.2957, 'mouthSmileLeft': 0.78, 'mouthSmileRight': 0.78,
    'mouthFrownLeft': 0.4, 'mouthFrownRight': 0.4, 'mouthShrugLower': 0.6,
    'mouthLowerDownLeft': 0.0788, 'mouthLowerDownRight': 0.0788,
    'mouthUpperUpLeft': 0.1183, 'mouthUpperUpRight': 0.1183,
    'cheekSquintLeft': 0.6, 'cheekSquintRight': 0.6,
    'noseSneerLeft': 0.14, 'noseSneerRight': 0.14,
    'sal_cigarClench': 1.0, 'sal_laughUpperLip': 0.9949,
}

for m in gltf['meshes']:
    names = m.get('extras', {}).get('targetNames', [])
    if 'sal_cigarClench' not in names:
        continue
    prim = next(p for p in m['primitives'] if '_PART' in p['attributes'])
    pos = read_acc(prim['attributes']['POSITION']).astype(np.float64)
    part = read_acc(prim['attributes']['_PART']).astype(np.int32)
    p = pos.copy()
    for k, w in WEIGHTS.items():
        if k in names:
            ti = names.index(k)
            p += w * read_acc(prim['targets'][ti]['POSITION']).astype(np.float64)

    stub_bins = {}
    lobe_ys = []
    for v in range(len(pos)):
        if part[v] != 0:
            continue
        rx, ry, rz = pos[v] * 1000.0
        if not (-79.5 <= ry <= -72.0 and rz >= 37.0 and 20.0 <= rx <= 36.0):
            continue
        px, py, pz = p[v] * 1000.0
        if not (-76.0 <= py <= -58.0 and pz >= 30.0):
            continue
        if 30.0 <= px < 39.5:
            b = int(np.floor(px / 2.0)) * 2
            if b not in stub_bins or py < stub_bins[b]:
                stub_bins[b] = py
        elif 39.5 <= px <= 45.5 and pz >= 31.0:
            lobe_ys.append(py)

    stub_vals = [stub_bins[b] for b in sorted(stub_bins) if 30 <= b <= 38]
    stub_line = float(np.median(stub_vals))
    mean_stub = float(np.mean(stub_vals))
    max_stub = float(np.max(stub_vals))
    lobe_min = float(min(lobe_ys))
    lobe_drop = stub_line - lobe_min
    print(json.dumps({
        'stubLineYmm': round(stub_line, 3),
        'meanStubYmm': round(mean_stub, 3),
        'maxStubYmm': round(max_stub, 3),
        'lobeMinYmm': round(lobe_min, 3),
        'lobeDropMm': round(lobe_drop, 3),
    }))
    break
`;
  const out = execFileSync('python3', ['-c', script, glbPath], { encoding: 'utf-8' }).trim();
  return JSON.parse(out) as CigarLobeMetrics;
}

describe('Sal cigar-side upper-lip lobe and stub gap (B4441)', () => {
  it('film: upper-lip lobe beside the band does not drop > 2.50 mm below the stub lip line', () => {
    const m = measureCigarLobe('film');
    expect(m.lobeDropMm).toBeLessThanOrEqual(2.5);
  });

  it('rough: upper-lip lobe beside the band does not drop > 2.50 mm below the stub lip line', () => {
    const m = measureCigarLobe('rough');
    expect(m.lobeDropMm).toBeLessThanOrEqual(2.5);
  });

  it('film: upper lip over the cigar stub keeps ca90e5df4 gap gain (mean <= -63.80 mm, max <= -63.30 mm)', () => {
    const m = measureCigarLobe('film');
    expect(m.meanStubYmm).toBeLessThanOrEqual(-63.8);
    expect(m.maxStubYmm).toBeLessThanOrEqual(-63.3);
  });

  it('rough: upper lip over the cigar stub keeps ca90e5df4 gap gain (mean <= -66.00 mm, max <= -65.50 mm)', () => {
    const m = measureCigarLobe('rough');
    expect(m.meanStubYmm).toBeLessThanOrEqual(-66.0);
    expect(m.maxStubYmm).toBeLessThanOrEqual(-65.5);
  });
});

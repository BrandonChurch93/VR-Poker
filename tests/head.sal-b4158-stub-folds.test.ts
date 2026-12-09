import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

interface StubFoldMetrics {
  flippedTris: number;
  steepTris: number;
  zoneTris: number;
  minNormalZ: number;
  minNormalDot: number;
}

function measureStubFolds(tier: 'film' | 'rough'): StubFoldMetrics {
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

def tri_normals(P, inds):
    e1 = P[inds[:,1]] - P[inds[:,0]]
    e2 = P[inds[:,2]] - P[inds[:,0]]
    n = np.cross(e1, e2)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)

best = None
for m in gltf['meshes']:
    names = m.get('extras', {}).get('targetNames', [])
    if 'sal_cigarClench' not in names:
        continue
    ti = names.index('sal_cigarClench')
    for p in m['primitives']:
        pos = read_acc(p['attributes']['POSITION'])
        if best is None or len(pos) > len(best[0]):
            dpos = read_acc(p['targets'][ti]['POSITION'])
            inds = read_acc(p['indices']).reshape(-1, 3)
            part = read_acc(p['attributes']['_PART']).reshape(-1) if '_PART' in p['attributes'] else np.zeros(len(pos))
            best = (pos, dpos, inds, part)

pos, dpos, inds, part = best
head_tri = (part[inds[:,0]] == 0) & (part[inds[:,1]] == 0) & (part[inds[:,2]] == 0)
inds = inds[head_tri]
posed = pos + dpos
cent = posed[inds].mean(axis=1) * 1000.0
in_zone = (cent[:,0] >= 20.0) & (cent[:,0] <= 60.0) & (cent[:,1] >= -100.0) & (cent[:,1] <= -55.0) & (cent[:,2] >= 10.0)
n0 = tri_normals(pos, inds)
n1 = tri_normals(posed, inds)
dot = (n0 * n1).sum(axis=1)
front_zone = in_zone & (n0[:,2] > 0.1)
flip = front_zone & (n1[:,2] < 0.0)
steep = front_zone & (dot < 0.2)
print(json.dumps({
    'flippedTris': int(flip.sum()),
    'steepTris': int(steep.sum()),
    'zoneTris': int(front_zone.sum()),
    'minNormalZ': float(n1[front_zone, 2].min()) if front_zone.any() else 1.0,
    'minNormalDot': float(dot[front_zone].min()) if front_zone.any() else 1.0,
}))
`;
  return JSON.parse(execFileSync('python3', ['-c', script, glbPath], { encoding: 'utf8' }).trim());
}

describe('B4158 (2): Sal cigar-clench cheek/stub fold marks (0 flipped or steep-folded front tris in x=[20,60] y=[-100,-55] z>=10 mm)', () => {
  for (const tier of ['film', 'rough'] as const) {
    it(`${tier}: 0 flipped (nz < 0) and 0 steep-folded (dot < 0.2) front-facing head tris under sal_cigarClench`, () => {
      const m = measureStubFolds(tier);
      console.log(
        `MEASURED B4158(2) ${tier} stub-folds: zoneTris=${m.zoneTris} flippedTris=${m.flippedTris} steepTris=${m.steepTris} minNormalZ=${m.minNormalZ.toFixed(3)} minNormalDot=${m.minNormalDot.toFixed(3)}`
      );
      expect(m.flippedTris, `${tier} sal_cigarClench flipped stub tris`).toBe(0);
      expect(m.steepTris, `${tier} sal_cigarClench steep-folded stub tris`).toBe(0);
    });
  }
});

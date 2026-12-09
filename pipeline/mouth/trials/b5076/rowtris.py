"""B5094 (2), the cause as far as the file shows: the triangles of the piece (mesh 3) by the _PART of their three corners. A triangle with a corner of a
row (_PART 1 or 2) and a corner of another part would carry the rows' stored colour onto paint that is not the rows'. usage: rowtris.py <glb> [<glb> ...]"""
import sys, json, struct, numpy as np
from collections import Counter
def load(p):
    f = open(p, 'rb').read(); n = struct.unpack('<I', f[12:16])[0]; j = json.loads(f[20:20 + n]); bin_ = f[20 + n + 8:]
    def acc(i):
        a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; dt = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride') or np.dtype(dt).itemsize * k
        return np.frombuffer(bin_, dt, k * a['count'], off).reshape(a['count'], k) if st == np.dtype(dt).itemsize * k else np.array([np.frombuffer(bin_, dt, k, off + r * st) for r in range(a['count'])])
    pr = j['meshes'][3]['primitives']; assert len(pr) == 1
    return acc(pr[0]['indices'])[:, 0].reshape(-1, 3), acc(pr[0]['attributes']['_PART'])[:, 0].astype(int), j['meshes'][3].get('name')
for p in sys.argv[1:]:
    t, part, name = load(p); tp = part[t]; rowc = (tp == 1) | (tp == 2)
    allrow = rowc.all(1); some = rowc.any(1) & ~allrow; two = ((tp == 1).any(1) & (tp == 2).any(1))
    print(f"{p}: mesh 3 ({name}): triangles {len(t)}; with all three corners of one row: {int((allrow & ~two).sum())}; with corners of both rows: {int(two.sum())}; with a corner of a row AND a corner of another part: {int(some.sum())}")
    if some.any(): print("   those by their corners' parts:", dict(Counter(tuple(sorted(set(r.tolist()))) for r in tp[some])))

"""B4932 (c) bar 3 in the file: the rows of mesh 3's COLOR_0 that differ between two film files, by the row's _PART. usage: colrows.py <base.glb> <trial.glb>"""
import sys, json, struct, numpy as np
from collections import Counter
def load(p):
    f = open(p, 'rb').read(); n = struct.unpack('<I', f[12:16])[0]; j = json.loads(f[20:20 + n]); bin_ = f[20 + n + 8:]
    def acc(i):
        a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; dt = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride') or np.dtype(dt).itemsize * k
        return np.array([np.frombuffer(bin_, dt, k, off + r * st) for r in range(a['count'])])
    at = j['meshes'][3]['primitives'][0]['attributes']; return acc(at['COLOR_0']), acc(at['_PART'])[:, 0]
(ca, pa), (cb, pb) = load(sys.argv[1]), load(sys.argv[2])
d = (ca != cb).any(1); print(f"rows {len(ca)}; _PART the same in both: {bool((pa == pb).all())}; rows by _PART: {dict(sorted(Counter(pb.tolist()).items()))}")
print(f"COLOR_0 rows that differ: {int(d.sum())}; by _PART: {dict(sorted(Counter(pb[d].tolist()).items()))}; rows of _PART 2 that do not differ: {int(((pb == 2) & ~d).sum())}")
r = cb[d].astype(float) / np.maximum(ca[d].astype(float), 1e-9); print(f"the trial's colour over the base's on those rows (RGB): least {r[:, :3].min():.4f}, median {np.median(r[:, :3]):.4f}, greatest {r[:, :3].max():.4f}; dtype {ca.dtype}; rows of the trial at the top of the scale in any channel: {int((cb[d][:, :3] >= (1.0 if ca.dtype.kind == 'f' else np.iinfo(ca.dtype).max)).any(1).sum())}")

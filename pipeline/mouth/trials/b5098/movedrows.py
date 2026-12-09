"""B5098: what moved in the file between two film files of Vince's head, row for row by index (mesh 3, the head's draw): POSITION rows that differ, by
_PART; the lower row's teeth (the joined pieces of _PART 2 by the triangles), each with its middle (x, z), its top (y) and how far its rows moved; the
shapes whose place deltas differ, by name, with the rows' parts. Units: the file's own, printed in mm (x 1000). usage: movedrows.py <a.glb> <b.glb>"""
import sys, json, struct, numpy as np
from collections import Counter
def load(p):
    f = open(p, 'rb').read(); n = struct.unpack('<I', f[12:16])[0]; j = json.loads(f[20:20 + n]); bin_ = f[20 + n + 8:]
    def acc(i):
        a = j['accessors'][i]; DT = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; dt = DT[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        if 'bufferView' not in a:  # a sparse accessor: noughts but for the rows it names
            o = np.zeros((a['count'], k), dt); sp = a.get('sparse')
            if sp:
                bi = j['bufferViews'][sp['indices']['bufferView']]; bw = j['bufferViews'][sp['values']['bufferView']]
                ix = np.frombuffer(bin_, DT[sp['indices']['componentType']], sp['count'], bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0))
                o[ix] = np.frombuffer(bin_, dt, k * sp['count'], bw.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(sp['count'], k)
            return o
        bv = j['bufferViews'][a['bufferView']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride') or np.dtype(dt).itemsize * k
        if st == np.dtype(dt).itemsize * k: return np.frombuffer(bin_, dt, k * a['count'], off).reshape(a['count'], k).copy()
        return np.array([np.frombuffer(bin_, dt, k, off + r * st) for r in range(a['count'])])
    m = j['meshes'][3]; pr = m['primitives'][0]; at = pr['attributes']; names = m.get('extras', {}).get('targetNames') or [str(i) for i in range(len(pr.get('targets', [])))]
    return acc(at['POSITION']), acc(at['_PART'])[:, 0].astype(int), acc(pr['indices'])[:, 0].reshape(-1, 3), {names[i]: acc(t['POSITION']) for i, t in enumerate(pr.get('targets', []))}
(pa, qa, ta, sa), (pb, qb, tb, sb) = load(sys.argv[1]), load(sys.argv[2]); S = 1000.0 if np.abs(pa).max() < 5 else 1.0
d = np.abs(pa - pb).max(1) > 1e-7; print(f"rows {len(pa)}; triangles the same: {bool((ta == tb).all())}; _PART the same: {bool((qa == qb).all())}; POSITION rows that differ: {int(d.sum())}, by _PART {dict(sorted(Counter(qa[d].tolist()).items()))}; unit x {S:g} = mm")
par = np.arange(len(pa))
def find(x):
    while par[x] != x: par[x] = par[par[x]]; x = par[x]
    return x
low = qa == 2
for t in ta:
    if low[t].all():
        a, b, c = find(t[0]), find(t[1]), find(t[2]); par[b] = a; par[c] = a
roots = Counter(find(i) for i in np.nonzero(low)[0]); teeth = []
for r, n in roots.items():
    rows = np.array([i for i in np.nonzero(low)[0] if find(i) == r]); c = pa[rows].mean(0) * S; mv = (pb[rows] - pa[rows]) * S
    teeth.append((c[2], c[0], n, pa[rows][:, 1].max() * S, pb[rows][:, 1].max() * S, mv[:, 1].min(), mv[:, 1].max(), np.abs(mv[:, [0, 2]]).max()))
print(f"the lower row (_PART 2): rows {int(low.sum())}, teeth (joined pieces) {len(teeth)}; front to back:")
for z, x, n, ya, yb, m0, m1, mh in sorted(teeth, reverse=True): print(f"  x {x:+6.1f} z {z:+6.1f}: rows {n}; top y {ya:+.2f} -> {yb:+.2f}; rows moved in y {m0:+.2f} .. {m1:+.2f} mm, in x or z up to {mh:.2f}")
df = []
for k in sa:
    e = np.abs(sa[k] - sb[k]).max(1) > 1e-7
    if e.any(): df.append(f"  {k}: rows {int(e.sum())}, by _PART {dict(sorted(Counter(qa[e].tolist()).items()))}, greatest {np.abs(sa[k] - sb[k]).max() * S:.2f} mm")
print(f"shapes {len(sa)}; with a place delta that differs: {len(df)}"); print("\n".join(df))

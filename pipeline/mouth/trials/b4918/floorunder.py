#!/usr/bin/env python3
"""floorunder.py <label=head glb> ...: B4918 (3), a trace of the gate's row "the count has its eyes open: lower teeth pushed 6 mm down through the floor
of the mouth are counted" (tests/faces.head.vince.test.ts), no mend, no draw. Read from the file alone, at rest (no shape on): the head's one draw's part
numbers (extras.partNumbers); the counter's soft surface = the triangles whose first corner is skin or mouth_interior; its hard points = teeth_upper,
teeth_lower, tongue. For each lower-teeth point (one a place): the way straight down (file's -y) to the first triangle of the soft surface, and to the first
triangle of each other part, in mm; and how many soft triangles a ray straight down from it crosses in all (odd = the counter's "inside"), before and after
a push of 6 mm down."""
import sys, json, struct, numpy as np
def load(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bin0 = b[20 + n + 8:]
    def acc(i):
        a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; ct = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        st = bv.get('byteStride'); off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        if st and st != np.dtype(ct).itemsize * k: return np.array([np.frombuffer(bin0, ct, k, off + r * st) for r in range(a['count'])])
        return np.frombuffer(bin0, ct, a['count'] * k, off).reshape(a['count'], k) if k > 1 else np.frombuffer(bin0, ct, a['count'], off)
    mi = [i for i, m in enumerate(j['meshes']) if m['name'] == 'head'][0]; m = j['meshes'][mi]; pr = m['primitives'][0]
    ex = dict(m.get('extras') or {})
    for nd in j['nodes']:
        if nd.get('mesh') == mi: ex.update(nd.get('extras') or {})
    return acc(pr['attributes']['POSITION']).astype(float), acc(pr['indices']).reshape(-1, 3).astype(int), acc(pr['attributes']['_PART']).astype(int), ex.get('partNumbers')
def down(P0, T):   # rays from P0 along -y against triangles T (n,3,3): for each point the sorted distances of its crossings
    a, b, c = T[:, 0], T[:, 1], T[:, 2]; out = []
    for p in P0:
        # 2D point-in-triangle in xz
        def s(u, v): return (u[:, 0] - p[0]) * (v[:, 2] - p[2]) - (v[:, 0] - p[0]) * (u[:, 2] - p[2])
        d1, d2, d3 = s(a, b), s(b, c), s(c, a); hit = ((d1 >= 0) & (d2 >= 0) & (d3 >= 0)) | ((d1 <= 0) & (d2 <= 0) & (d3 <= 0)); hit &= (np.abs(d1 + d2 + d3) > 1e-18)
        w = d1[hit] + d2[hit] + d3[hit]; y = (d2[hit] * a[hit, 1] + d3[hit] * b[hit, 1] + d1[hit] * c[hit, 1]) / w; dist = p[1] - y; out.append(np.sort(dist))
    return out
for arg in sys.argv[1:]:
    lab, p = arg.split('=', 1); P, I, part, num = load(p); print(f"{lab}: points {len(P)}, triangles {len(I)}, partNumbers {num}")
    names = {v: k for k, v in num.items()}; first = part[I[:, 0]]; low = np.nonzero(part == num['teeth_lower'])[0]; _, u = np.unique(np.round(P[low], 7), axis=0, return_index=True); low = low[u]
    print(f"   lower-teeth points, one a place: {len(low)}; their y {P[low, 1].min() * 1000:.2f} to {P[low, 1].max() * 1000:.2f} mm")
    soft = np.isin(first, [num['skin'], num['mouth_interior']]); S = P[I[soft]]; cr = down(P[low], S)
    for push in (0.0, 0.006, 0.012, 0.020):
        below = np.array([int((c > push).sum()) for c in cr]); print(f"   pushed {push * 1000:.0f} mm down: lower-teeth points with an ODD count of soft triangles straight under them {int((below % 2 == 1).sum())}, even {int((below % 2 == 0).sum())} (of them with none under {int((below == 0).sum())})")
    for k in sorted(set(first.tolist())):
        T = P[I[first == k]]; d = down(P[low], T); fd = np.array([c[c > 1e-9][0] if (c > 1e-9).any() else np.nan for c in d]); ok = ~np.isnan(fd)
        print(f"   straight down to the first triangle of part {k} ({names.get(k, '?')}, {int((first == k).sum())} triangles): {int(ok.sum())} of {len(low)} points meet one" + (f"; the way: least {np.nanmin(fd) * 1000:.2f}, median {np.nanmedian(fd) * 1000:.2f}, greatest {np.nanmax(fd) * 1000:.2f} mm; within 6 mm: {int((fd[ok] <= 0.006).sum())}" if ok.any() else ""))

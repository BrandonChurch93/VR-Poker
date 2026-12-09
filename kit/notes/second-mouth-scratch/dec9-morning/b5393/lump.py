# SCRATCH lump.py (B5393 (4)): a READ, no build. The head mesh of the raw film head against the fitted one, point by point matched by the point's own UV
# (and, among points of one UV, the nearest at rest). Places at rest and at a face's shapes (rest + sum of weight x step). Units mm, the mesh's own frame.
import sys, json, struct, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, '/tmp/s100')
def load(p):
    d = open(p, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); o = 20 + n; m = struct.unpack('<I', d[o:o + 4])[0]; return j, d[o + 8:o + 8 + m]
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(j, b, i):
    a = j['accessors'][i]; n = NC[a['type']]
    if 'bufferView' not in a: arr = np.zeros((a['count'], n))
    else:
        v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride'); dt = np.dtype(CT[a['componentType']])
        if st and st != dt.itemsize * n: arr = np.stack([np.frombuffer(b, dt, n, o + k * st) for k in range(a['count'])])
        else: arr = np.frombuffer(b, dt, a['count'] * n, o).reshape(a['count'], n)
    arr = arr.astype(np.float64)
    if a.get('normalized'): arr = arr / {5121: 255.0, 5123: 65535.0, 5120: 127.0, 5122: 32767.0}[a['componentType']]
    if 'sparse' in a:
        s = a['sparse']; iv = j['bufferViews'][s['indices']['bufferView']]; idx = np.frombuffer(b, np.dtype(CT[s['indices']['componentType']]), s['count'], iv.get('byteOffset', 0) + s['indices'].get('byteOffset', 0))
        vv = j['bufferViews'][s['values']['bufferView']]; val = np.frombuffer(b, np.dtype(CT[a['componentType']]), s['count'] * n, vv.get('byteOffset', 0) + s['values'].get('byteOffset', 0)).reshape(s['count'], n); arr = arr.copy(); arr[idx] = val
    return arr
def head(p):
    j, b = load(p); m = [m for m in j['meshes'] if m.get('name') == 'head'][0]; pr = m['primitives'][0]; names = m.get('extras', {}).get('targetNames') or []
    P = acc(j, b, pr['attributes']['POSITION']) * 1000; UV = acc(j, b, pr['attributes']['TEXCOORD_0']); T = {names[k]: acc(j, b, t['POSITION']) * 1000 for k, t in enumerate(pr.get('targets', []))}
    F = acc(j, b, pr['indices']).astype(int).reshape(-1, 3)
    return P, UV, T, F, len(pr['primitives']) if False else 1
def pose(P, T, shapes):
    X = P.copy(); miss = []
    for k, w in shapes.items():
        if k in T: X = X + w * T[k]
        else: miss.append(k)
    return X, miss
raw, fit = sys.argv[1], sys.argv[2]
P0, U0, T0, F0, _ = head(raw); P1, U1, T1, F1, _ = head(fit)
print(f"raw: {len(P0)} points, {len(T0)} shapes; fitted: {len(P1)} points, {len(T1)} shapes; x {P1[:,0].min():.1f} to {P1[:,0].max():.1f}, y {P1[:,1].min():.1f} to {P1[:,1].max():.1f}, z {P1[:,2].min():.1f} to {P1[:,2].max():.1f} mm")
# match each fitted point to the raw point of the same UV that lies nearest at rest
key = lambda U: np.round(U * 1e6).astype(np.int64)
d0 = {}
for i, k in enumerate(map(tuple, key(U0))): d0.setdefault(k, []).append(i)
match = np.full(len(P1), -1)
for i, k in enumerate(map(tuple, key(U1))):
    c = d0.get(k)
    if c: match[i] = c[int(np.argmin(np.linalg.norm(P0[c] - P1[i], axis=1)))]
m = match >= 0; drest = np.linalg.norm(P1[m] - P0[match[m]], axis=1)
print(f"fitted points with a raw point of the same UV: {int(m.sum())} of {len(P1)}; of those moved at rest by over 0.01 mm: {int((drest > 0.01).sum())}, over 0.5 mm: {int((drest > 0.5).sum())}, greatest {drest.max():.2f} mm")
np.save('/tmp/s100/lump.match.npy', match)
for nm, sf in (("laugh's peak", '/tmp/hd/shapes.json'), ("laugh's hold", '/tmp/hd/shapes.hold.json'), ("spoken frame", '/tmp/hd/shapes.spoken.json')):
    sh = json.load(open(sf)); X0, mi0 = pose(P0, T0, sh); X1, mi1 = pose(P1, T1, sh)
    D = X1[m] - X0[match[m]]; dn = np.linalg.norm(D, axis=1); idx = np.nonzero(m)[0]
    print(f"{nm}: shapes not in the raw {mi0}, not in the fitted {mi1}; matched points that stand over 0.05 mm apart: {int((dn > 0.05).sum())}, over 0.5 mm: {int((dn > 0.5).sum())}, over 1 mm: {int((dn > 1).sum())}, greatest {dn.max():.2f} mm")
    w = dn > 0.5
    if w.any():
        Q = X1[m][w]; print(f"   those over 0.5 mm lie at x {Q[:,0].min():.1f} to {Q[:,0].max():.1f}, y {Q[:,1].min():.1f} to {Q[:,1].max():.1f}, z {Q[:,2].min():.1f} to {Q[:,2].max():.1f} mm; x under 0: {int((Q[:,0] < 0).sum())}, x over 0: {int((Q[:,0] > 0).sum())}")
        for lo, hi in ((-40, -30), (-30, -20), (-20, -10), (-10, 0), (0, 10), (10, 20), (20, 30), (30, 40)):
            s = (X1[m][:, 0] >= lo) & (X1[m][:, 0] < hi) & w
            if s.any(): print(f"      x {lo} to {hi}: {int(s.sum())} points, greatest {dn[s].max():.2f} mm, mean step of the fitted against the raw (x, y, z) {D[s].mean(axis=0).round(2).tolist()} mm, y {X1[m][s][:,1].min():.1f} to {X1[m][s][:,1].max():.1f}, z {X1[m][s][:,2].min():.1f} to {X1[m][s][:,2].max():.1f}")
    np.save(f"/tmp/s100/lump.{sf.split('/')[-1]}.npy", np.c_[idx, X1[m], D])

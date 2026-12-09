"""B5136 (3), bar (N1): no row of the file moves but that tooth's and its gum's. Two film files of Vince's head, row for row by index (mesh 3, the head's
draw). A row MOVES if its POSITION differs or any shape's place delta on it differs (over 1e-7 of the file's unit). The rows allowed: the fit's report
names the tooth's and the lowered gum's points by the piece's own rows (`lowerToothSink[0].toothPieceRows`, `.gumLowered.pieceRows`); the piece stands in
the file in its own order, so file row = piece row + one offset, read off the moved rows of _PART 2 (their least less the tooth's least piece row).
Printed beside, not barred: by the file's own places, each moved gum row's nearest lower tooth's middle in x, z.
usage: ownrows.py <refit.glb> <trial.glb> <trial's report json>"""
import sys, json, struct, numpy as np
from collections import Counter
def load(p):
    f = open(p, 'rb').read(); n = struct.unpack('<I', f[12:16])[0]; j = json.loads(f[20:20 + n]); bin_ = f[20 + n + 8:]
    def acc(i):
        a = j['accessors'][i]; DT = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; dt = DT[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        if 'bufferView' not in a:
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
e = json.load(open(sys.argv[3]))['lowerToothSink'][0]; T = e['toothPieceRows']; G = e['gumLowered']['pieceRows']
dp = np.abs(pa - pb).max(1) > 1e-7; ds = np.zeros(len(pa), bool); nsh = 0
for k in sa:
    x = np.abs(sa[k] - sb[k]).max(1) > 1e-7; ds |= x; nsh += int(x.any())
mv = dp | ds; print(f"rows {len(pa)}; triangles the same: {bool((ta == tb).all())}; _PART the same: {bool((qa == qb).all())}; unit x {S:g} = mm")
print(f"rows that move (POSITION or a shape's place delta): {int(mv.sum())}, by _PART {dict(sorted(Counter(qa[mv].tolist()).items()))}; POSITION alone {int(dp.sum())}, by _PART {dict(sorted(Counter(qa[dp].tolist()).items()))}; shapes with a delta that differs {nsh} of {len(sa)}")
m2 = np.nonzero(mv & (qa == 2))[0]; off = int(m2.min()) - min(T); allow = np.zeros(len(pa), bool); allow[np.array(T + G) + off] = True
print(f"the report: the tooth's piece rows {len(T)} ({min(T)}..{max(T)}), its gum's lowered piece rows {len(G)} ({min(G)}..{max(G)}); offset {off}: file rows the tooth's {min(T) + off}..{max(T) + off}, the gum's {min(G) + off}..{max(G) + off}")
print(f"the allowed rows by _PART: {dict(sorted(Counter(qa[allow].tolist()).items()))}")
out = mv & ~allow; print(f"(N1) rows that move and are NOT that tooth's or its gum's: {int(out.sum())}, by _PART {dict(sorted(Counter(qa[out].tolist()).items()))}" + (f"; rows {np.nonzero(out)[0][:20].tolist()}" if out.any() else ""))
print(f"allowed rows that do not move: {int((allow & ~mv).sum())}")
d = (pb - pa) * S; g = mv & (qa == 4); t = mv & (qa == 2)
for n, m in (("the tooth's rows", t), ("the gum's rows", g)):
    if m.any(): print(f"{n} that move: {int(m.sum())}; in y {d[m, 1].min():+.2f} .. {d[m, 1].max():+.2f} mm; in x up to {np.abs(d[m, 0]).max():.2f}, in z up to {np.abs(d[m, 2]).max():.2f}")
par = np.arange(len(pa))
def find(x):
    while par[x] != x: par[x] = par[par[x]]; x = par[x]
    return x
low = qa == 2
for tr in ta:
    if low[tr].all():
        a, b, c = find(tr[0]), find(tr[1]), find(tr[2]); par[b] = a; par[c] = a
lab = np.array([find(i) for i in np.nonzero(low)[0]]); rows = np.nonzero(low)[0]; roots = sorted(set(lab.tolist()))
mids = np.array([pa[rows[lab == r]][:, [0, 2]].mean(0) for r in roots]) * S; own = roots.index(find(int(m2[0])))
if g.any():
    gr = np.nonzero(g)[0]; near = (((pa[gr][:, [0, 2]] * S)[:, None, :] - mids[None]) ** 2).sum(2).argmin(1)
    print(f"beside, by the file's own places: the tooth's middle x {mids[own][0]:+.1f} z {mids[own][1]:+.1f}; of the {len(gr)} gum rows that move, nearest to that tooth's middle {int((near == own).sum())}, nearest to another's {int((near != own).sum())}" + (f" (those move in y {d[gr[near != own], 1].min():+.3f} .. {d[gr[near != own], 1].max():+.3f} mm)" if (near != own).any() else ""))

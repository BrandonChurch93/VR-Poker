#!/usr/bin/env python3
"""lipmove.py <unfitted.glb> <fitted.glb>: B4787 (8) and B4802 (2), (4), after pairdiff.py (its loaders are used). No draw.
  OTHER MESHES AND NODES: every mesh that is not the head (cigar, eyeballs): each attribute's and the indices' values against the unfitted's; the nodes.
  THE LEFT EYE'S BOX (x 10 to 75 mm, y -30 to 25 mm, z over -10 mm: lids, lower lid, the skin round the iris): skin points and triangles that differ.
  THE SKIN POINTS THE FIT MOVED: fitted skin points whose rest place the unfitted skin has not, each matched to the unfitted skin point with the same
  uv (nearest in place when several): how far it stands from it at rest and in Sal's laugh of tests/scene.sal.laugh-flap.browser (SAL_LAUGH: the
  shapes' deltas times the weights, both files), split in x, y, z; y is up, so y is the lips' edge's move up or down. In px: 4.2 px a mm at 13.3
  degrees upright and 2.1 px a mm at 26.3 on a 1080 px still from the seat's eye 1.1 m off (540 / tan(half the field) / 1100).
  THE CIGAR: the fitted skin points that moved and lie within 12 mm of the cigar's barrel axis line in x and y at the laugh."""
import sys, numpy as np
from collections import defaultdict
src = open(__file__.replace('lipmove.py', 'pairdiff.py')).read().split("a, b = head(sys.argv[1]), head(sys.argv[2])")[0]; exec(src)
box = lambda P: ('x %.1f..%.1f y %.1f..%.1f z %.1f..%.1f mm' % tuple(v * 1000 for j in range(3) for v in (P[:, j].min(), P[:, j].max()))) if len(P) else 'none'
ga, ra = load(sys.argv[1]); gb, rb = load(sys.argv[2]); a, b = head(sys.argv[1]), head(sys.argv[2])
print('OTHER MESHES:')
for ma in ga['meshes']:
    if 'jawOpen' in (ma.get('extras') or {}).get('targetNames', []): continue
    mb = next(m for m in gb['meshes'] if m['name'] == ma['name']); worst = 0.0; same = len(ma['primitives']) == len(mb['primitives'])
    for pa_, pb_ in zip(ma['primitives'], mb['primitives']):
        for k in pa_['attributes']:
            x, y = acc(ga, ra, pa_['attributes'][k]), acc(gb, rb, pb_['attributes'][k]); same &= x.shape == y.shape; worst = max(worst, float(np.abs(x - y).max()) if x.shape == y.shape else 9)
        x, y = acc(ga, ra, pa_['indices']), acc(gb, rb, pb_['indices']); same &= x.shape == y.shape and bool((x == y).all()); same &= pa_.get('material') == pb_.get('material')
    print(f"   {ma['name']}: {len(ma['primitives'])} piece(s); counts, indices and materials the same: {same}; greatest difference of any attribute's value {worst}")
na = {n.get('name'): {k: v for k, v in n.items() if k not in ('children', 'mesh')} for n in ga['nodes']}; nb = {n.get('name'): {k: v for k, v in n.items() if k not in ('children', 'mesh')} for n in gb['nodes']}
print('NODES: only in the fitted:', [(k, nb[k]) for k in nb if k not in na], '; shared nodes that differ:', [k for k in na if na[k] != nb.get(k)])
kp = lambda d, i: tuple(np.round(d['P'][i] * 1e6).astype(int)); ku = lambda d, i: tuple(np.round(d['UV'][i] * 1e6).astype(int))
ia, ib = np.nonzero(a['part'] == 0)[0], np.nonzero(b['part'] == 0)[0]
eye = lambda P: (P[:, 0] > 0.010) & (P[:, 0] < 0.075) & (P[:, 1] > -0.030) & (P[:, 1] < 0.025) & (P[:, 2] > -0.010)
ea, eb = ia[eye(a['P'][ia])], ib[eye(b['P'][ib])]; sa = defaultdict(list); [sa[(kp(a, i), ku(a, i))].append(i) for i in ea]; sb = defaultdict(list); [sb[(kp(b, i), ku(b, i))].append(i) for i in eb]
tb = {n: i for i, n in enumerate(b['names'])}; gm = 0.0
for k in sb:
    if k in sa:
        for t, n in enumerate(a['names']): gm = max(gm, float(np.abs(a['T'][t][sa[k][0]] - b['T'][tb[n]][sb[k][0]]).max()))
        gm = max(gm, float(np.abs(a['N'][sa[k][0]] - b['N'][sb[k][0]]).max()), float(np.abs(a['C'][sa[k][0]] - b['C'][sb[k][0]]).max()))
def tri(d, sel, kf):
    s = set()
    for t in d['F']:
        if (d['part'][t] == 0).all() and sel(d['P'][t]).all():
            k = [kf(v) for v in t]; m = min(range(3), key=lambda q: k[q]); s.add((k[m], k[(m + 1) % 3], k[(m + 2) % 3]))
    return s
ta, tf = tri(a, eye, lambda i: (kp(a, i), ku(a, i))), tri(b, eye, lambda i: (kp(b, i), ku(b, i)))
print(f"THE LEFT EYE'S BOX: skin points unfitted {len(ea)}, fitted {len(eb)}; (place, uv) only in the unfitted {sum(k not in sb for k in sa)}, only in the fitted {sum(k not in sa for k in sb)}; greatest difference of a normal, a colour or any shape's delta on the shared {gm:.7f}; triangles unfitted {len(ta)}, fitted {len(tf)}, only in one {len(ta ^ tf)}")
W = {'mouthSmileLeft': 0.78, 'mouthSmileRight': 0.78, 'cheekSquintLeft': 0.6, 'cheekSquintRight': 0.6, 'browOuterUpLeft': 0.52, 'browOuterUpRight': 0.11, 'browInnerUp': 0.12, 'noseSneerLeft': 0.14, 'noseSneerRight': 0.14,
     'jawOpen': 0.45, 'mouthLowerDownLeft': 0.16, 'mouthLowerDownRight': 0.16, 'mouthUpperUpLeft': 0.12, 'mouthUpperUpRight': 0.12}
def posed(d):
    P = d['P'].copy()
    for n, w in W.items(): P += w * d['T'][d['names'].index(n)]
    return P
Pa, Pb = posed(a), posed(b); placea = set(kp(a, i) for i in ia); ua = defaultdict(list); [ua[ku(a, i)].append(i) for i in ia]
new = [j for j in ib if kp(b, j) not in placea]; rows = []; nomatch = 0
for j in new:
    c = ua.get(ku(b, j))
    if not c: nomatch += 1; continue
    i = min(c, key=lambda i: np.linalg.norm(a['P'][i] - b['P'][j])); rows.append((j, i))
J = np.array([r[0] for r in rows]); I = np.array([r[1] for r in rows])
print(f"THE SKIN POINTS THE FIT MOVED: fitted skin points at places the unfitted skin has not {len(new)}; with an unfitted skin point of the same uv {len(rows)}, without {nomatch}")
for name, d in (('at rest', (b['P'][J] - a['P'][I]) * 1000), ("in the flap test's laugh", (Pb[J] - Pa[I]) * 1000)):
    L = np.linalg.norm(d, axis=1); up = b['P'][J][:, 1] > np.median(b['P'][J][:, 1])
    print(f"   {name}: move, mm: greatest {L.max():.2f}, median {np.median(L):.2f}, over 0.1 mm {int((L > 0.1).sum())} points, over 1 mm {int((L > 1).sum())}; x {d[:, 0].min():.2f}..{d[:, 0].max():.2f}, y (up) {d[:, 1].min():.2f}..{d[:, 1].max():.2f}, z (forward) {d[:, 2].min():.2f}..{d[:, 2].max():.2f}; median y {np.median(d[:, 1]):.2f} (= {np.median(d[:, 1]) * 4.2:.1f} px at 13.3 degrees, {np.median(d[:, 1]) * 2.1:.1f} px at 26.3); greatest down {d[:, 1].min() * 4.2:.1f} px and greatest up {d[:, 1].max() * 4.2:.1f} px at 13.3")
    for lip, m in (('upper lip (the points that the fit lowered at rest)', (b['P'][J] - a['P'][I])[:, 1] < -1e-6), ('lower lip (the points that the fit raised at rest)', (b['P'][J] - a['P'][I])[:, 1] > 1e-6)):
        if m.any(): print(f"      {lip}: {int(m.sum())} points; y move {name}: {d[m, 1].min():.2f}..{d[m, 1].max():.2f} mm, median {np.median(d[m, 1]):.2f} mm = {np.median(d[m, 1]) * 4.2:.1f} px at 13.3 and {np.median(d[m, 1]) * 2.1:.1f} px at 26.3; greatest {np.abs(d[m, 1]).max() * 4.2:.1f} px at 13.3 and {np.abs(d[m, 1]).max() * 2.1:.1f} px at 26.3; z move {d[m, 2].min():.2f}..{d[m, 2].max():.2f} mm; box at rest {box(b['P'][J][m])}")
np.save('/tmp/mi/mover/_moved.' + sys.argv[3] + '.npy', np.c_[b['P'][J], (b['P'][J] - a['P'][I]), (Pb[J] - Pa[I]), Pb[J]])
cg = next(n for n in gb['nodes'] if n.get('name', '').startswith('cigar')); ct = np.array(cg.get('translation', [0, 0, 0]))
near = np.linalg.norm((Pb[J] - ct)[:, :2], axis=1) < 0.012; d = (Pb[J] - Pa[I])[near] * 1000
print(f"THE CIGAR (its node at {np.round(ct * 1000, 1).tolist()} mm): moved skin points within 12 mm of it in x and y at the laugh: {int(near.sum())}" + (f"; their move at the laugh, mm: greatest {np.linalg.norm(d, axis=1).max():.2f}, x {d[:, 0].min():.2f}..{d[:, 0].max():.2f}, y {d[:, 1].min():.2f}..{d[:, 1].max():.2f}, z {d[:, 2].min():.2f}..{d[:, 2].max():.2f}" if near.any() else ''))

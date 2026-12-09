#!/usr/bin/env python3
"""liprim.py <label=head.glb> ...: the first block of tests/scene.sal.lip-rim.test.ts (B1705 (3)(a)) in python, the test's own zone and rule: the
clay_head part's points with |x| under 36 mm, y -98 to -81.5 mm, z over 25 mm AT REST; every edge of a triangle with both ends in the zone; the
edge's ends' jawOpen deltas' difference in mm; the greatest and the count over 3.0 (bars: at most 3.0 and 0). Printed beside: the edges over 3.0
with their ends' rest places and jawOpen deltas; how many points the zone holds; and, with two files named --pair <unfitted> <fitted>, for the
fitted file's edges over 3.0 the same two places' edge in the unfitted file (matched by uv)."""
import sys, json, struct, numpy as np
src = open(__file__.replace('liprim.py', 'pairdiff.py')).read().split("a, b = head(sys.argv[1]), head(sys.argv[2])")[0]; exec(src)
def read(p):
    d = head(p); P = d['P']; J = d['T'][d['names'].index('jawOpen')].astype(float); F = d['F']
    z = (np.abs(P[:, 0]) < 0.036) & (P[:, 1] > -0.098) & (P[:, 1] < -0.0815) & (P[:, 2] > 0.025)
    E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); E = np.unique(np.sort(E, axis=1), axis=0); E = E[z[E[:, 0]] & z[E[:, 1]]]
    part = np.linalg.norm(J[E[:, 0]] - J[E[:, 1]], axis=1) * 1000; return d, P, J, z, E, part
out = {}
args = [a for a in sys.argv[1:] if '=' in a]
for arg in args:
    label, p = arg.split('='); d, P, J, z, E, part = read(p); out[label] = (d, P, J, z, E, part)
    print(f"{label}: points in the zone {int(z.sum())} (of them part 0: {int((z & (d['part'] == 0)).sum())}), edges {len(E)}, greatest part {part.max():.2f} mm, over 3.0 mm: {int((part > 3.0).sum())}; over 2.7: {int((part > 2.7).sum())}")
    for k in np.nonzero(part > 3.0)[0]:
        a, b = E[k]; print(f"   edge {a}-{b} parts {part[k]:.3f} mm: rest ({P[a, 0] * 1000:.2f}, {P[a, 1] * 1000:.2f}, {P[a, 2] * 1000:.2f}) and ({P[b, 0] * 1000:.2f}, {P[b, 1] * 1000:.2f}, {P[b, 2] * 1000:.2f}) mm, parts {int(d['part'][a])} and {int(d['part'][b])}; jawOpen y {J[a, 1] * 1000:.3f} and {J[b, 1] * 1000:.3f}, z {J[a, 2] * 1000:.3f} and {J[b, 2] * 1000:.3f} mm")
if '--pair' in sys.argv:
    i = sys.argv.index('--pair'); u, f = sys.argv[i + 1], sys.argv[i + 2]; du, Pu, Ju, zu, Eu, pu = read(u); df, Pf, Jf, zf, Ef, pf = read(f)
    ku = {}; [ku.setdefault(tuple(np.round(du['UV'][n] * 1e6).astype(int)), n) for n in np.nonzero(du['part'] == 0)[0]]
    print("the fitted file's edges over 3.0 mm, the same edge in the unfitted file (ends matched by uv):")
    for k in np.nonzero(pf > 3.0)[0]:
        a, b = Ef[k]; ua, ub = ku.get(tuple(np.round(df['UV'][a] * 1e6).astype(int))), ku.get(tuple(np.round(df['UV'][b] * 1e6).astype(int)))
        if ua is None or ub is None: print(f"   edge {a}-{b}: no twin by uv"); continue
        pu_ = np.linalg.norm(Ju[ua] - Ju[ub]) * 1000
        print(f"   edge {a}-{b}: fitted parts {pf[k]:.3f} mm, unfitted {pu_:.3f} mm; rest y unfitted {Pu[ua, 1] * 1000:.3f} and {Pu[ub, 1] * 1000:.3f}, fitted {Pf[a, 1] * 1000:.3f} and {Pf[b, 1] * 1000:.3f} (the fit's rest move {(Pf[a, 1] - Pu[ua, 1]) * 1000:+.3f} and {(Pf[b, 1] - Pu[ub, 1]) * 1000:+.3f} mm); in the zone unfitted: {bool(zu[ua])} and {bool(zu[ub])}; jawOpen y unfitted {Ju[ua, 1] * 1000:.3f} and {Ju[ub, 1] * 1000:.3f}, fitted {Jf[a, 1] * 1000:.3f} and {Jf[b, 1] * 1000:.3f} mm")

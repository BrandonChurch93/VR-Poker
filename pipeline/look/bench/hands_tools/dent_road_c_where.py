# Where the edges over 34 degrees lie on the rough tier: the read beside (swell left out), the other cut, today's rings, 2.64 mm.
import sys, math, numpy as np
sys.path.insert(0, '/tmp/wp/dent')
import road_c_sum as C, rings_sum as RS, forms as FM
def where(flat, dep, mult, diag):
    C.FLAT = flat
    for f in C.FILES:
        side, tier = f.split('-')[0], f.split('.')[1]
        FM.dent_one = C.rib_dent(side)
        P, V, uf, last = RS.lay(side, tier, mult, C.FORM, dep); p, uv, tris = RS.mesh(P, V, uf, last, diag)
        v = uv[tris][:, :, 1]; tr = tris[(v > RS.V_LEAST[tier]).all(axis=1) & (v < 1.0).all(axis=1)]
        e1, e2 = p[tr[:, 1]] - p[tr[:, 0]], p[tr[:, 2]] - p[tr[:, 0]]; d1, d2 = uv[tr[:, 1]] - uv[tr[:, 0]], uv[tr[:, 2]] - uv[tr[:, 0]]
        det = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]
        au = (e1 * d2[:, 1:2] - e2 * d1[:, 1:2]) / det[:, None]; av = (-e1 * d2[:, 0:1] + e2 * d1[:, 0:1]) / det[:, None]
        rib = au * 134.0 - av * 120.0; rib /= np.linalg.norm(rib, axis=1)[:, None]
        keys = [tuple(np.round(q * 1e5).astype(int)) for q in p]; edges = {}
        for fi, t in enumerate(tr):
            for i in range(3): edges.setdefault(tuple(sorted((keys[t[i]], keys[t[(i + 1) % 3]]))), []).append((fi, t[i], t[(i + 1) % 3]))
        out = []
        for fs in edges.values():
            if len(fs) != 2: continue
            a = math.degrees(math.acos(min(1.0, abs(float(rib[fs[0][0]] @ rib[fs[1][0]])))))
            if a > 34.0:
                i, j = fs[0][1], fs[0][2]; um, vm = (uv[i, 0] + uv[j, 0]) / 2, (uv[i, 1] + uv[j, 1]) / 2
                kind = 'along a ring' if abs(uv[i, 1] - uv[j, 1]) < 1e-9 else 'along a strip' if abs(uv[i, 0] - uv[j, 0]) < 1e-9 else 'slanting'
                out.append((a, um, vm, kind))
        inwin = sum(1 for a, um, vm, k in out if 0.25 <= um <= 0.75)
        print(f, 'over 34:', len(out), '| on the half turned to the eyes:', inwin, '| v under 0.29:', sum(1 for o in out if o[2] < 0.29), '| by kind:', {k: sum(1 for o in out if o[3] == k) for k in ('along a ring', 'along a strip', 'slanting')}, '| v of each:', sorted(round(o[2], 2) for o in out)[:12])
print('swell left out, other cut, rings x1, 2.64 mm'); where(True, 0.00264, 1, 1)
print('as named, other cut, rings x1, 2.88 mm'); where(False, 0.00288, 1, 1)

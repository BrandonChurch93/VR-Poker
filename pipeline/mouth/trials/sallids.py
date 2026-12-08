#!/usr/bin/env python3
"""sallids.py <A.glb> <B.glb> [--match]: B3762 (1), what differs at Sal's eyes' lids between two heads. The head's primitive is the one with over 20 shapes and the most
points (tests/faces.smile-scowl.test.ts's rule); the eyes' centres are the eyeball nodes' places. The lids' points of an eye: skin points (_PART 0) within 22 mm across and
16 mm up or down of the eye's centre and no more than 15 mm behind it. Printed: the points and shapes of each file; whether B's points are A's by number (or, with --match,
by nearest place among the skin's points, with the greatest distance of a match); for each eye the lids' points whose rest place differs (count, greatest mm), and for each
shape the lids' points whose step differs by more than 0.0005 mm (count, greatest mm, the greatest step in A and in B); shapes one file holds and the other does not; and
the same count over all the skin's points outside both eyes' boxes. No draw."""
import sys, json, struct, numpy as np
from scipy.spatial import cKDTree
CT = {5120: 'i1', 5121: 'u1', 5122: 'i2', 5123: 'u2', 5125: 'u4', 5126: 'f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def load(p):
    b = open(p, 'rb').read(); jl = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + jl]); bin_ = b[20 + jl + 8:]
    def acc(i):
        a = g['accessors'][i]; n = NC[a['type']]; dt = np.dtype(CT[a['componentType']])
        if 'bufferView' not in a: out = np.zeros((a['count'], n), np.float32)
        else:
            bv = g['bufferViews'][a['bufferView']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride'); dt = np.dtype(CT[a['componentType']])
            if st and st != dt.itemsize * n: out = np.stack([np.frombuffer(bin_, dt, n, off + k * st) for k in range(a['count'])])
            else: out = np.frombuffer(bin_, dt, a['count'] * n, off).reshape(a['count'], n)
        if 'sparse' in a:
            s = a['sparse']; out = out.copy(); iv = g['bufferViews'][s['indices']['bufferView']]; vv = g['bufferViews'][s['values']['bufferView']]
            ix = np.frombuffer(bin_, CT[s['indices']['componentType']], s['count'], iv.get('byteOffset', 0) + s['indices'].get('byteOffset', 0)); va = np.frombuffer(bin_, dt, s['count'] * n, vv.get('byteOffset', 0) + s['values'].get('byteOffset', 0)).reshape(-1, n); out[ix] = va
        return out
    best = None
    for m in g['meshes']:
        for pr in m['primitives']:
            if len(pr.get('targets', [])) > 20:
                c = g['accessors'][pr['attributes']['POSITION']]['count']
                if not best or c > best[0]: best = (c, m, pr)
    _, m, pr = best; names = m.get('extras', {}).get('targetNames') or pr.get('extras', {}).get('targetNames')
    base = acc(pr['attributes']['POSITION']).astype(np.float64); part = acc(pr['attributes']['_PART'])[:, 0].astype(int) if '_PART' in pr['attributes'] else np.zeros(len(base), int)
    tg = {names[i]: acc(t['POSITION']).astype(np.float64) for i, t in enumerate(pr['targets']) if 'POSITION' in t}
    eb = {n['name']: np.array(n['translation']) for n in g['nodes'] if n.get('name') in ('eyeball_L', 'eyeball_R')}
    return base, part, tg, eb
if __name__ == '__main__':
    A, B = load(sys.argv[1]), load(sys.argv[2]); match = '--match' in sys.argv
    for nm, H in (('A', A), ('B', B)): print(f"{nm} {sys.argv[1 if nm == 'A' else 2]}: {len(H[0])} points ({int((H[1] == 0).sum())} the skin's), {len(H[2])} shapes")
    print("shapes in B and not in A:", sorted(set(B[2]) - set(A[2])), "; in A and not in B:", sorted(set(A[2]) - set(B[2])))
    sa = np.nonzero(A[1] == 0)[0]
    if match or len(A[0]) != len(B[0]):
        sb = np.nonzero(B[1] == 0)[0]; d, j = cKDTree(B[0][sb]).query(A[0][sa]); mb = sb[j]; print(f"B's points matched to A's skin points by nearest rest place: greatest distance {d.max() * 1000:.4f} mm, over 0.01 mm: {int((d > 1e-5).sum())} of {len(sa)}")
    else: mb = sa; print(f"B's points taken by A's numbers; _PART the same at {int((A[1] == B[1]).sum())} of {len(A[0])}")
    pa = A[0][sa]; allbox = np.zeros(len(sa), bool)
    def rows(sel, title):
        db = np.linalg.norm(A[0][sa][sel] - B[0][mb][sel], axis=1) * 1000; print(f"{title}: {int(sel.sum())} points; rest place differs (over 0.0005 mm) at {int((db > 5e-4).sum())}, greatest {db.max() if len(db) else 0:.4f} mm")
        out = []
        for s in sorted(set(A[2]) & set(B[2])):
            d = np.linalg.norm(A[2][s][sa][sel] - B[2][s][mb][sel], axis=1) * 1000
            if (d > 5e-4).any(): out.append((d.max(), f"  {s}: {int((d > 5e-4).sum())} points, greatest {d.max():.3f} mm (the shape's greatest step there: A {np.linalg.norm(A[2][s][sa][sel], axis=1).max() * 1000:.3f} mm, B {np.linalg.norm(B[2][s][mb][sel], axis=1).max() * 1000:.3f} mm)"))
        print(f"  shapes that differ there: {len(out)} of {len(set(A[2]) & set(B[2]))}"); [print(t) for _, t in sorted(out, reverse=True)]
        for s in sorted(set(B[2]) - set(A[2])): print(f"  {s} (B alone): greatest step there {np.linalg.norm(B[2][s][mb][sel], axis=1).max() * 1000:.3f} mm, points moved over 0.0005 mm {int((np.linalg.norm(B[2][s][mb][sel], axis=1) > 5e-7).sum())}")
    for side in ('L', 'R'):
        ec = A[3]['eyeball_' + side]; sel = (np.abs(pa[:, 0] - ec[0]) < 0.022) & (np.abs(pa[:, 1] - ec[1]) < 0.016) & (pa[:, 2] > ec[2] - 0.015); allbox |= sel
        rows(sel, f"eye {side}'s lids (centre {ec[0] * 1000:.1f}, {ec[1] * 1000:.1f}, {ec[2] * 1000:.1f} mm)")
    rows(~allbox, "the skin outside both eyes' boxes")

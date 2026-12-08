#!/usr/bin/env python3
"""pieceedge.py <head.glb> ...: B3411 (2), this builder's own row for the mouth's piece at jawOpen: every edge of the head's draw whose two ends are both points
of the piece (_PART 1 upper row, 2 lower row, 3 tongue, 4 gums, 5 hollow); how far jawOpen at 1 parts the edge's two ends (the length of the difference of
their two moves, as tests/scene.sal.lip-rim.test.ts reads it). THE ROW is read in that test's box at rest (|x| < 36 mm, y -98 to -81.5 mm, z > 25 mm: Sal's
lower lip, where the piece's lower row and the gum under it stand): bar 3.0 mm, GREEN when no edge of the piece there parts more. The whole piece is printed
after it as a number and is no row: the hollow is a bag hung between the two jaws, the gums' back joins the upper to the lower, the tongue's root stays while
its tip goes with the jaw, so their edges part by the jaw's whole move by their making (Sal's film: 355 edges over 3.0 mm, the greatest 21.4 mm).
Printed red first: the count over 3.0 mm by the parts of the two ends, the greatest, the five greatest with the edge's length at rest and the turn it tells
(parting over length, degrees), and what splitting costs: an edge that parts d mm needs ceil(d / 3.0) - 1 new points, each adding as many triangles as the
edge has faces (2, or 1 on a rim). An edge over the bar whose two ends both stand on skin points (within 0.05 mm at rest: the band's and the hollow's rims, which\ncarry the skin's own moves) is counted in the row and named: its parting is the skin's edge's. Exit 1 when RED."""
import sys, json, struct, math, numpy as np
bad = 0
for src in sys.argv[1:]:
    raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    def acc(i):
        ac = g['accessors'][i]; DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; dt = DT[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
        def view(bvi, o, d, n): bv = g['bufferViews'][bvi]; return np.frombuffer(raw, d, n, b0 + bv.get('byteOffset', 0) + o)
        out = view(ac['bufferView'], ac.get('byteOffset', 0), dt, ac['count'] * w).reshape(-1, w).copy() if 'bufferView' in ac else np.zeros((ac['count'], w), dt)
        if 'sparse' in ac:
            sp = ac['sparse']; ix = view(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), DT[sp['indices']['componentType']], sp['count'])
            out[ix] = view(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), dt, sp['count'] * w).reshape(-1, w)
        return out
    for m in g['meshes']:
        tn = (m.get('extras') or {}).get('targetNames', [])
        if 'jawOpen' not in tn: continue
        for p in m['primitives']:
            if 'clay_head' not in g['materials'][p['material']].get('name', '') or '_PART' not in p['attributes']: continue
            P = acc(p['attributes']['POSITION']); I = acc(p['indices']).reshape(-1, 3).astype(np.int64); D = acc(p['targets'][tn.index('jawOpen')]['POSITION'])
            part = acc(p['attributes']['_PART']).ravel().round().astype(int)
            E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); E = np.sort(E, 1); E = E[(part[E[:, 0]] > 0) & (part[E[:, 0]] < 6) & (part[E[:, 1]] > 0) & (part[E[:, 1]] < 6)]
            E, faces = np.unique(E, axis=0, return_counts=True)
            dW = np.linalg.norm(D[E[:, 0]] - D[E[:, 1]], axis=1) * 1000; oW = dW > 3.0; byW = {}
            for k in np.nonzero(oW)[0]: key = tuple(sorted((part[E[k, 0]], part[E[k, 1]]))); byW[key] = byW.get(key, 0) + 1
            cW = int(((np.ceil(dW / 3.0) - 1) * oW * faces).sum()); nW = int((((part[I] > 0) & (part[I] < 6)).all(1)).sum())
            zone = (np.abs(P[:, 0]) < 0.036) & (P[:, 1] > -0.098) & (P[:, 1] < -0.0815) & (P[:, 2] > 0.025); zk = zone[E[:, 0]] & zone[E[:, 1]]; E = E[zk]; faces = faces[zk]
            d = np.linalg.norm(D[E[:, 0]] - D[E[:, 1]], axis=1) * 1000; ln = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1) * 1000; over = d > 3.0
            pts = np.where(over, np.ceil(d / 3.0) - 1, 0).astype(int); tris = int((pts * faces).sum()); npiece = nW
            by = {}
            for k in np.nonzero(over)[0]: key = tuple(sorted((part[E[k, 0]], part[E[k, 1]]))); by[key] = by.get(key, 0) + 1
            ok = not over.any(); bad += not ok
            skin = np.nonzero(part == 0)[0]; onskin = lambda i: float(np.linalg.norm(P[skin] - P[i], axis=1).min()) * 1000 < 0.05  # the point stands on a skin point (the band's or the hollow's rim)
            rim = int(sum(onskin(E[k, 0]) and onskin(E[k, 1]) for k in np.nonzero(over)[0]))
            print(f"PIECEEDGE {src}: {'GREEN' if ok else 'RED'}: the piece's edges in the lip's box {len(E)}, greatest parting at jawOpen {d.max():.2f} mm (bar 3.0), over 3.0 mm {int(over.sum())}"
                  + (f", by the two ends' parts {dict((f'{a}-{b}', c) for (a, b), c in sorted(by.items()))}; to split them: {int(pts.sum())} new points, {tris} more triangles ({npiece} to {npiece + tris}); of the edges over, {rim} have both ends standing on skin points (a rim edge of the piece carries the skin's own moves: its parting is the skin's edge's)" if over.any() else ""))
            print(f"   the whole piece (no row): {len(dW)} edges, {nW} triangles, over 3.0 mm {int(oW.sum())} by parts {dict((f'{a}-{b}', c) for (a, b), c in sorted(byW.items()))}, greatest {dW.max():.2f} mm; to split them all {cW} more triangles ({nW} to {nW + cW})")
            for k in np.argsort(-d)[:3]:
                a, b = E[k]; print(f"   {d[k]:.2f} mm: points {a} (part {part[a]}) and {b} (part {part[b]}), the edge {ln[k]:.1f} mm long at rest, a turn of {math.degrees(d[k] / max(ln[k], 1e-6)):.1f} degrees; jawOpen moves them {np.linalg.norm(D[a]) * 1000:.1f} and {np.linalg.norm(D[b]) * 1000:.1f} mm{'; both ends stand on skin points' if onskin(a) and onskin(b) else ''}")
sys.exit(1 if bad else 0)

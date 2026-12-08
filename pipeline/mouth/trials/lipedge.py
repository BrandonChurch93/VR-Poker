#!/usr/bin/env python3
"""lipedge.py <head.glb> ...: tests/scene.sal.lip-rim.test.ts's B1705 (3)(a) read again with each edge's parts named: the points of the head's draw in the test's
box at rest (|x| < 36 mm, y -98 to -81.5 mm, z > 25 mm), every edge between two of them, how far jawOpen at 1 parts its two ends; printed: the greatest, the
count over 3.0 mm, and for the five greatest the _PART of both ends (0 the head's skin, 1 to 5 the mouth's piece)."""
import sys, json, struct, numpy as np
for src in sys.argv[1:]:
    raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    def acc(i):
        ac = g['accessors'][i]; DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; dt = DT[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
        def view(bvi, o, d, n): bv = g['bufferViews'][bvi]; return np.frombuffer(raw, d, n, b0 + bv.get('byteOffset', 0) + o)
        out = view(ac['bufferView'], ac.get('byteOffset', 0), dt, ac['count'] * w).reshape(-1, w).copy() if 'bufferView' in ac else np.zeros((ac['count'], w), dt)
        if 'sparse' in ac:  # a target that names only the points it moves
            sp = ac['sparse']; ix = view(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), DT[sp['indices']['componentType']], sp['count'])
            out[ix] = view(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), dt, sp['count'] * w).reshape(-1, w)
        return out
    for m in g['meshes']:
        tn = (m.get('extras') or {}).get('targetNames', [])
        if 'jawOpen' not in tn: continue
        for p in m['primitives']:
            if 'clay_head' not in g['materials'][p['material']].get('name', ''): continue
            P = acc(p['attributes']['POSITION']); I = acc(p['indices']).reshape(-1, 3); D = acc(p['targets'][tn.index('jawOpen')]['POSITION'])
            part = acc(p['attributes']['_PART']).ravel().round().astype(int) if '_PART' in p['attributes'] else np.zeros(len(P), int)
            zone = (np.abs(P[:, 0]) < 0.036) & (P[:, 1] > -0.098) & (P[:, 1] < -0.0815) & (P[:, 2] > 0.025)
            E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); E = np.unique(np.sort(E, 1), axis=0); E = E[zone[E[:, 0]] & zone[E[:, 1]]]
            d = np.linalg.norm(D[E[:, 0]] - D[E[:, 1]], axis=1) * 1000; o = np.argsort(-d)[:5]
            print(f"LIPEDGE {src}: points in the box {int(zone.sum())} (by part {dict(zip(*np.unique(part[zone], return_counts=True)))}), edges {len(E)}, greatest {d.max():.2f} mm, over 3.0 mm {int((d > 3.0).sum())}")
            pm = (part[E[:, 0]] > 0) | (part[E[:, 1]] > 0); print(f"   edges with an end in the mouth's piece: {int(pm.sum())}, greatest {d[pm].max() if pm.any() else 0:.2f} mm, over 3.0 mm {int((d[pm] > 3.0).sum())}; edges of the head's skin alone: {int((~pm).sum())}, greatest {d[~pm].max():.2f} mm, over 3.0 mm {int((d[~pm] > 3.0).sum())}")
            for k in o: a, b = E[k]; print(f"   {d[k]:.2f} mm: points {a} (part {part[a]}, at {P[a][0]*1000:.1f}, {P[a][1]*1000:.1f}, {P[a][2]*1000:.1f}; jawOpen moves it {np.linalg.norm(D[a])*1000:.2f} mm) and {b} (part {part[b]}, at {P[b][0]*1000:.1f}, {P[b][1]*1000:.1f}, {P[b][2]*1000:.1f}; {np.linalg.norm(D[b])*1000:.2f} mm)")

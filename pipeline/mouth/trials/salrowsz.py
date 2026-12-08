#!/usr/bin/env python3
"""salrowsz.py <head.glb> ...: B3445 (3): where each row of teeth stands behind the lips, read as Sal's head's builder printed it for 5b5c4448c (B3434 (a)):
the head's one draw posed by shape weights; the lips are the skin's points (_PART 0) that at rest stand in |x| < 15 mm, z > 35 mm, y -100 to -60 mm; the
opening is the widest gap in y between those points when posed (the clear gap over the whole 30 mm of width: its lower side is called the lower lip's top, its
upper side the upper lip's bottom); z_lip the greatest posed z of them all. His print's own box is not given in full: on 5b5c4448c's film this tool reads the
rows' y and z as his print does (upper row y -86.5 to -60.7, z -6.3 to 21.2), z_lip 56.8 where he prints 57.4, and the opening 10.4 mm where he prints 16.8.
Each row (_PART 1 upper, 2 lower): posed y range, z range, how far its foremost point stands behind z_lip, and how much of its height lies inside the opening
(between the two lips' y). Faces: D2.10's frame 9 by the weights its builder gave (jawOpen 0.3963, mouthSmile L/R 0.6275/0.5647, mouthUpperUp L/R
0.2314/0.1647, mouthLowerDown L/R 0.0314) and the recipe's laugh face (fit/sal.json faces.laugh; the page's own peak is driven by sound and is not this)."""
import sys, json, struct, numpy as np
FACES = {"D2.10 f9": {"jawOpen": 0.3963, "mouthSmileLeft": 0.6275, "mouthSmileRight": 0.5647, "mouthUpperUpLeft": 0.2314, "mouthUpperUpRight": 0.1647, "mouthLowerDownLeft": 0.0314, "mouthLowerDownRight": 0.0314},
         "recipe's laugh": json.load(open('/home/user/workspace/VR-Poker/pipeline/mouth/fit/sal.json'))['faces']['laugh']}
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
            P = acc(p['attributes']['POSITION']).astype(float) * 1000; part = acc(p['attributes']['_PART']).ravel().round().astype(int)
            lips = (part == 0) & (np.abs(P[:, 0]) < 15) & (P[:, 2] > 35) & (P[:, 1] > -100) & (P[:, 1] < -60)
            print(f"SALROWS {src}: points by part {dict((int(k), int((part == k).sum())) for k in np.unique(part))}")
            for name, W in FACES.items():
                Q = P.copy()
                for k, v in W.items():
                    if k in tn: Q += v * acc(p['targets'][tn.index(k)]['POSITION']).astype(float) * 1000
                ys = np.sort(Q[lips, 1]); gaps = np.diff(ys); k = int(np.argmax(gaps)); low, top = ys[k], ys[k + 1]; zl = Q[lips, 2].max()
                print(f"  {name}: the lower lip's top y {low:.1f}, the upper lip's bottom y {top:.1f}, the opening {top - low:.1f} mm, z_lip {zl:.1f} mm")
                for r, nm in ((1, 'upper row'), (2, 'lower row')):
                    R = Q[part == r]
                    if not len(R): print(f"    {nm}: no points"); continue
                    y0, y1 = R[:, 1].min(), R[:, 1].max(); fr = R[np.abs(R[:, 0]) < 15]; inside = max(0.0, min(y1, top) - max(y0, low))
                    print(f"    {nm} ({len(R)} points): y {y0:.1f} to {y1:.1f}, z {R[:, 2].min():.1f} to {R[:, 2].max():.1f}; its foremost point {zl - R[:, 2].max():.1f} mm behind z_lip (in |x| < 15 mm: {zl - fr[:, 2].max():.1f}); {inside:.1f} of its {y1 - y0:.1f} mm of height inside the opening")

#!/usr/bin/env python3
"""siplip.py <head.glb> ...: B3411 (2)(b): the points tests/scene.sal.sip-glass.test.ts takes as the lower lip, read from the file as the test reads them: the
points that the shape mouthRollLower moves (if the head has none: mouthLowerDownLeft and Right, the greater of the two), kept when the move is over half the
greatest move of any point; printed by _PART (0 the head's skin, 1 to 5 the mouth's piece): the greatest move and whose it is, the half line, the points kept."""
import sys, json, struct, numpy as np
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
        for pi, p in enumerate(m['primitives']):
            if 'targets' not in p: continue
            names = ['mouthRollLower'] if 'mouthRollLower' in tn else [n for n in ('mouthLowerDownLeft', 'mouthLowerDownRight') if n in tn]
            if not names: continue
            far = np.max([np.linalg.norm(acc(p['targets'][tn.index(n)]['POSITION']), axis=1) for n in names], axis=0) * 1000
            part = acc(p['attributes']['_PART']).ravel().round().astype(int) if '_PART' in p['attributes'] else np.zeros(len(far), int)
            P = acc(p['attributes']['POSITION']) * 1000; most = far.max(); k = int(far.argmax()); keep = far > most / 2
            print(f"SIPLIP {src} draw {pi} ({g['materials'][p['material']].get('name', '')}), by {'+'.join(names)}: moved points {int((far > 0).sum())}; the greatest move {most:.2f} mm, point {k} (part {part[k]}, at {P[k][0]:.1f}, {P[k][1]:.1f}, {P[k][2]:.1f}); the skin's greatest {far[part == 0].max():.2f} mm; kept over {most / 2:.2f} mm: {int(keep.sum())}, by part {dict((int(a), int(b)) for a, b in zip(*np.unique(part[keep], return_counts=True)))}; the kept points' box x {P[keep][:, 0].min():.1f} to {P[keep][:, 0].max():.1f}, y {P[keep][:, 1].min():.1f} to {P[keep][:, 1].max():.1f}, z {P[keep][:, 2].min():.1f} to {P[keep][:, 2].max():.1f}")

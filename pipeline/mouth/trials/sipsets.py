#!/usr/bin/env python3
"""sipsets.py <head.glb> ...: B3498 (b): the two lip sets that src/scenes/sal/built/sip.ts reads from a head (every point of the head's draw that mouthRollUpper,
or mouthRollLower, moves more than half as far as the point it moves the most), by part (_PART 0 skin, 1 upper row, 2 lower row, 3 tongue, 4 gums, 5 hollow), with
each set's mean place at rest (mm) with and without the piece's points, and the piece's points in the lower set one by one (index, part, place, move)."""
import sys, json, struct, numpy as np
def read(src):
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
        if 'mouthRollLower' not in tn: continue
        for p in m['primitives']:
            if '_PART' not in p['attributes']: continue
            P = acc(p['attributes']['POSITION']) * 1000; part = acc(p['attributes']['_PART']).ravel().round().astype(int)
            return P, part, {s: acc(p['targets'][tn.index(s)]['POSITION']) * 1000 for s in ('mouthRollUpper', 'mouthRollLower')}
for src in sys.argv[1:]:
    P, part, D = read(src); print(src)
    for s in ('mouthRollUpper', 'mouthRollLower'):
        far = np.linalg.norm(D[s], axis=1); most = far.max(); S = np.nonzero(far > most / 2)[0]; sk = S[part[S] == 0]; pc = S[part[S] != 0]
        by = {int(k): int((part[S] == k).sum()) for k in sorted(set(part[S]))}
        f = lambda v: '(%.2f, %.2f, %.2f)' % tuple(v)
        print(f"  {s}: greatest {most:.3f} mm at {int(far.argmax())} (part {part[far.argmax()]}); set {len(S)} by part {by}; mean {f(P[S].mean(0))}; skin alone {f(P[sk].mean(0))}; front z {P[S][:,2].max():.2f}" + (f"; the piece's {len(pc)}: mean {f(P[pc].mean(0))}, moves {far[pc].min():.2f} to {far[pc].max():.2f} mm" if len(pc) else ''))
        if s == 'mouthRollLower' and 0 < len(pc) <= 20:
            for i in pc: print(f"      {i} part {part[i]} at {f(P[i])} moves {far[i]:.2f} mm (the cut {most/2:.2f})")

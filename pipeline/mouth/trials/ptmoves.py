#!/usr/bin/env python3
"""ptmoves.py <head.glb> <point> [<point> ...]: a print's aid: each named point of the head's draw: its part, its place at rest (mm) and its jawOpen move (mm),
then the nearest skin point (_PART 0) at rest with its distance and its jawOpen move."""
import sys, json, struct, numpy as np
src = sys.argv[1]; raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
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
        P = acc(p['attributes']['POSITION']) * 1000; D = acc(p['targets'][tn.index('jawOpen')]['POSITION']) * 1000; part = acc(p['attributes']['_PART']).ravel().round().astype(int)
        skin = np.nonzero(part == 0)[0]
        for a in sys.argv[2:]:
            i = int(a); k = skin[np.argmin(np.linalg.norm(P[skin] - P[i], axis=1))]
            print(f"  point {i} part {part[i]} at ({P[i][0]:.1f}, {P[i][1]:.1f}, {P[i][2]:.1f}) jawOpen ({D[i][0]:.1f}, {D[i][1]:.1f}, {D[i][2]:.1f}) = {np.linalg.norm(D[i]):.1f} mm; nearest skin {k} at {np.linalg.norm(P[k] - P[i]):.1f} mm, ({P[k][0]:.1f}, {P[k][1]:.1f}, {P[k][2]:.1f}), its jawOpen {np.linalg.norm(D[k]):.1f} mm")

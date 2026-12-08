#!/usr/bin/env python3
"""bakeshape.py <in.glb> <out.glb> <shape=weight> ... [--hold=shapeA,shapeB]: B3571 (3), a /tmp copy of a head that shows a named shape at a fixed weight whatever the page
sets it to: the base's points get weight x the shape's steps added, and the shape's own steps are set to 0 (so the page's live weight moves nothing).
In positions this is the faces' owner's override (the mesh's influence of the shape set to the weight before the draw) to float32 rounding; the shapes
of these heads carry positions only (checked: any NORMAL or TANGENT in a named shape stops the tool). The file's length is unchanged; the base
accessor's min and max are written again. Only for draws to be counted; never a head to land."""
import sys, json, struct, numpy as np
src, dst = sys.argv[1:3]; hold = [h for a in sys.argv[3:] if a.startswith('--hold=') for h in a[7:].split(',')]; want = dict((a.split('=')[0], float(a.split('=')[1])) for a in sys.argv[3:] if not a.startswith('--'))
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(bytes(raw[20:20 + jl])); b0 = 20 + jl + 8
def off(bvi, o): return b0 + g['bufferViews'][bvi].get('byteOffset', 0) + o
done = False
for m in g['meshes']:
    tn = (m.get('extras') or {}).get('targetNames', [])
    for p in m['primitives']:
        if '_PART' not in p['attributes']: continue
        pa = g['accessors'][p['attributes']['POSITION']]; assert pa['componentType'] == 5126 and 'sparse' not in pa and not g['bufferViews'][pa['bufferView']].get('byteStride')
        po = off(pa['bufferView'], pa.get('byteOffset', 0)); P = np.frombuffer(bytes(raw[po:po + pa['count'] * 12]), '<f4').reshape(-1, 3).astype(np.float64)
        held = np.zeros(pa['count'], bool)  # B3645 (1): --hold=shapeA,shapeB: the points those shapes move (any step that is not 0) are left where they are
        for hs in hold:
            ha = g['accessors'][p['targets'][tn.index(hs)]['POSITION']]; hsp = ha['sparse']; hn = hsp['count']; hdt = {5123: '<u2', 5125: '<u4', 5121: 'u1'}[hsp['indices']['componentType']]
            hio = off(hsp['indices']['bufferView'], hsp['indices'].get('byteOffset', 0)); hix = np.frombuffer(bytes(raw[hio:hio + hn * np.dtype(hdt).itemsize]), hdt).astype(int)
            hvo = off(hsp['values']['bufferView'], hsp['values'].get('byteOffset', 0)); hV = np.frombuffer(bytes(raw[hvo:hvo + hn * 12]), '<f4').reshape(-1, 3)
            held[hix[np.abs(hV).max(1) > 0]] = True
        if hold: print(f"held where they are: {int(held.sum())} points that {', '.join(hold)} move")
        for s, w in want.items():
            t = p['targets'][tn.index(s)]; assert set(t) == {'POSITION'}, f'{s} carries {sorted(t)}'
            ta = g['accessors'][t['POSITION']]; assert ta['componentType'] == 5126 and 'bufferView' not in ta and 'sparse' in ta, 'this tool reads sparse float shapes only'
            sp = ta['sparse']; n = sp['count']; idt = {5123: '<u2', 5125: '<u4', 5121: 'u1'}[sp['indices']['componentType']]
            io = off(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0)); ix = np.frombuffer(bytes(raw[io:io + n * np.dtype(idt).itemsize]), idt).astype(int)
            vo = off(sp['values']['bufferView'], sp['values'].get('byteOffset', 0)); V = np.frombuffer(bytes(raw[vo:vo + n * 12]), '<f4').reshape(-1, 3).astype(np.float64)
            if hold: print(f"{s}: {int(held[ix].sum())} of its {n} points held (their greatest step {np.abs(V[held[ix]]).max() if held[ix].any() else 0:.5f})"); V = V.copy(); V[held[ix]] = 0
            P[ix] += w * V; raw[vo:vo + n * 12] = bytes(n * 12); print(f"{s}: weight {w}, {n} points, greatest step {np.abs(V).max() * w:.5f} in the file's units; its own steps set to 0")
        raw[po:po + pa['count'] * 12] = P.astype('<f4').tobytes(); pa['min'] = [float(v) for v in P.astype('<f4').min(0)]; pa['max'] = [float(v) for v in P.astype('<f4').max(0)]; done = True
assert done
js = json.dumps(g, separators=(',', ':')).encode(); assert len(js) <= jl, 'the json grew'; js = js + b' ' * (jl - len(js)); raw[20:20 + jl] = js
open(dst, 'wb').write(raw); print(dst, len(raw), 'B')

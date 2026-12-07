#!/usr/bin/env python3
"""jawtravel.py <head glb>...: how far the lower teeth (_PART 2) travel with a shape (jawOpen by default; JT_SHAPE names another): the shape's step on the
part's points in mm (y: mean, least, most), on each draw of the file that carries _PART and the shape. For B2483 (3): Sal's head's builder found his rough
file's lower teeth travelling 42 mm with jawOpen against film's 25 mm; the same number on Vince's files and on the fitted pieces. Run from the repo's root."""
import sys, os, json, struct, numpy as np
sys.path.insert(0, 'pipeline/mouth'); from folds import load
CT = {5120: 'i1', 5121: 'u1', 5122: 'i2', 5123: 'u2', 5125: 'u4', 5126: 'f4'}
def tgt(raw, g, i):
    a = g['accessors'][i]; jl = struct.unpack_from('<I', raw, 12)[0]; b0 = 20 + jl + 8
    def view(bvi, off, dt, n, cnt):
        bv = g['bufferViews'][bvi]; return np.frombuffer(raw, np.dtype(dt), cnt * n, b0 + bv.get('byteOffset', 0) + off).reshape(cnt, n)
    out = np.zeros((a['count'], 3))
    if 'bufferView' in a: out = view(a['bufferView'], a.get('byteOffset', 0), 'f4', 3, a['count']).astype(float).copy()
    if 'sparse' in a:
        sp = a['sparse']; ix = view(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), CT[sp['indices']['componentType']], 1, sp['count'])[:, 0]
        out[ix] = view(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), 'f4', 3, sp['count'])
    return out
shape = os.environ.get('JT_SHAPE', 'jawOpen')
for p in sys.argv[1:]:
    g, acc = load(p); raw = open(p, 'rb').read()
    for m in g['meshes']:
        for pr in m['primitives']:
            names = (m.get('extras') or {}).get('targetNames') or []
            if '_PART' not in pr['attributes'] or shape not in names: continue
            part = np.round(acc(pr['attributes']['_PART'])[:, 0]).astype(int); d = tgt(raw, g, pr['targets'][names.index(shape)]['POSITION']) * 1000
            out = []
            for v, nm in ((2, 'lower teeth'), (1, 'upper teeth'), (3, 'tongue')):
                q = d[part == v]
                if len(q): out.append(f"{nm} ({len(q)} points) dy mean {q[:, 1].mean():.2f}, least {q[:, 1].max():.2f}, most {q[:, 1].min():.2f} mm, dz mean {q[:, 2].mean():.2f}")
            sk = d[part == 0]; out.append(f"skin's most dy {sk[:, 1].min():.2f} mm")
            print(f"JAW {p} mesh {m.get('name')} {shape}: " + '; '.join(out))

#!/usr/bin/env python3
"""rowup.py <in head.glb> <out head.glb> --mm 3.5 [--shape jawOpen]: B4046 (3), a trial of the first mouth's builder on a head pair that already carries its
mouth (Vince's head's own build): the one thing the fit's key lowerRowUpAtJawOpenMm does, and nothing else. In the named shape (jawOpen) every point of the
lower row (_PART 2) and of the gum that goes with the jaw (_PART 4 whose step in jawOpen is over half the lower row's median step) is given --mm more up
(+y) at weight 1: the row drops that much less than the jaw. The shape's POSITION accessor is written again as a sparse one at the end of the file's
buffer (the old views stay, unread); no other accessor, no rest point, no other shape, no material is touched. Prints the counts."""
import sys, json, struct, numpy as np
src, out = sys.argv[1], sys.argv[2]; mm = float(sys.argv[sys.argv.index('--mm') + 1]); shape = sys.argv[sys.argv.index('--shape') + 1] if '--shape' in sys.argv else 'jawOpen'
f = open(src, 'rb').read(); n = struct.unpack('<I', f[12:16])[0]; g = json.loads(f[20:20 + n]); bl = struct.unpack('<I', f[20 + n:24 + n])[0]; b = bytearray(f[28 + n:28 + n + bl])
CT = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC3': 3}
def view(i, dt, count, off=0):
    v = g['bufferViews'][i]; o = v.get('byteOffset', 0) + off; return np.frombuffer(bytes(b[o:o + count * np.dtype(dt).itemsize]), dt)
def acc(i):
    a = g['accessors'][i]; k = NC[a['type']]; dt = CT[a['componentType']]
    arr = view(a['bufferView'], dt, a['count'] * k, a.get('byteOffset', 0)).reshape(a['count'], k).astype(float) if 'bufferView' in a else np.zeros((a['count'], k))
    if 'sparse' in a:
        s = a['sparse']; ii = view(s['indices']['bufferView'], CT[s['indices']['componentType']], s['count'], s['indices'].get('byteOffset', 0)); vv = view(s['values']['bufferView'], dt, s['count'] * k, s['values'].get('byteOffset', 0)).reshape(s['count'], k)
        arr[ii] = vv
    return arr
m = next(m for m in g['meshes'] if shape in m.get('extras', {}).get('targetNames', [])); p = m['primitives'][0]; ai = p['targets'][m['extras']['targetNames'].index(shape)]['POSITION']
part = np.round(acc(p['attributes']['_PART'])[:, 0]).astype(int); d = acc(ai); step = np.linalg.norm(d, axis=1); med = float(np.median(step[part == 2]))
sel = (part == 2) | ((part == 4) & (step > 0.5 * med)); d2 = d.copy(); d2[sel, 1] += mm * 0.001
nz = np.nonzero(np.abs(d2).max(1) > 0)[0]; idx = nz.astype('<u4' if len(d2) > 65535 else '<u2'); val = d2[nz].astype('<f4')
def add(data):
    while len(b) % 4: b.append(0)
    o = len(b); b.extend(data); g['bufferViews'].append({'buffer': 0, 'byteOffset': o, 'byteLength': len(data)}); return len(g['bufferViews']) - 1
a = g['accessors'][ai]; a.pop('bufferView', None); a.pop('byteOffset', None)
a['sparse'] = {'count': int(len(nz)), 'indices': {'bufferView': add(idx.tobytes()), 'componentType': 5125 if len(d2) > 65535 else 5123}, 'values': {'bufferView': add(val.tobytes())}}
full = np.zeros_like(d2, dtype='<f4'); full[nz] = val; a['min'] = [float(x) for x in full.min(0)]; a['max'] = [float(x) for x in full.max(0)]
while len(b) % 4: b.append(0)
g['buffers'][0]['byteLength'] = len(b); js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(b)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(b)) + b'BIN\x00' + bytes(b))
print(f"{src} -> {out}: shape {shape}: {int((part == 2).sum())} points of the lower row and {int(((part == 4) & (step > 0.5 * med)).sum())} of {int((part == 4).sum())} gum points given +{mm:g} mm up at weight 1 (lower row's median step in {shape} {med * 1000:.2f} mm); sparse points {len(nz)}; parts counted {dict(zip(*[x.tolist() for x in np.unique(part, return_counts=True)]))}")

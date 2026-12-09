#!/usr/bin/env python3
# rows93.py: a read for B5336 (3)'s note (no build, no draw): the hollow's own 43 rows on ad91a0d7 beside VT93r: where each stands at rest
# (height y, across x, depth z; mm) and its stored colour on the two files. rows93.py <ad91a0d7's file> <VT93r>
import json, struct, sys, numpy as np
def load(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 20 + n
    m = struct.unpack('<I', b[o:o + 4])[0]; return j, b[o + 8:o + 8 + m]
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(j, bn, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; dt = np.dtype(CT[a['componentType']]); nc = NC[a['type']]
    st = v.get('byteStride') or dt.itemsize * nc; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    if st == dt.itemsize * nc: return np.frombuffer(bn, dt, count=a['count'] * nc, offset=o).reshape(a['count'], nc)
    return np.stack([np.frombuffer(bn, dt, count=nc, offset=o + k * st) for k in range(a['count'])])
ja, ba = load(sys.argv[1]); jb, bb = load(sys.argv[2])
m = [x for x in ja['meshes'] if x.get('name') == 'head'][0]; p = m['primitives'][0]
P = acc(ja, ba, p['attributes']['POSITION']).astype(float); Ca = acc(ja, ba, p['attributes']['COLOR_0']); Cb = acc(jb, bb, p['attributes']['COLOR_0'])
n = len(P); own = np.arange(n - 32 - 43, n - 32)
print(f"the head's rows {n}; the hollow's own rows {own[0]}..{own[-1]} (43, before the last 32, the lip loop's copies); y least {P[own,1].min()*1000:.1f} mm, greatest {P[own,1].max()*1000:.1f} mm; x middle {(P[own,0].min()+P[own,0].max())/2*1000:.1f} mm")
for r in sorted(own, key=lambda r: -P[r, 1]):
    a, b = Ca[r][:3], Cb[r][:3]; f = b[0] / max(a[0], 1)
    print(f"  row {r}: y {P[r,1]*1000:7.1f} x {P[r,0]*1000:6.1f} z {P[r,2]*1000:6.1f} mm; ad91a0d7 ({a[0]}, {a[1]}, {a[2]}) -> VT93r ({b[0]}, {b[1]}, {b[2]}); red times {f:.2f}; greatest red that fits: times {255/max(a[0],1):.2f}")

#!/usr/bin/env python3
# (g1), (g2) of pipeline/mouth/trials/b5288/BARS_m.md: g1.py <ad91a0d7's file> <the made file> <the made file's fit report>
# Compares the two glb files part by part: the JSON, every accessor's bytes, the pictures; then the rows whose COLOR_0 differs.
import json, struct, sys, hashlib, numpy as np
def load(p):
    b = open(p, 'rb').read(); assert b[:4] == b'glTF'; n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 20 + n
    m = struct.unpack('<I', b[o:o + 4])[0]; bn = b[o + 8:o + 8 + m]; return j, bn, len(b)
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(j, bn, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; dt = np.dtype(CT[a['componentType']]); nc = NC[a['type']]
    st = v.get('byteStride') or dt.itemsize * nc; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    raw = np.frombuffer(bn, np.uint8, count=st * (a['count'] - 1) + dt.itemsize * nc, offset=o)
    if st == dt.itemsize * nc: return np.frombuffer(bn, dt, count=a['count'] * nc, offset=o).reshape(a['count'], nc), a
    return np.stack([np.frombuffer(bn, dt, count=nc, offset=o + k * st) for k in range(a['count'])]), a
ja, ba, sa = load(sys.argv[1]); jb, bb, sb = load(sys.argv[2]); rep = json.load(open(sys.argv[3]))
print(f"sizes: {sa} B and {sb} B; the JSON parts {'the same' if ja == jb else 'DIFFER'}; accessors {len(ja['accessors'])} and {len(jb['accessors'])}; bufferViews {len(ja['bufferViews'])} and {len(jb['bufferViews'])}")
if ja != jb:
    for k in set(ja) | set(jb):
        if ja.get(k) != jb.get(k):
            x, y = ja.get(k), jb.get(k)
            if isinstance(x, list) and isinstance(y, list) and len(x) == len(y): print(f"  JSON `{k}` differs at entries {[i for i in range(len(x)) if x[i] != y[i]][:20]}")
            else: print(f"  JSON `{k}` differs")
# which accessor is what
names = {}
for mi, m in enumerate(ja['meshes']):
    for pi, p in enumerate(m['primitives']):
        for k, i in p['attributes'].items(): names.setdefault(i, f"mesh {mi} `{m.get('name')}` {k}")
        if 'indices' in p: names.setdefault(p['indices'], f"mesh {mi} `{m.get('name')}` the triangles")
        for ti, t in enumerate(p.get('targets', [])):
            for k, i in t.items(): names.setdefault(i, f"mesh {mi} shape {ti} {k}")
for s in ja.get('skins', []):
    if 'inverseBindMatrices' in s: names.setdefault(s['inverseBindMatrices'], 'skin')
for an in ja.get('animations', []):
    for s in an['samplers']: names.setdefault(s['input'], 'animation'); names.setdefault(s['output'], 'animation')
diff = []
for i in range(len(ja['accessors'])):
    if 'bufferView' not in ja['accessors'][i]: continue
    x, _ = acc(ja, ba, i); y, _ = acc(jb, bb, i)
    if x.shape != y.shape or x.tobytes() != y.tobytes(): diff.append(i)
print(f"accessors whose bytes differ: {len(diff)} of {len(ja['accessors'])}: {[names.get(i, f'accessor {i}') for i in diff]}")
# the pictures and every bufferView no accessor names
used = {a['bufferView'] for a in ja['accessors'] if 'bufferView' in a}; od = 0
for vi, v in enumerate(ja['bufferViews']):
    if vi in used: continue
    w = jb['bufferViews'][vi]; od += ba[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] != bb[w.get('byteOffset', 0):w.get('byteOffset', 0) + w['byteLength']]
print(f"bufferViews no accessor names (the pictures): {len(ja['bufferViews']) - len(used)}, differing: {od}")
# the head's draw: the mesh that carries mouthInside
for mi, m in enumerate(ja['meshes']):
    if 'mouthInside' in (m.get('extras') or {}): break
ex = m['extras']['mouthInside']; p = m['primitives'][0]; A = p['attributes']
ca, aa = acc(ja, ba, A['COLOR_0']); cb, _ = acc(jb, bb, A['COLOR_0']); part, _ = acc(ja, ba, A['_PART']); part = part[:, 0].astype(int)
N = len(ca); nadd = ex['points']; L = ex['loopPoints']; n_old = N - nadd - L if N - nadd - L >= 0 else None
print(f"the head's draw: {N} rows; COLOR_0 is {aa['type']} of componentType {aa['componentType']}, normalized {aa.get('normalized', False)}; mouthInside: triangles {ex['triangles']}, points {nadd}, loopPoints {L}")
rows = np.where((ca != cb).any(1))[0]; is5 = part == 5
# the lip loop's copies: the last L rows of the file's points, as fit_mouth.py lays them (new points, then the loop)
loop = np.zeros(N, bool); loop[N - L:] = True
print(f"rows whose COLOR_0 differs: {len(rows)}; of them part 5: {int(is5[rows].sum())}; of them the lip loop's copies (the last {L} rows): {int(loop[rows].sum())}; of them outside the hollow's own rows: {int((~(is5 & ~loop))[rows].sum())}")
print(f"the hollow's rows: part 5 in all {int(is5.sum())}; own (not the last {L}) {int((is5 & ~loop).sum())}; the lip loop's rows by part: {dict(zip(*[x.tolist() for x in np.unique(part[loop], return_counts=True)]))}")
full = np.iinfo(ca.dtype).max if ca.dtype.kind in 'ui' else 1.0; own = is5 & ~loop
print(f"rows of the hollow's own at the full value ({full}) in a channel (r, g or b): before {int((ca[own][:, :3] >= full).any(1).sum())}, after {int((cb[own][:, :3] >= full).any(1).sum())}; all part 5 rows: before {int((ca[is5][:, :3] >= full).any(1).sum())}, after {int((cb[is5][:, :3] >= full).any(1).sum())}")
f = cb[rows][:, :3].astype(float) / np.maximum(ca[rows][:, :3].astype(float), 1e-9)
print(f"the changed rows' colour, after / before: least {f.min():.2f}, middle {np.median(f):.2f}, greatest {f.max():.2f}; rows of the hollow's own unchanged: {int(own.sum()) - int((own[rows]).sum())}")
sc = 255.0 / full
for r in rows: print(f"  row {r}: ({', '.join(f'{v * sc:.0f}' for v in ca[r][:3])}) -> ({', '.join(f'{v * sc:.0f}' for v in cb[r][:3])})")
a = rep['after']; print(f"(g2) the fit report: pieceTriangles {a['pieceTriangles']}, bandTriangles {a['bandTriangles']}, byPart {a['byPart']}; bytes {a['bytes']}; hollowShade {rep.get('hollowShade')}; hollowSides {rep.get('hollowSides')}")
print(f"draws (primitives) in the file: {sum(len(m['primitives']) for m in ja['meshes'])} and {sum(len(m['primitives']) for m in jb['meshes'])}; materials {len(ja.get('materials', []))} and {len(jb.get('materials', []))}")

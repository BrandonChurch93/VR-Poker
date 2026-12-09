#!/usr/bin/env python3
"""rowprobe.py <fitted head.glb> <out.glb> <part> <spec>: a print's probe (B4775 (1): "the print says what it is"): a /tmp copy of a fitted head with some
points of one part of the mouth's piece painted flat colours, every other byte kept, for ONE draw beside the plain file's: a px whose colour moves toward a
probe colour is made of those points. <spec> is a list `<shell>:<r,g,b>` or `<shell>/<k of n>:<r,g,b>` joined by `;`: the part's shells (sets of points
joined by triangles) are numbered 0.. by their mean x (the head's frame); `/k of n` takes the k-th of n bands of the shell's points by height (y, 0 the
lowest). Prints each shell and what was painted. Never shipped."""
import sys, json, struct, numpy as np
src, dst, part_n, spec = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; e = mesh['extras']['mouthInside']
def view(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0); assert not bv.get('byteStride')
    dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
    return np.frombuffer(raw, dt, ac['count'] * w, off).reshape(-1, w), ac, off
P = view(pr['attributes']['POSITION'])[0].astype(float); part = view(pr['attributes']['_PART'])[0].ravel().round().astype(int); C, ac, coff = view(pr['attributes']['COLOR_0'])
I = view(pr['indices'])[0].ravel().astype(int).reshape(-1, 3); texel = np.array(e['texelLinear'], float); one = {5121: 255.0, 5123: 65535.0}.get(ac['componentType'], 1.0) if ac.get('normalized') else 1.0
rows = np.nonzero(part == part_n)[0]; par = {int(i): int(i) for i in rows}
def f(x):
    while par[x] != x: par[x] = par[par[x]]; x = par[x]
    return x
for a, b, c in I[(part[I] == part_n).all(1)]: ra = f(int(a)); par[f(int(b))] = ra; par[f(int(c))] = ra
comp = {}
for i in rows: comp.setdefault(f(int(i)), []).append(int(i))
shells = sorted(comp.values(), key=lambda v: P[v, 0].mean()); Cw = np.array(C)
print(f"{src}: part {part_n}: {len(rows)} points (rows {rows.min()} to {rows.max()}) in {len(shells)} shells")
for item in spec.split(';'):
    sh, col = item.split(':'); col = np.array([float(v) for v in col.split(',')])
    if '/' in sh: k, n = sh.split('/')[1].split('of'); k, n = int(k), int(n); sh = int(sh.split('/')[0])
    else: k, n, sh = 0, 1, int(sh)
    v = np.array(shells[sh]); order = v[np.argsort(P[v, 1], kind='stable')]; band = np.array_split(order, n)[k]
    val = np.clip(col / texel, 0, 1); Cw[band[:, None], np.arange(3)[None, :]] = np.round(val * one) if one > 1 else val
    print(f"  shell {sh} (x {P[v, 0].min() * 1000:.1f} to {P[v, 0].max() * 1000:.1f} mm, {len(v)} points), band {k} of {n}: {len(band)} points, rows {sorted(int(i) for i in band)}, y {P[band, 1].min() * 1000:.1f} to {P[band, 1].max() * 1000:.1f} mm, painted {col.tolist()}")
raw[coff:coff + Cw.nbytes] = Cw.astype(C.dtype).tobytes(); open(dst, 'wb').write(raw); print(f"wrote {dst}")

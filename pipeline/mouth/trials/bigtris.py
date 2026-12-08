#!/usr/bin/env python3
"""bigtris.py <head.glb> [--part N[,N]] [--min MM] [--list] [--empty out.glb] [--only i,j,...] [--scale S]: B3571 (5), the piece's large triangles in a
fitted head: every triangle of the head's first primitive with _PART whose three points are of the parts named (default 1 to 5, the mouth's five)
and whose longest edge at rest is --min mm or more (default 8), in the file's units times --scale (default 1000: metres to mm). Printed: by part
the triangles and how many are that large; with --list each one: index, part, the three edges in mm, its middle, its facing (the unit normal).
--empty writes a copy with those triangles (or the ones named by --only) made empty as emptytri.py does (indices set to the triangle's first point;
the file's length unchanged): for draws beside the unchanged file, never a mend."""
import sys, json, struct, numpy as np
a = sys.argv[1:]; src = a[0]
def opt(n, d=None): return a[a.index(n) + 1] if n in a else d
parts = [int(v) for v in opt('--part', '1,2,3,4,5').split(',')]; MIN = float(opt('--min', '8')); S = float(opt('--scale', '1000')); only = opt('--only'); dst = opt('--empty')
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(bytes(raw[20:20 + jl])); b0 = 20 + jl + 8
def acc(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
    dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
    assert not bv.get('byteStride') or bv['byteStride'] == np.dtype(dt).itemsize * w; return np.frombuffer(bytes(raw), dt, ac['count'] * w, off).reshape(-1, w), off, np.dtype(dt)
for m in g['meshes']:
    for p in m['primitives']:
        if '_PART' not in p['attributes']: continue
        part = acc(p['attributes']['_PART'])[0].ravel().round().astype(int); P = acc(p['attributes']['POSITION'])[0].astype(float) * S; I, ioff, idt = acc(p['indices']); I = I.reshape(-1, 3).astype(int)
        tp = part[I]; same = (tp[:, 0] == tp[:, 1]) & (tp[:, 1] == tp[:, 2]); e = np.stack([np.linalg.norm(P[I[:, k]] - P[I[:, (k + 1) % 3]], axis=1) for k in range(3)], 1); live = e.max(1) > 0
        pick = np.zeros(len(I), bool)
        for q in sorted(set(part.tolist())):
            of = live & (tp.min(1) == q) & (tp.max(1) == q); big = of & (e.max(1) >= MIN)
            print(f"part {q}: {int(of.sum())} triangles; longest edge {MIN:g} mm or more: {int(big.sum())}" + (f"; the largest {e[of].max():.1f} mm" if of.any() else ''))
            if q in parts: pick |= big
        mixed = live & ~same; print(f"triangles of two or more parts: {int(mixed.sum())}; empty triangles: {int((~live).sum())}; all: {len(I)}")
        if only is not None: pick = np.zeros(len(I), bool); pick[[int(v) for v in only.split(',')]] = True
        if '--list' in a:
            for t in np.nonzero(pick)[0]:
                n = np.cross(P[I[t, 1]] - P[I[t, 0]], P[I[t, 2]] - P[I[t, 0]]); n = n / max(np.linalg.norm(n), 1e-12)
                print(f"  {t}: part {tp[t].tolist()}, edges {e[t, 0]:.1f} / {e[t, 1]:.1f} / {e[t, 2]:.1f} mm, middle {np.round(P[I[t]].mean(0), 1).tolist()} mm, facing {np.round(n, 2).tolist()}")
        if dst:
            sz = idt.itemsize; fmt = {2: '<H', 4: '<I', 1: 'B'}[sz]
            for t in np.nonzero(pick)[0]:
                for k in (1, 2): struct.pack_into(fmt, raw, ioff + (3 * int(t) + k) * sz, int(I[t, 0]))
            open(dst, 'wb').write(raw); print(f"{dst}: {int(pick.sum())} triangles made empty; {len(raw)} B")
        sys.exit(0)

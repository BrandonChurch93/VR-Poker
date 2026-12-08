#!/usr/bin/env python3
"""lowlevel.py <fitted head.glb> <out.glb> [--over 0.0] [--span 3.0]: B3866, a BENCH trial to /tmp only, no fit and no recipe touched: the lower row's tops made
level. The lower row (_PART 2) is parted into its teeth (triangles joined through points at one place at rest); the row's line is the median of the teeth's
tops (rest y). Each tooth whose top stands over the line by more than --over mm has its upper --span mm pressed down so that its top stands at the line
plus --over: a point at height y gets y - e * clip((y - (top - span)) / span, 0, 1), e = top - (line + over). The rest places alone are written (the same
bytes' length, in place, every other byte of the file as it was); the shapes' steps are untouched (the teeth go with the jaw as they did). Printed: each tooth
moved, by how much, how many points; the points written. Not a way to ship: if it holds, the same rule goes into the fit as one named knob."""
import sys, json, struct, numpy as np
src, dst = sys.argv[1:3]; over = float(sys.argv[sys.argv.index('--over') + 1]) if '--over' in sys.argv else 0.0; span = float(sys.argv[sys.argv.index('--span') + 1]) if '--span' in sys.argv else 3.0
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(bytes(raw[20:20 + jl])); b0 = 20 + jl + 8
def where(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; assert 'sparse' not in ac and ac['componentType'] in (5126, 5123, 5125, 5121)
    return b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0), ac['count'], bv.get('byteStride'), ac
for m in g['meshes']:
    for p in m['primitives']:
        if '_PART' not in p['attributes']: continue
        o, n, st, ac = where(p['attributes']['POSITION']); assert not st or st == 12; P = np.frombuffer(bytes(raw[o:o + 12 * n]), '<f4').reshape(-1, 3).copy()
        po, pn, pst, pac = where(p['attributes']['_PART']); dt = {5126: '<f4', 5121: 'u1', 5123: '<u2'}[pac['componentType']]; assert not pst or pst == np.dtype(dt).itemsize
        part = np.frombuffer(bytes(raw[po:po + np.dtype(dt).itemsize * pn]), dt).round().astype(int)
        io, inn, ist, iac = where(p['indices']); F = np.frombuffer(bytes(raw[io:io + np.dtype({5123: '<u2', 5125: '<u4'}[iac['componentType']]).itemsize * inn]), {5123: '<u2', 5125: '<u4'}[iac['componentType']]).astype(int).reshape(-1, 3)
        lowF = F[(part[F] == 2).all(axis=1)]; pts = np.unique(lowF); key = {i: tuple(np.round(P[i].astype(float) * 1e6).astype(int)) for i in pts}; par = {}
        def find(a):
            while par.setdefault(a, a) != a: par[a] = par[par[a]]; a = par[a]
            return a
        for t in lowF: par[find(key[t[1]])] = find(key[t[0]]); par[find(key[t[2]])] = find(key[t[0]])
        teeth = {}
        for i in pts: teeth.setdefault(find(key[i]), []).append(i)
        teeth = sorted(teeth.values(), key=lambda L: P[L, 0].mean()); tops = [float(P[L, 1].max()) * 1000 for L in teeth]; line = float(np.median(tops)); wrote = 0
        print(f"{src}: lower row {len(lowF)} triangles in {len(teeth)} teeth; the row's line (median top) y {line:.2f} mm; over {over} mm, span {span} mm")
        for k, L in enumerate(teeth):
            e = tops[k] - (line + over)
            if e <= 1e-6: continue
            L = np.array(L); y = P[L, 1].astype(float) * 1000; w = np.clip((y - (tops[k] - span)) / span, 0, 1); P[L, 1] = ((y - e * w) / 1000).astype('<f4'); wrote += int((w > 0).sum())
            print(f"  tooth {k + 1} (middle x {P[L, 0].mean() * 1000:.1f} mm): top {tops[k]:.2f} to {P[L, 1].max() * 1000:.2f} mm (down {e:.2f}), {int((w > 0).sum())} of {len(L)} points moved")
        raw[o:o + 12 * n] = P.astype('<f4').tobytes(); mn, mx = P.min(0), P.max(0)
        if 'min' in ac: assert all(mn[c] >= ac['min'][c] - 1e-7 and mx[c] <= ac['max'][c] + 1e-7 for c in range(3)), 'the accessor bounds would move'
        open(dst, 'wb').write(bytes(raw)); print(f"  {wrote} points written; {dst}: {len(raw)} B"); sys.exit(0)

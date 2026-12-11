#!/usr/bin/env python3
"""lift_row.py <in head.glb> <out head.glb> --shape sal_laughLowerRow --pitchDeg 9.0 --from 35.0 --to 39.0   (B6255 (3), a scratch make)

What ONE number of the fit's recipe does, laid on a head file that already carries the shape, and nothing else.
fit_mouth_first.py (the tip's, lines 1389 to 1402) turns the lower row and the jaw's side of the gum by pitchDeg about a level
axis that stands axisBehindFrontMm behind the row's front: step = (R - I)(p - pivot), pivot z = front - axisBehindFrontMm.
With the axis d mm further back every point of the turned set gets the same more: y + d sin(pitch), z + d (cos(pitch) - 1),
x 0 (MEASURED on Dec 9 on a fit, b4038/SR1.md (r3): 206 rows, each y +0.6257 mm, z -0.0492 mm). The along-crest lift is read
at each tooth's x, which a turn about a level axis across the head does not change.
So: in the named shape every row that has a step gets that more; the values are written back in their own place as float32
(at most one float32 step from what the fit would write). The accessor's min and max are set again. No other accessor, no
rest point, no other shape, no index, no image is touched. Reads <in>, writes <out>, prints the counts. No fit, no draw."""
import sys, json, struct, math, hashlib, numpy as np
src, out = sys.argv[1], sys.argv[2]
arg = lambda k: sys.argv[sys.argv.index(k) + 1]
shape, pitch, d0, d1 = arg('--shape'), math.radians(float(arg('--pitchDeg'))), float(arg('--from')), float(arg('--to'))
f = open(src, 'rb').read(); assert f[:4] == b'glTF'
n = struct.unpack('<I', f[12:16])[0]; assert f[16:20] == b'JSON'; jraw = f[20:20 + n]; g = json.loads(jraw)
bl = struct.unpack('<I', f[20 + n:24 + n])[0]; assert f[24 + n:28 + n] == b'BIN\x00'; b = bytearray(f[28 + n:28 + n + bl]); assert len(f) == 28 + n + bl, "bytes after the bin chunk"
b0 = bytes(b)
more = np.array([0.0, (d1 - d0) * 0.001 * math.sin(pitch), (d1 - d0) * 0.001 * (math.cos(pitch) - 1.0)])
print(f"in: {src}: {len(f)} B, sha256 {hashlib.sha256(f).hexdigest()}; json {n} B, bin {bl} B")
print(f"the more for every row with a step in {shape}: x 0, y {more[1] * 1000:+.4f} mm, z {more[2] * 1000:+.4f} mm (axis {d0} to {d1} mm behind the front, {math.degrees(pitch):.1f} degrees)")
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
def bvoff(i, extra=0):
    v = g['bufferViews'][i]; assert v.get('buffer', 0) == 0; return v.get('byteOffset', 0) + extra, v.get('byteStride')
done = {}; total = 0
for mi, m in enumerate(g['meshes']):
    names = m.get('extras', {}).get('targetNames') or []
    if shape not in names: continue
    k = names.index(shape)
    for pi, prim in enumerate(m['primitives']):
        ai = prim['targets'][k]['POSITION']; a = g['accessors'][ai]; assert a['type'] == 'VEC3' and a['componentType'] == 5126
        if ai in done: print(f"mesh {mi} primitive {pi}: accessor {ai} again (done once)"); continue
        count = a['count']; dense = np.zeros((count, 3), np.float32)
        if 'sparse' in a:
            assert 'bufferView' not in a, "a sparse accessor over a base view: not handled"
            sp = a['sparse']; c = sp['count']; io, _ = bvoff(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0)); idt = np.dtype(CT[sp['indices']['componentType']])
            idx = np.frombuffer(bytes(b[io:io + c * idt.itemsize]), idt).astype(int); vo, _ = bvoff(sp['values']['bufferView'], sp['values'].get('byteOffset', 0)); kind = f"sparse, {c} rows named"
        else:
            c = count; idx = np.arange(count); vo, st = bvoff(a['bufferView'], a.get('byteOffset', 0)); assert st in (None, 12), "a stride other than 12"; kind = "dense"
        vals = np.frombuffer(bytes(b[vo:vo + c * 12]), '<f4').reshape(-1, 3).copy()
        has = np.linalg.norm(vals.astype(float), axis=1) > 1e-9
        new = vals.copy(); new[has] = (vals[has].astype(float) + more).astype(np.float32)
        b[vo:vo + c * 12] = new.astype('<f4').tobytes(); dense[idx] = new
        old_mm = (a.get('min'), a.get('max'))
        if 'min' in a: a['min'] = [float(v) for v in dense.min(0)]
        if 'max' in a: a['max'] = [float(v) for v in dense.max(0)]
        got = (new[has].astype(float) - vals[has].astype(float)) * 1000
        parts = ""
        pa = prim['attributes'].get('_PART')
        if pa is not None:
            q = g['accessors'][pa]; po, pst = bvoff(q['bufferView'], q.get('byteOffset', 0)); pdt = np.dtype(CT[q['componentType']]); pst = pst or pdt.itemsize
            pv = np.array([np.frombuffer(bytes(b0[po + r * pst:po + r * pst + pdt.itemsize]), pdt)[0] for r in idx[has]]).round().astype(int)
            parts = "; by part " + json.dumps({int(p): int((pv == p).sum()) for p in np.unique(pv)})
        print(f"mesh {mi} primitive {pi}: accessor {ai} ({kind}, {count} points): rows with a step {int(has.sum())}, moved {int(has.sum())}{parts}")
        print(f"   the step written, less the step before, mm: y {got[:, 1].min():+.5f} to {got[:, 1].max():+.5f}, z {got[:, 2].min():+.5f} to {got[:, 2].max():+.5f}, x {got[:, 0].min():+.5f} to {got[:, 0].max():+.5f}")
        print(f"   min, max before {json.dumps(old_mm)}; after {json.dumps((a.get('min'), a.get('max')))}")
        done[ai] = int(has.sum()); total += int(has.sum())
assert done, f"no mesh carries a shape named {shape}"
same_form = None
for sep in ((',', ':'), (', ', ': ')):
    if json.dumps(json.loads(jraw), separators=sep).encode() == jraw.rstrip(b' '): same_form = sep
j = json.dumps(g, separators=same_form or (',', ':')).encode(); j += b' ' * (-len(j) % 4)
o = b'glTF' + struct.pack('<II', 2, 28 + len(j) + len(b)) + struct.pack('<I', len(j)) + b'JSON' + j + struct.pack('<I', len(b)) + b'BIN\x00' + bytes(b)
open(out, 'wb').write(o)
nb = sum(1 for x, y in zip(b0, b) if x != y)
print(f"json written {'in the form it had' if same_form else 'compact (the form it had could not be kept)'}: {n} B before, {len(j)} B after; bin bytes that differ {nb} of {len(b)}; accessors changed {len(done)}; rows moved {total}")
print(f"out: {out}: {len(o)} B, sha256 {hashlib.sha256(o).hexdigest()}")

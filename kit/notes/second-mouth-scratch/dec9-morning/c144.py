#!/usr/bin/env python3
# c144.py <print limit> <base film glb> <control film glb> <control rows> <control mm> <loop points L> <film glb> [<film glb> ...]
# B6741 (5b), (5c), by file. No draw, no make. Writes nothing. Every number stands beside the path and hash of the file(s) it was read from.
# The head's draw of each file is the one with the most points; node moves are not applied; units m, printed in mm. Sparse stores are laid out.
# CONTROL FIRST: the control film's rest places against the base film's must be off (more than 0.0005 mm) in exactly <control rows> rows,
#   each by <control mm> (to 0.001). With eb1 that is c143's own number, 6 rows by 1.000 mm. If not, it prints and stops.
# (b) per film against the base: the shapes (morph targets) of the head's draw: how many, whether the names are the base's; for the POSITION
#   steps and apart for the NORMAL steps: in how many shapes any row's step is off the base's, in how many rows, the largest, and the shapes' names.
#   POSITION steps off by more than 0.0005 mm; NORMAL steps off by more than 0.001 (of a unit).
# (c) per film whose rest places are off the base's in 1 to 80 rows: those rows by name, each with its step from the base's row in mm; how many
#   move in z alone; how many are loop rows (the last L); how many places they are at in the base (rows at one place counted once).
import sys, json, struct, hashlib
import numpy as np
LIM = int(sys.argv[1]); BASE = sys.argv[2]; CTL = sys.argv[3]; CN = int(sys.argv[4]); CMM = float(sys.argv[5]); L = int(sys.argv[6]); FILMS = sys.argv[7:]
lines = []
def out(s): lines.append(s)
def done(code=0):
    for s in lines[:LIM]: print(s[:2400])
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(code)
DT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
NORM = {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}
def view(J, B, bvi, off2, dt, n, nc):
    bv = J['bufferViews'][bvi]; off = bv.get('byteOffset', 0) + off2; size = np.dtype(dt).itemsize * nc; st = bv.get('byteStride', size)
    if st == size: return np.frombuffer(B, dtype=dt, count=n * nc, offset=off).reshape(n, nc)
    return np.array([np.frombuffer(B, dtype=dt, count=nc, offset=off + k * st) for k in range(n)])
def acc(J, B, i):
    a = J['accessors'][i]; n = a['count']; nc = NC[a['type']]; dt = DT[a['componentType']]
    arr = view(J, B, a['bufferView'], a.get('byteOffset', 0), dt, n, nc).astype(np.float64) if 'bufferView' in a else np.zeros((n, nc))
    arr = arr.copy()
    if 'sparse' in a:
        s = a['sparse']; k = s['count']
        idx = view(J, B, s['indices']['bufferView'], s['indices'].get('byteOffset', 0), DT[s['indices']['componentType']], k, 1)[:, 0].astype(int)
        arr[idx] = view(J, B, s['values']['bufferView'], s['values'].get('byteOffset', 0), dt, k, nc).astype(np.float64)
    if a.get('normalized') and a['componentType'] in NORM: arr = np.maximum(arr / NORM[a['componentType']], -1.0)
    return arr
def head(path):
    raw = open(path, 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); B = raw[20 + jl + 8:]
    best = None
    for m in J['meshes']:
        for p in m['primitives']:
            c = J['accessors'][p['attributes']['POSITION']]['count']
            if best is None or c > best[0]: best = (c, m, p)
    _, m, p = best
    names = m.get('extras', {}).get('targetNames', []); T = p.get('targets', [])
    return {'tag': '[%s %s]' % (path, hashlib.sha256(raw).hexdigest()[:8]), 'P': acc(J, B, p['attributes']['POSITION']), 'names': names,
            'TP': [acc(J, B, t['POSITION']) if 'POSITION' in t else None for t in T], 'TN': [acc(J, B, t['NORMAL']) if 'NORMAL' in t else None for t in T], 'mesh': m.get('name', '?')}
HB = head(BASE); n = len(HB['P'])
out('BASE %s: mesh %s, %d points, %d shapes; shapes with a POSITION store %d, with a NORMAL store %d' % (HB['tag'], HB['mesh'], n, len(HB['TP']), sum(1 for t in HB['TP'] if t is not None), sum(1 for t in HB['TN'] if t is not None)))
HC = head(CTL)
if len(HC['P']) != n: out('CONTROL FAILED: %s has %d points against the base\'s %d; stopped here' % (HC['tag'], len(HC['P']), n)); done(2)
dl = np.linalg.norm((HC['P'] - HB['P']) * 1000, axis=1); w = np.where(dl > 0.0005)[0]; okc = len(w) == CN and bool(np.all(np.abs(dl[w] - CMM) <= 0.001))
out('CONTROL %s against %s: rest places off in %d rows (said %d), lengths %.3f to %.3f mm (said %.3f): %s' % (HC['tag'], HB['tag'], len(w), CN, float(dl[w].min()) if len(w) else 0.0, float(dl[w].max()) if len(w) else 0.0, CMM, 'HELD' if okc else 'FAILED; stopped here'))
if not okc: done(2)
def steps(H, key, tol, scale, unit):
    A = H[key]; Bs = HB[key]; off = []; rows = 0; big = 0.0; stores = (sum(1 for t in A if t is not None), sum(1 for t in Bs if t is not None))
    for k in range(min(len(A), len(Bs))):
        a = A[k] if A[k] is not None else np.zeros((n, 3)); b = Bs[k] if Bs[k] is not None else np.zeros((n, 3))
        d = np.linalg.norm((a - b) * scale, axis=1); c = int((d > tol).sum())
        if c: off.append('%s (%d rows, %.3f)' % (H['names'][k] if k < len(H['names']) else str(k), c, float(d.max()))); rows += c; big = max(big, float(d.max()))
    return 'stores %d against the base\'s %d; shapes with a step off the base\'s: %d of %d; rows off, summed over shapes: %d; the largest %.3f %s%s' % (
        stores[0], stores[1], len(off), min(len(A), len(Bs)), rows, big, unit, ('; they are: ' + ', '.join(off[:10]) + (' (%d more)' % (len(off) - 10) if len(off) > 10 else '')) if off else '')
for f in FILMS:
    H = head(f); t = '%s against %s' % (H['tag'], HB['tag'])
    if len(H['P']) != n: out('%s: NOT READ: %d points against %d' % (t, len(H['P']), n)); continue
    dv = (H['P'] - HB['P']) * 1000; dl = np.linalg.norm(dv, axis=1); w = np.where(dl > 0.0005)[0]
    out('%s: mesh %s; rest places off in %d of %d rows; shapes %d against %d; the names the same: %s' % (t, H['mesh'], len(w), n, len(H['TP']), len(HB['TP']), 'YES' if H['names'] == HB['names'] else 'NO'))
    out(' (b) %s POSITION steps: %s' % (t, steps(H, 'TP', 0.0005, 1000.0, 'mm')))
    out(' (b) %s NORMAL steps: %s' % (t, steps(H, 'TN', 0.001, 1.0, 'of a unit')))
    if 1 <= len(w) <= 80:
        zonly = int(((np.abs(dv[w][:, 0]) <= 0.0005) & (np.abs(dv[w][:, 1]) <= 0.0005)).sum()); places = len({tuple(np.round(HB['P'][k] * 1e6).astype(int)) for k in w})
        out(' (c) %s: the %d rows: rows %d to %d; loop rows (the last %d) among them %d; moved in z alone %d; toward +z %d; lengths %.3f to %.3f mm; places they stand at in the base %d' % (
            t, len(w), int(w.min()), int(w.max()), L, int((w >= n - L).sum()), zonly, int((dv[w][:, 2] > 0).sum()), float(dl[w].min()), float(dl[w].max()), places))
        for a in range(0, len(w), 12):
            out(' (c) %s rows, each with its step from the base\'s row in mm: %s' % (H['tag'], '; '.join('%d: %.3f %.3f %.3f' % (k, dv[k][0], dv[k][1], dv[k][2]) for k in w[a:a + 12])))
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. These are the base\'s. No draw; no count counted anew.')
done()

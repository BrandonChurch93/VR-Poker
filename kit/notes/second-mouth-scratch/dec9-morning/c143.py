#!/usr/bin/env python3
# c143.py <print limit> <input head glb> <pairs row:inputrow,...> <loop points L> <base film glb> <film glb> [<film glb> ...]
# B6727, by file. No draw, no make. Writes nothing. Each film's rows are read from that film's own file (c142.py read its first argument only).
# For each film: the head's draw is the one with the most points; node moves are not applied (as in c123.py); units m, printed in mm.
# (a) each named row's step from its named input row, three numbers in mm and the length; and the nearest input row to it, with its distance.
# (b) of the last L rows (the loop's copies): how many stand off the base film's same row by more than 0.0005 mm, which, and by what.
# (c) of all rows: the same count against the base film, and the largest.
# B6733 (3): beside every row print stand the path and the hash of the file the row was read from; and a control: the base film
# read through this tool must give 0.000, 0.000, -2.000 mm on every named row (the three earlier prints); if not, it prints and stops.
import sys, json, struct, hashlib
import numpy as np
LIM = int(sys.argv[1]); HEAD = sys.argv[2]; PAIRS = [tuple(int(v) for v in p.split(':')) for p in sys.argv[3].split(',')]; L = int(sys.argv[4]); BASE = sys.argv[5]; FILMS = sys.argv[6:]
lines = []
def out(s): lines.append(s)
def big(path):
    raw = open(path, 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); B = raw[20 + jl + 8:]
    best = None
    for mi, m in enumerate(J['meshes']):
        for pi, p in enumerate(m['primitives']):
            a = J['accessors'][p['attributes']['POSITION']]
            if best is None or a['count'] > best[0]: best = (a['count'], mi, pi, a)
    n, mi, pi, a = best; bv = J['bufferViews'][a['bufferView']]
    assert a['componentType'] == 5126 and a['type'] == 'VEC3'
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', 12)
    if st == 12: P = np.frombuffer(B, dtype='<f4', count=n * 3, offset=off).reshape(n, 3).astype(np.float64)
    else: P = np.array([struct.unpack_from('<3f', B, off + k * st) for k in range(n)], dtype=np.float64)
    return P, hashlib.sha256(raw).hexdigest()[:8], len(raw), J['meshes'][mi].get('name', '?'), len(J['meshes'])
PI, hs, hl, hn, hm = big(HEAD)
out('INPUT HEAD %s: sha256 %s, %d B; the draw with the most points: mesh %s, %d points (of %d meshes)' % (HEAD, hs, hl, hn, len(PI), hm))
PB, bs, bl, bn, bm = big(BASE)
out('BASE FILM %s: sha256 %s, %d B; mesh %s, %d points; loop rows %d to %d' % (BASE, bs, bl, bn, len(PB), len(PB) - L, len(PB) - 1))
def one(path, P, s, l, nm):
    n = len(P)
    out('FILM %s: sha256 %s, %d B; mesh %s, %d points' % (path, s, l, nm, n))
    said = []; steps = []
    for r, j in PAIRS:
        v = (P[r] - PI[j]) * 1000; d = np.linalg.norm(PI - P[r], axis=1) * 1000; k = int(d.argmin())
        said.append('[%s %s] %d from input row %d: %.3f %.3f %.3f mm, length %.3f; nearest input row %d at %.3f mm' % (path, s, r, j, v[0], v[1], v[2], float(np.linalg.norm(v)), k, float(d[k]))); steps.append(v)
    out(' (a) ' + ' | '.join(said))
    if path == BASE:
        bad = [k for k, v in enumerate(steps) if abs(v[0]) > 0.001 or abs(v[1]) > 0.001 or abs(v[2] + 2.0) > 0.001]
        out(' CONTROL (B6733 (3)): the base film read through this tool gives 0.000, 0.000, -2.000 mm on %d of %d named rows: %s' % (len(steps) - len(bad), len(steps), 'HELD' if not bad else 'FAILED; stopped here'))
        if bad:
            for q in lines[:LIM]: print(q[:1500])
            print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(2)
    if n != len(PB): out(' (b), (c) NOT READ: %d points against the base film\'s %d' % (n, len(PB))); return
    dv = (P - PB) * 1000; dl = np.linalg.norm(dv, axis=1); lo = n - L; w = np.where(dl[lo:] > 0.0005)[0] + lo
    out(' (b) loop rows off the base film\'s same row by more than 0.0005 mm: %d of %d: %s' % (len(w), L, '; '.join('%d: %.3f %.3f %.3f' % (k, dv[k][0], dv[k][1], dv[k][2]) for k in w[:12]) + (' (%d more)' % (len(w) - 12) if len(w) > 12 else '')))
    wa = np.where(dl > 0.0005)[0]
    out(' (c) all rows off the base film\'s same row by more than 0.0005 mm: %d of %d; the largest %.3f mm at row %d; of them loop rows %d' % (len(wa), n, float(dl.max()), int(dl.argmax()), int((wa >= lo).sum())))
one(BASE, PB, bs, bl, bn)
for f in FILMS:
    P, s, l, nm, _ = big(f); one(f, P, s, l, nm)
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. No draw; no count counted anew.')
for s in lines[:LIM]: print(s[:1500])
print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM))

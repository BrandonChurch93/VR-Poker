#!/usr/bin/env python3
"""line8_by_shape.py <tier> -- run in the head's tree. A READ BY FILES ALONE of line 8 of the standing list (row B of the lead's
B4193 (2): every stored normal of the skin within 10 mm under the lower lip's line within 20 degrees of the laugh's own surface),
for the lead's B5851 (5): which points stand over 20 degrees and what carries the excess, as counts. No make, no draw, no file
written, NO BAR. The row's own code (tests/faces.head.vince.test.ts, underTheLowerLine) is carried here line for line: the places,
the line, the band, the laugh's own surface as the triangles' own summed by area, the stored NORMAL read from the file. The port is
checked against the row's own printed numbers (points, median, over 10, over 20, greatest). Then, the still's weights being the
test's own (pipeline/heads/vince/tripo/scratch/dark_line.onf4a01da7.json; no weight of src/faces is read or changed):
 (1) every point over 20: its angle, the stored normal against the REST's own surface, how far under the line it stands, how many
     points stand at its place, the parts of the triangles that hold its place;
 (2) each shape of the still LEFT OUT (one at a time, and Left with Right as a pair): how many of the band stand over 20 then, and
     the greatest; each shape ALONE at its weight: the same;
 (3) for every point over 20, the pair whose leaving out lowers its angle most, and to what.
"""
import sys, json, struct
sys.dont_write_bytecode = True; sys.path.insert(0, 'pipeline/heads/vince/tripo')
import numpy as np, mouth_read as mr
tier = sys.argv[1]; f = 'public/assets/men/vince-head.%s.glb' % tier
b = open(f, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + jl])
node = [x for x in j['nodes'] if x.get('name') == 'head'][0]; ex = node['extras']; num = ex['partNumbers']
still = {k: v for k, v in json.load(open('pipeline/heads/vince/tripo/scratch/dark_line.onf4a01da7.json'))['shapes'].items() if v}
g = mr.load(f); h = g['head']; P = np.asarray(h['P'], np.float32); T = np.asarray(h['T']).reshape(-1, 3); part = np.asarray(h['part']); n = len(P)
D = {k: np.asarray(g['acc'](tg['POSITION']), np.float32) for k, tg in zip(h['names'], h['targets'])}
N = np.asarray(g['acc'](j['meshes'][node['mesh']]['primitives'][0]['attributes']['NORMAL']), np.float64)
skin = part == num['skin']
grp = np.arange(n); first = {}
for i in range(n):
    if not skin[i]: continue
    key = tuple(int(round(float(v) * 1e6)) for v in P[i])
    if key in first: grp[i] = first[key]
    else: first[key] = i
behindPlace = np.zeros(n, bool)
for i in ex['skinBehindTheLips']:
    if skin[i]: behindPlace[grp[i]] = True
line = np.zeros(n, bool)
for c in T:
    if not skin[c].all(): continue
    bsum = int(behindPlace[grp[c]].sum())
    if bsum == 0 or bsum == 3: continue
    for i in c:
        if behindPlace[grp[i]]: line[grp[i]] = True
jaw = D['jawOpen']
lower = [i for i in range(n) if line[i] and jaw[i, 1] < -0.008]
band = []; under_mm = {}
for i in range(n):
    if not skin[i] or behindPlace[grp[i]] or line[i] or abs(P[i, 0]) > 0.03 or not (P[i, 2] > 0.02): continue
    lineY = np.inf; nearest = np.inf; nearestY = 0.0
    for jx in lower:
        dx = abs(float(P[jx, 0]) - float(P[i, 0]))
        if dx < 0.003: lineY = min(lineY, float(P[jx, 1]))
        if dx < nearest: nearest = dx; nearestY = float(P[jx, 1])
    under = (nearestY if lineY == np.inf else lineY) - float(P[i, 1])
    if 0 <= under < 0.01: band.append(i); under_mm[i] = under * 1000
band = np.array(band)

def posed(weights):
    Q = P.copy()
    for k, w in weights.items():
        if w: Q = (Q + D[k] * np.float32(w)).astype(np.float32)
    return Q.astype(np.float64)

def own(Q):
    fc = np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]]); o = np.zeros((n, 3))
    for k in range(3): np.add.at(o, grp[T[:, k]], fc)
    return o

def between(a, bb):
    la = np.maximum(np.linalg.norm(a, axis=1), 1e-12); lb = np.maximum(np.linalg.norm(bb, axis=1), 1e-12)
    return np.degrees(np.arccos(np.clip((a * bb).sum(1) / (la * lb), -1, 1)))

def off(weights):
    return between(N[band], own(posed(weights))[grp[band]])

def said(v):
    s = np.sort(v); return (len(v), round(float(s[len(s) // 2]), 1), int((v > 10).sum()), int((v > 20).sum()), round(float(v.max()), 1))

full = off(still); rest = off({})
row = {'film': (81, 16.7, 60, 25, 66.4), 'rough': (26, 9.9, 12, 2, 55.6)}[tier]
print('%s (%s): %d points, %d of them skin; the line %d places, %d of them of the lower lip; the still: %d shapes with a weight' % (tier, f, n, int(skin.sum()), int(line.sum()), len(lower), len(still)))
print("  THE PORT AGAINST THE ROW'S OWN PRINT (points, median, over 10, over 20, greatest): the row %s, this tool %s: %s" % (row, said(full), 'EQUAL' if said(full) == row else 'NOT EQUAL'))
print('  the stored normal against the REST\'s own surface, the band: median %.1f, over 10 at %d, over 20 at %d, greatest %.1f' % (said(rest)[1], said(rest)[2], said(rest)[3], said(rest)[4]))
name = {v: k for k, v in num.items()}
ov = [k for k in np.argsort(-full) if full[k] > 20]
print('  (1) THE %d POINTS OVER 20 DEGREES, greatest first: point: degrees at the laugh | stored against the rest\'s own surface | mm under the line | points at its place | at rest (x, y, z) mm | parts of the triangles at its place' % len(ov))
places = {}
for k in ov:
    i = int(band[k]); same = np.nonzero(grp == grp[i])[0]; tr = T[np.isin(grp[T], [grp[i]]).any(1)]
    kinds = {}
    for c in tr:
        nm = '+'.join(sorted({name[int(part[x])] for x in c})); nm += ' (a corner behind the lips)' if behindPlace[grp[c]].any() else ''
        kinds[nm] = kinds.get(nm, 0) + 1
    places.setdefault(int(grp[i]), []).append(i)
    print('     %5d: %4.1f | %3.1f | %4.1f | %d | (%.1f, %.1f, %.1f) | %s' % (i, full[k], rest[k], under_mm[i], len(same), P[i, 0] * 1000, P[i, 1] * 1000, P[i, 2] * 1000, ', '.join('%s %d' % kv for kv in sorted(kinds.items()))))
print('      the %d points stand at %d places; over 40 degrees: %d points at %d places' % (len(ov), len(places), int((full > 40).sum()), len({int(grp[band[k]]) for k in ov if full[k] > 40})))
moves = [k for k in still if np.abs(D[k][np.unique(T[np.isin(grp[T], grp[band]).any(1)])]).max() > 0]
print('  shapes of the still that move a point of the band\'s triangles: %d of %d: %s' % (len(moves), len(still), ', '.join('%s %.2f' % (k, still[k]) for k in moves)))
pairs = {}
for k in moves: pairs.setdefault(k.replace('Left', '').replace('Right', ''), []).append(k)
print('  (2) LEFT OUT, one at a time: shape(s) | over 20 | over 10 | median | greatest      (the whole still: over 20 %d, over 10 %d, median %.1f, greatest %.1f)' % (said(full)[3], said(full)[2], said(full)[1], said(full)[4]))
out = {}
for label, ks in [(k, [k]) for k in moves] + [(p + ' (both)', ks) for p, ks in pairs.items() if len(ks) == 2]:
    v = off({k: w for k, w in still.items() if k not in ks}); out[label] = v; s = said(v)
    print('     %-28s | %2d | %2d | %4.1f | %4.1f' % (label, s[3], s[2], s[1], s[4]))
print('      ALONE at its weight: shape(s) | over 20 | over 10 | median | greatest')
for label, ks in [(p + (' (both)' if len(ks) == 2 else ''), ks) for p, ks in pairs.items()]:
    s = said(off({k: still[k] for k in ks})); print('     %-28s | %2d | %2d | %4.1f | %4.1f' % (label, s[3], s[2], s[1], s[4]))
print('  (3) EVERY POINT OVER 20: the shape or pair whose leaving out lowers it most, and to what; then the next')
tally = {}
for k in ov:
    best = sorted(((float(v[k]), lab) for lab, v in out.items() if lab.endswith('(both)') or lab.replace('Left', '').replace('Right', '') == lab))[:2]
    tally[best[0][1]] = tally.get(best[0][1], 0) + 1
    print('     %5d: %4.1f -> %4.1f without %s; -> %4.1f without %s' % (int(band[k]), full[k], best[0][0], best[0][1], best[1][0], best[1][1]))
print('      by the shape that lowers it most: %s' % ', '.join('%s %d' % kv for kv in sorted(tally.items(), key=lambda kv: -kv[1])))

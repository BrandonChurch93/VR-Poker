#!/usr/bin/env python3
# c112h.py <film glb>: a read at rest of the base film's file alone. For the skin points of the lip line (skin points,
# mark 0, that share their rest place with a point of a mark over 0) and for three bands of them by rest x, it sets the
# file's own smoothed normal against two sums at rest: (s) the area-weighted mean of the flat normals of the SKIN
# triangles round the point; (j) the same mean over the skin triangles AND the triangles round the points that share
# its rest place (the piece's). It prints how far the file's normal stands from each, and the file's normal's angle
# with straight up (+y) and with forward (+z). Also the same for skin points one ring off the lip line.
# Draws nothing, makes nothing, moves no bar, writes no file.
import json, struct, sys, math
import numpy as np
f = open(sys.argv[1], 'rb'); f.read(12); n, _ = struct.unpack('<II', f.read(8)); J = json.loads(f.read(n)); n2, _ = struct.unpack('<II', f.read(8)); BIN = f.read(n2)
CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    a = J['accessors'][i]; nc = NC[a['type']]; cnt = a['count']; v = J['bufferViews'][a['bufferView']]; c, sz = CT[a['componentType']]
    st = v.get('byteStride') or sz * nc; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    assert 'sparse' not in a
    if st == sz * nc: return np.frombuffer(BIN, dtype='<' + c, count=cnt * nc, offset=o).reshape(cnt, nc).astype(np.float64)
    return np.array([struct.unpack_from('<' + c * nc, BIN, o + i * st) for i in range(cnt)], dtype=np.float64)
mesh = [m for m in J['meshes'] if m.get('name') == 'head'][0]; pr = mesh['primitives'][0]
P = acc(pr['attributes']['POSITION']); NR = acc(pr['attributes']['NORMAL']); part = np.round(acc(pr['attributes']['_PART'])[:, 0]).astype(int)
F = acc(pr['indices'])[:, 0].astype(int).reshape(-1, 3); N = len(P)
fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])   # length = twice the area
skinT = (part[F] == 0).all(axis=1)
sS = np.zeros((N, 3)); sA = np.zeros((N, 3))
for k in range(3):
    np.add.at(sS, F[skinT, k], fn[skinT]); np.add.at(sA, F[:, k], fn)
key = {}
for i in range(N): key.setdefault(tuple(np.round(P[i] * 1e5).astype(int)), []).append(i)
lip = [i for i in range(N) if part[i] == 0 and any(part[j] > 0 for j in key[tuple(np.round(P[i] * 1e5).astype(int))])]
def unit(v):
    l = np.linalg.norm(v); return v / l if l > 1e-15 else v
def ang(u, v): return math.degrees(math.acos(max(-1.0, min(1.0, float(unit(u) @ unit(v))))))
def mean(v): return sum(v) / len(v) if v else float('nan')
def say(label, pts):
    if not pts: print('%s: none' % label); return
    dS, dJ, up, fw, sup = [], [], [], [], []
    for i in pts:
        j = sum((sA[q] for q in key[tuple(np.round(P[i] * 1e5).astype(int))]), np.zeros(3))
        dS.append(ang(NR[i], sS[i])); dJ.append(ang(NR[i], j)); up.append(ang(NR[i], [0, 1, 0])); fw.append(ang(NR[i], [0, 0, 1])); sup.append(ang(sS[i], [0, 1, 0]))
    print('%s: %d points; the file\'s normal from the skin triangles\' mean: mean %.1f degrees (most %.1f); from the mean with the piece\'s triangles joined: mean %.1f (most %.1f); nearer the skin\'s mean on %d points, nearer the joined on %d; the file\'s normal with straight up: mean %.0f (%.0f to %.0f), with forward: mean %.0f; the skin triangles\' mean with straight up: mean %.0f' % (
        label, len(pts), mean(dS), max(dS), mean(dJ), max(dJ), sum(1 for a, b in zip(dS, dJ) if a < b - 0.5), sum(1 for a, b in zip(dS, dJ) if b < a - 0.5), mean(up), min(up), max(up), mean(fw), mean(sup)))
print('head draw: %d points, %d triangles; skin triangles %d; the lip line: %d skin points, rest x %.1f to %.1f mm' % (N, len(F), int(skinT.sum()), len(lip), 1000 * min(P[i][0] for i in lip), 1000 * max(P[i][0] for i in lip)))
ymid = np.median([P[i][1] for i in lip])
upper = [i for i in lip if P[i][1] >= ymid]; lower = [i for i in lip if P[i][1] < ymid]
say('the lip line, all', lip)
for nm, g in (('upper half by rest y', upper), ('lower half by rest y', lower)):
    say('the lip line, %s' % nm, g)
    say('  its left end (rest x under -19 mm)', [i for i in g if 1000 * P[i][0] < -19])
    say('  its middle (rest x -19 to 19 mm)', [i for i in g if -19 <= 1000 * P[i][0] <= 19])
    say('  its right end (rest x over 19 mm)', [i for i in g if 1000 * P[i][0] > 19])
ls = set(lip); ring = set()
for t in F[skinT]:
    if any(int(q) in ls for q in t): ring.update(int(q) for q in t if int(q) not in ls)
say('skin points one ring off the lip line', sorted(ring))
for a, b in ((2724, 2921), (3059, 3306)):
    g = [i for i in lip if a <= i <= b]
    say('lip line points numbered %d to %d (the least points of row 1\'s px)' % (a, b), g)
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")

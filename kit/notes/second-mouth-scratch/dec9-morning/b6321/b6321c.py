# b6321c.py -- the head of b6321a.py (file read, marks, poses, lip line) and ONE new print in place of its sums:
# how far each printed point rides down with the jaw, by the head's own jawOpen shape, against the lip line's points.
# B6321 (4)(a): by file and by sum, no draw, nothing made.
# usage: python3 b6321a.py <film glb> <the page's test file>
# Reads the head draw of the film file (places, _PART, the shapes), lays the weights of the page's LAUGH_PEAK and
# LAUGH_HOLD on it, and prints for each point the page printed in c109:
#   its rest place, the nearest point of the lip line (the loop the page's hold rows use: skin points, _PART 0, that
#   share their rest place with a point of _PART over 0), the hops to that loop over skin triangles, a name by the
#   rule in the words, and at rest, peak and hold the mm by which it stands before (+) or behind (-) the nearest
#   triangle of the piece on the head's own forward line (the file's +z), with that triangle's marks.
# The sum is along the head's own forward line, NOT the eye's ray: the head's place in the room is not in the file.
# (b): the count of marks over the head draw, and whether the points of mark 0 are one block from point 0.
import json, re, struct, sys
import numpy as np

glb, test = sys.argv[1], sys.argv[2]
f = open(glb, 'rb'); f.read(12); n, _ = struct.unpack('<II', f.read(8)); J = json.loads(f.read(n)); n2, _ = struct.unpack('<II', f.read(8)); BIN = f.read(n2)
CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

def view(bv, off, ct, nc, cnt):
    v = J['bufferViews'][bv]; c, sz = CT[ct]; st = v.get('byteStride') or sz * nc; o = v.get('byteOffset', 0) + off
    if st == sz * nc:
        return np.frombuffer(BIN, dtype='<' + c, count=cnt * nc, offset=o).reshape(cnt, nc).astype(np.float64)
    return np.array([struct.unpack_from('<' + c * nc, BIN, o + i * st) for i in range(cnt)], dtype=np.float64)

def acc(i):
    a = J['accessors'][i]; nc = NC[a['type']]; cnt = a['count']
    out = view(a['bufferView'], a.get('byteOffset', 0), a['componentType'], nc, cnt) if 'bufferView' in a else np.zeros((cnt, nc))
    if a.get('normalized'):
        out = out / {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}[a['componentType']]
    if 'sparse' in a:
        s = a['sparse']; k = s['count']
        ix = view(s['indices']['bufferView'], s['indices'].get('byteOffset', 0), s['indices']['componentType'], 1, k)[:, 0].astype(int)
        out = out.copy(); out[ix] = view(s['values']['bufferView'], s['values'].get('byteOffset', 0), a['componentType'], nc, k)
    return out

assert 'KHR_draco_mesh_compression' not in J.get('extensionsUsed', []) and 'EXT_meshopt_compression' not in J.get('extensionsUsed', []), 'packed file'
mesh = [m for m in J['meshes'] if m.get('name') == 'head'][0]; pr = mesh['primitives'][0]
P = acc(pr['attributes']['POSITION']); part = np.round(acc(pr['attributes']['_PART'])[:, 0]).astype(int)
F = acc(pr['indices'])[:, 0].astype(int).reshape(-1, 3); names = mesh['extras']['targetNames']
N = len(P); print(f'head draw: {N} points, {len(F)} triangles, {len(names)} shapes')

# ---- (b) the marks
vals, cts = np.unique(part, return_counts=True)
print('(b) marks over the head draw, points: ' + ', '.join(f'mark {v}: {c} (points {np.nonzero(part == v)[0].min()} to {np.nonzero(part == v)[0].max()})' for v, c in zip(vals, cts)))
z0 = np.nonzero(part == 0)[0]; one_block = len(z0) > 0 and z0.max() == len(z0) - 1
print(f'(b) points of mark 0: {len(z0)}; one block from point 0: {"yes" if one_block else "no"}; highest point of mark 0: {z0.max()}; least point of a mark over 0: {np.nonzero(part > 0)[0].min()}')
tm = np.sort(part[F], axis=1); tv, tc = np.unique(tm, axis=0, return_counts=True)
print('(b) triangles by their three marks: ' + ', '.join(f'{"".join(map(str, v))}: {c}' for v, c in zip(tv, tc)))
mixed = F[(tm[:, 0] == 0) & (tm[:, 2] > 0)]
print(f'(b) triangles that hold a point of mark 0 and a point of a mark over 0: {len(mixed)}' + (f'; their points of mark 0: {len(np.unique(mixed[part[mixed] == 0]))}, least {mixed[part[mixed] == 0].min()}, highest {mixed[part[mixed] == 0].max()}' if len(mixed) else ''))

# ---- the poses
src = open(test).read()
def weights(nm):
    m = re.search(r'const ' + nm + r': Record<string, number> = \{([^}]*)\}', src); return {k: float(v) for k, v in re.findall(r'(\w+): ([0-9.]+)', m.group(1))}
POSES = {'rest': {}, 'peak': weights('LAUGH_PEAK'), 'hold': weights('LAUGH_HOLD')}
def pose(w):
    Q = P.copy(); miss = []
    for k, v in w.items():
        if k not in names: miss.append(k); continue
        Q += v * acc(pr['targets'][names.index(k)]['POSITION'])
    return Q, miss
PL = {}
for nm, w in POSES.items():
    PL[nm], miss = pose(w); print(f'pose {nm}: {len(w)} weights' + (f', of the page and not in the head: {miss}' if miss else ''))

# ---- the lip line: the page's own loop
key = [tuple(np.round(P[i] * 1e5).astype(int)) for i in range(N)]
pieceAt = {}
for i in range(N):
    if part[i] > 0: pieceAt.setdefault(key[i], []).append(i)
loop = np.array([i for i in range(N) if part[i] == 0 and key[i] in pieceAt])
ia = loop[np.argmin(P[loop, 0])]; ib = loop[np.argmax(P[loop, 0])]
print(f'the lip line: {len(loop)} points (points {loop.min()} to {loop.max()}); its corner of least rest x: point {ia} at x {P[ia,0]*1e3:.1f}, y {P[ia,1]*1e3:.1f}, z {P[ia,2]*1e3:.1f} mm; of greatest rest x (the picture\'s right): point {ib} at x {P[ib,0]*1e3:.1f}, y {P[ib,1]*1e3:.1f}, z {P[ib,2]*1e3:.1f} mm')
def line_y(x): return P[ia, 1] + (P[ib, 1] - P[ia, 1]) * (x - P[ia, 0]) / (P[ib, 0] - P[ia, 0])
def loop_name(i): return 'corner' if i in (ia, ib) else ('upper' if P[i, 1] > line_y(P[i, 0]) else 'lower')
ln = [loop_name(i) for i in loop]; print(f'the lip line by the corners\' line: upper {ln.count("upper")}, lower {ln.count("lower")}, corner {ln.count("corner")}')
tw = {i: pieceAt[key[i]] for i in loop}
print(f'the marks of the points that share a rest place with the lip line: ' + ', '.join(f'mark {v}: {c}' for v, c in zip(*np.unique([part[j] for i in loop for j in tw[i]], return_counts=True))))
for nm in POSES:
    g = [np.linalg.norm(PL[nm][i] - PL[nm][j]) * 1e3 for i in loop for j in tw[i]]; print(f'pose {nm}: the largest mm between a point of the lip line and the piece\'s point of the same rest place: {max(g):.2f}')


# ---- the jaw's share: the fall in y of a point under the head's jawOpen shape at weight 1, over the greatest fall on the lip line
D = acc(pr['targets'][names.index('jawOpen')]['POSITION']); fall = -D[:, 1] * 1e3
top = fall[loop].max(); lo = loop[np.argmax(fall[loop])]; hi = loop[np.argmin(fall[loop])]
print(f'jawOpen at weight 1: on the lip line the greatest fall is {top:.1f} mm (point {lo}, rest x {P[lo,0]*1e3:.1f}), the least {fall[loop].min():.1f} mm (point {hi}, rest x {P[hi,0]*1e3:.1f}); the corners: point {ia} {fall[ia]:.1f} mm (share {fall[ia]/top:.2f}), point {ib} {fall[ib]:.1f} mm (share {fall[ib]/top:.2f})')
sh = fall[loop] / top; print(f'the lip line\'s {len(loop)} points by share: under 0.25: {(sh < 0.25).sum()}; 0.25 to 0.75: {((sh >= 0.25) & (sh <= 0.75)).sum()}; over 0.75: {(sh > 0.75).sum()}')
print('the name by the jaw: share over 0.75 = rides with the lower lip; under 0.25 = stays with the upper lip; between = between the two (the corner\'s skin)')
PTS = {'left': [1333, 1556, 1559, 1703, 1702], 'right': [2106, 1664, 1732, 1755, 1756, 1834, 1979, 1980]}
for side, pts in PTS.items():
    for p in pts:
        dl = np.linalg.norm(P[loop] - P[p], axis=1); nl = loop[int(np.argmin(dl))]; s1 = fall[p] / top
        print(f'{side} point {p}: falls {fall[p]:.1f} mm, share {s1:.2f}: {"rides with the lower lip" if s1 > 0.75 else "stays with the upper lip" if s1 < 0.25 else "between the two"}; the lip line\'s nearest point {nl}: share {fall[nl]/top:.2f}; at the peak y {PL["peak"][p,1]*1e3:.1f}, at the hold y {PL["hold"][p,1]*1e3:.1f} mm against the corner\'s {PL["peak"][ia if side=="left" else ib,1]*1e3:.1f} and {PL["hold"][ia if side=="left" else ib,1]*1e3:.1f}')

#!/usr/bin/env python3
# c112g.py <film glb> <the page's test file> <c112 log> <lights file copy>: a read at rest, by file and by sum.
# For the px of draw c112's print (the 3 px right over the outline's top in every column) it finds each px's triangle
# in the film file's head draw (by the print's least point and the triangle's middle, after one fit of the file's
# places at the laugh's peak onto the print's places in the room), and prints by group:
#   (a) the REST place of the triangle's middle and the share by which the light file's skin grade is on there:
#       open = smoothstep(0.75, 1.15, length((rest - centre) / radii)) with the centre and radii of the light file's
#       mouthBox for Donnie (read from the copy of the file, not typed here), and the grade's three numbers;
#   (b) the smoothed normal the file holds at the triangle's three points (rest; with the shapes' own normal deltas if
#       the file holds any), turned into the room by the fit, against the flat normal of c112's print: the angle
#       between them, and with the smoothed one the cosine to his top lamp and the sky lamps' share.
# Groups: row 1's B and C (px under Lum 70 in their boxes), the lit px of the same columns, the middle's px right over
# the top. Draws nothing, makes nothing, moves no bar, writes no file.
import json, re, struct, sys, math
import numpy as np
glb, test, logp, lightp = sys.argv[1:5]
f = open(glb, 'rb'); f.read(12); n, _ = struct.unpack('<II', f.read(8)); J = json.loads(f.read(n)); n2, _ = struct.unpack('<II', f.read(8)); BIN = f.read(n2)
CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def view(bv, off, ct, nc, cnt):
    v = J['bufferViews'][bv]; c, sz = CT[ct]; st = v.get('byteStride') or sz * nc; o = v.get('byteOffset', 0) + off
    if st == sz * nc: return np.frombuffer(BIN, dtype='<' + c, count=cnt * nc, offset=o).reshape(cnt, nc).astype(np.float64)
    return np.array([struct.unpack_from('<' + c * nc, BIN, o + i * st) for i in range(cnt)], dtype=np.float64)
def acc(i):
    a = J['accessors'][i]; nc = NC[a['type']]; cnt = a['count']
    out = view(a['bufferView'], a.get('byteOffset', 0), a['componentType'], nc, cnt) if 'bufferView' in a else np.zeros((cnt, nc))
    if a.get('normalized'): out = out / {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}[a['componentType']]
    if 'sparse' in a:
        s = a['sparse']; k = s['count']
        ix = view(s['indices']['bufferView'], s['indices'].get('byteOffset', 0), s['indices']['componentType'], 1, k)[:, 0].astype(int)
        out = out.copy(); out[ix] = view(s['values']['bufferView'], s['values'].get('byteOffset', 0), a['componentType'], nc, k)
    return out
mesh = [m for m in J['meshes'] if m.get('name') == 'head'][0]; pr = mesh['primitives'][0]
P = acc(pr['attributes']['POSITION']); part = np.round(acc(pr['attributes']['_PART'])[:, 0]).astype(int)
NR = acc(pr['attributes']['NORMAL']) if 'NORMAL' in pr['attributes'] else None
F = acc(pr['indices'])[:, 0].astype(int).reshape(-1, 3); names = mesh['extras']['targetNames']
print('head draw: %d points, %d triangles, %d shapes; the file holds smoothed normals: %s; shapes with their own normal deltas: %d of %d; places span x %.4f to %.4f, y %.4f to %.4f, z %.4f to %.4f' % (
    len(P), len(F), len(names), 'yes' if NR is not None else 'no', sum(1 for t in pr.get('targets', []) if 'NORMAL' in t), len(pr.get('targets', [])), P[:, 0].min(), P[:, 0].max(), P[:, 1].min(), P[:, 1].max(), P[:, 2].min(), P[:, 2].max()))
src = open(test).read()
m = re.search(r'const LAUGH_PEAK: Record<string, number> = \{([^}]*)\}', src); W = {k: float(v) for k, v in re.findall(r'(\w+): ([0-9.]+)', m.group(1))}
Q = P.copy(); NQ = NR.copy() if NR is not None else None; miss = []
for k, v in W.items():
    if k not in names: miss.append(k); continue
    t = pr['targets'][names.index(k)]; Q += v * acc(t['POSITION'])
    if NQ is not None and 'NORMAL' in t: NQ += v * acc(t['NORMAL'])
print('the peak: %d weights%s' % (len(W), (', of the page and not in the head: %s' % miss) if miss else ''))
ls = open(lightp).read().split('\n')
boxes = [(i, l) for i, l in enumerate(ls) if 'mouthBox: [' in l]
grades = [(i, l) for i, l in enumerate(ls) if re.search(r'^\s*grade: \[', l)]
def man_of(i):
    for k in range(i, -1, -1):
        mm = re.match(r'^\s*(sal|vince|donnie): \{', ls[k])
        if mm: return mm.group(1)
    return '?'
bx = [(i, l) for i, l in boxes if man_of(i) == 'donnie']; gd = [(i, l) for i, l in grades if man_of(i) == 'donnie' and i < bx[0][0]] if bx else []
assert len(bx) >= 1, 'no mouthBox under donnie'
BOX = [float(v) for v in re.search(r'\[([^\]]*)\]', bx[0][1]).group(1).split(',')]
GR = [float(v) for v in re.search(r'\[([^\]]*)\]', gd[-1][1]).group(1).split(',')] if gd else None
print('the light file\'s copy: mouthBox under donnie at line %d: %s; the skin grade next above it at line %s: %s; mouthBox lines in the file: %d' % (bx[0][0] + 1, BOX, gd[-1][0] + 1 if gd else '?', GR, len(boxes)))
def sst(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def openAt(p): return sst(0.75, 1.15, math.hypot((p[0] - BOX[0]) / BOX[3], (p[1] - BOX[1]) / BOX[4], (p[2] - BOX[2]) / BOX[5]))
log = open(logp, errors='replace').read().split('\n')
body = [l.split(', no bar: ', 1)[1] for l in log if l.startswith('[mouthpage SCRATCH c112] film')]
head = [b for b in body if b.startswith('lamps: ')][0]
m4 = re.search(r'L4 \w+ (\S+), strength ([\d.]+), colour \w+, at (-?\d+) (-?\d+) (-?\d+) mm', head); L4 = np.array([float(m4.group(k)) for k in (3, 4, 5)])
PX = re.compile(r'^(\d+),(\d+): lit ([\d.]+), paint ([\d.]+); (.+?), (skin|mark \d|tongue|gums|hollow|mixed \d+|its own draw), (front|back), point (\d+), ([\d.]+) mm, at (-?\d+) (-?\d+) (-?\d+); up (\S+), eye (\S+), lamps ?(.*)$')
px = []
for b in body:
    if not b.startswith('px: '): continue
    for s in b[4:].split(' | '):
        mm = PX.match(s.strip())
        if mm: px.append(dict(x=int(mm.group(1)), y=int(mm.group(2)), lit=float(mm.group(3)), paint=float(mm.group(4)), point=int(mm.group(8)), at=np.array([float(mm.group(k)) for k in (10, 11, 12)]), up=float(mm.group(13)), l4=float(mm.group(15).split()[4].rstrip('os'))))
print('px read: %d' % len(px))
fmin = F.min(axis=1); byMin = {}
for t in range(len(F)): byMin.setdefault(int(fmin[t]), []).append(t)
def fit(A, B):
    ma, mb = A.mean(0), B.mean(0); X, Y = A - ma, B - mb
    U, S, Vt = np.linalg.svd(X.T @ Y); d = np.sign(np.linalg.det(Vt.T @ U.T)); D = np.diag([1, 1, d]); R = Vt.T @ D @ U.T
    sc = (S * np.diag(D)).sum() / (X ** 2).sum(); return sc, R, mb - sc * R @ ma
A = np.array([Q[d['point']] for d in px]); B = np.array([d['at'] for d in px])
sc, R, tt = fit(A, B)
for it in range(3):
    for d in px:
        c = byMin.get(d['point'], [])
        cen = [sc * R @ Q[F[t]].mean(0) + tt for t in c]
        k = int(np.argmin([np.linalg.norm(q - d['at']) for q in cen])); d['tri'] = c[k]; d['res'] = float(np.linalg.norm(cen[k] - d['at'])); d['cands'] = len(c)
    A = np.array([Q[F[d['tri']]].mean(0) for d in px]); sc, R, tt = fit(A, B)
res = np.array([d['res'] for d in px])
print('the fit (the file\'s places at the peak onto the print\'s middles): scale %.4f mm for one unit of the file, left over mean %.2f mm, most %.2f mm; candidates a px %d to %d' % (sc, res.mean(), res.max(), min(d['cands'] for d in px), max(d['cands'] for d in px)))
upchk = []
for d in px:
    t = F[d['tri']]; a, b, c = Q[t]; nf = np.cross(b - a, c - a); nf = R @ (nf / np.linalg.norm(nf)); d['flat'] = nf
    upchk.append(abs(math.degrees(math.acos(max(-1, min(1, nf[1])))) - d['up']))
    d['rest'] = P[t].mean(0); d['open'] = openAt(d['rest']); d['openPts'] = [openAt(P[i]) for i in t]; d['marks'] = ''.join(str(part[i]) for i in t)
    if NQ is not None:
        ns = NQ[t].sum(0); ns = R @ (ns / np.linalg.norm(ns)); d['smooth'] = ns
        nr = NR[t].sum(0); nr = R @ (nr / np.linalg.norm(nr)); d['smoothRest'] = nr
print('the check: the file\'s flat normal turned into the room against the print\'s angle with straight up: apart by mean %.1f degrees, most %.1f; triangles of marks other than 000: %d' % (np.mean(upchk), np.max(upchk), sum(1 for d in px if d['marks'] != '000')))
def ang(u, v): return math.degrees(math.acos(max(-1, min(1, float(u @ v)))))
def mean(v): return sum(v) / len(v) if v else float('nan')
def say(label, g):
    if not g: print('%s: none' % label); return
    o = [d['open'] for d in g]; r = np.array([d['rest'] for d in g]) * 1000
    out = '%s: %d px on %d triangles; share lit over paint mean %.2f; rest place x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f mm; the grade\'s share on (open): mean %.2f (%.2f to %.2f), px with it under 0.5: %d, at 0: %d, at 1: %d' % (
        label, len(g), len({d['tri'] for d in g}), mean([d['lit'] / d['paint'] for d in g]), r[:, 0].min(), r[:, 0].max(), r[:, 1].min(), r[:, 1].max(), r[:, 2].min(), r[:, 2].max(), mean(o), min(o), max(o), sum(1 for q in o if q < 0.5), sum(1 for q in o if q <= 0), sum(1 for q in o if q >= 1))
    if GR:
        gl = [0.2126 * (1 + (GR[0] - 1) * q) * 0 + (0.2126 * 0.78 * (1 + (GR[0] - 1) * q) + 0.7152 * 0.22 * (1 + (GR[1] - 1) * q) + 0.0722 * 0.21 * (1 + (GR[2] - 1) * q)) / (0.2126 * 0.78 + 0.7152 * 0.22 + 0.0722 * 0.21) for q in o]
        out += '; the grade\'s gain on the lip paint\'s Lum, before the light (1 with the grade off, %.2f with it whole): mean %.2f (%.2f to %.2f)' % ((0.2126 * 0.78 * GR[0] + 0.7152 * 0.22 * GR[1] + 0.0722 * 0.21 * GR[2]) / (0.2126 * 0.78 + 0.7152 * 0.22 + 0.0722 * 0.21), mean(gl), min(gl), max(gl))
    if 'smooth' in g[0]:
        fs = [ang(d['flat'], d['smooth']) for d in g]
        way = [(L4 - d['at']) / np.linalg.norm(L4 - d['at']) for d in g]
        out += '; the smoothed normal against the flat one: apart by mean %.0f degrees (%.0f to %.0f); cosine above 0 to his top lamp: flat mean %.2f, smoothed mean %.2f; the sky lamps\' share: flat mean %.2f, smoothed mean %.2f; the smoothed normal with straight up: mean %.0f degrees' % (
            mean(fs), min(fs), max(fs), mean([max(0.0, float(d['flat'] @ w)) for d, w in zip(g, way)]), mean([max(0.0, float(d['smooth'] @ w)) for d, w in zip(g, way)]),
            mean([(d['flat'][1] + 1) / 2 for d in g]), mean([(d['smooth'][1] + 1) / 2 for d in g]), mean([math.degrees(math.acos(max(-1, min(1, d['smooth'][1])))) for d in g]))
    print(out)
Bg = [d for d in px if 134 <= d['x'] <= 142 and 532 <= d['y'] <= 534 and d['lit'] < 70]
Cg = [d for d in px if 256 <= d['x'] <= 260 and 531 <= d['y'] <= 533 and d['lit'] < 70]
cols = {}
for d in px: cols.setdefault(d['x'], []).append(d)
M1 = [max(cols[x], key=lambda d: d['y']) for x in sorted(cols) if 153 <= x <= 242]
say('B, row 1\'s left px', Bg); say('C, row 1\'s right px', Cg)
say('the lit px over B (same columns, Lum 70 or more)', [d for d in px if 134 <= d['x'] <= 142 and d['lit'] >= 70])
say('the lit px over C (same columns, Lum 70 or more)', [d for d in px if 256 <= d['x'] <= 260 and d['lit'] >= 70])
say('M1, the middle\'s px right over the top', M1)
say('M1 left half (box x 153 to 197)', [d for d in M1 if d['x'] <= 197]); say('M1 right half (box x 198 to 242)', [d for d in M1 if d['x'] > 197])
allp = sorted(px, key=lambda d: d['open'])
xs = np.array([d['open'] for d in px]); ys = np.array([d['lit'] / d['paint'] for d in px])
print('all %d px: the grade\'s share on against the share lit over paint: Pearson r %.2f; px with the grade\'s share under 0.5: %d, their share lit over paint mean %.2f; px with it at 0.9 or more: %d, mean %.2f' % (
    len(px), float(np.corrcoef(xs, ys)[0, 1]) if xs.std() > 0 else float('nan'), int((xs < 0.5).sum()), float(ys[xs < 0.5].mean()) if (xs < 0.5).any() else float('nan'), int((xs >= 0.9).sum()), float(ys[xs >= 0.9].mean()) if (xs >= 0.9).any() else float('nan')))
print('by column, the px right over the top (box x: the grade\'s share on, share lit over paint): ' + ', '.join('%d: %.2f, %.2f' % (x, max(cols[x], key=lambda d: d['y'])['open'], max(cols[x], key=lambda d: d['y'])['lit'] / max(cols[x], key=lambda d: d['y'])['paint']) for x in sorted(cols) if x % 4 == 0 or x < 144 or x > 252))
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")

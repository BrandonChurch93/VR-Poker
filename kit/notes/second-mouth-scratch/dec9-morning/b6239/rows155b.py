# a read at rest from the film file alone (no draw, nothing made, no file changed): which triangles stand at the rows over the lip's
# top in the band's columns at the peak, laid from a near eye (not flat, as rows155.py was). The eye is not in the file: its tilt,
# its distance and the picture's row offset are fitted so that the nearest all-skin triangle's mean rest y and z, row by row, give
# c104's own printed rest y and z on rows y 159 to 185 of the box. Rows y 155 to 158, 186 and 187 are kept out of the fit: they are
# the check. Usage: rows155b.py <film glb> <c103 log> <c104 log>
import io, re, sys
import numpy as np
from PIL import Image
sys.path.insert(0, '/tmp/l99/pm')
import glbio
np.seterr(all='ignore')
WL = np.array([0.2126, 0.7152, 0.0722]); X0, Y0, FOV, HH = 642, 443, 26.3, 900
F = (HH / 2) / np.tan(np.radians(FOV / 2))      # px, from the test's FOV (its line 167) and the picture's 900 rows
PEAK = eval(re.search(r'^PEAK = (dict\(.*\))$', open('/tmp/l99/gradeopen.py').read(), re.M).group(1))
g, b = glbio.load(sys.argv[1])
log3 = open(sys.argv[2]).read(); log4 = open(sys.argv[3]).read()
bx0, bx1 = [int(v) for v in re.search(r"film lip's fall on [^:]+: the top band x (\d+) to (\d+),", log3).groups()]
o0, o1 = [int(v) for v in re.search(r"\(the opening x (\d+) to (\d+), ", log3).groups()]
ltop = int(re.search(r"the lip's top at y (\d+)", log3).group(1))
line = [l for l in log4.split('\n') if '[mouthpage SCRATCH c104]' in l][0]
drawn = {}
for m in re.finditer(r'y (\d+): lit ([\d.]+), readers ([\d.]+), paint ([\d.]+), skin (\d+) of (\d+), laid (\d+), open \S+ least \S+ shut \d+, part \d+, whole \d+, rest y (\S+), rest z ([-\d.]+)', line):
    drawn[int(m.group(1)) - Y0] = dict(lit=float(m.group(2)), paint=float(m.group(4)), skin=int(m.group(5)), ry=float(m.group(8).rstrip(',')), rz=float(m.group(9)))


def local(node):
    if 'matrix' in node: return np.array(node['matrix'], float).reshape(4, 4).T
    t = np.array(node.get('translation', [0, 0, 0]), float); q = np.array(node.get('rotation', [0, 0, 0, 1]), float); s = np.array(node.get('scale', [1, 1, 1]), float)
    x, y, z, w = q
    R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    M = np.eye(4); M[:3, :3] = R * s; M[:3, 3] = t
    return M


parent = {c: i for i, n in enumerate(g['nodes']) for c in n.get('children', [])}


def world(i):
    M = local(g['nodes'][i])
    while i in parent:
        i = parent[i]; M = local(g['nodes'][i]) @ M
    return M


def draw(name):
    i, node = glbio.node_of(g, name); D = glbio.read_draw(g, b, name); A = D['attrs']
    P = A['POSITION'].astype(np.float64); Q = P.copy(); used = 0
    for k, w in PEAK.items():
        if k in D['names']:
            Q += w * D['targets'][D['names'].index(k)]; used += 1
    rel = np.linalg.inv(world(glbio.node_of(g, 'head')[0])) @ world(i)      # into the head's own frame
    Q = Q @ rel[:3, :3].T + rel[:3, 3]
    mat = g['materials'][D['prim']['material']]; pbr = mat.get('pbrMetallicRoughness', {})
    lin = None
    if 'baseColorTexture' in pbr:
        al = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, b, g['textures'][pbr['baseColorTexture']['index']]['source']))).convert('RGB')).astype(float) / 255
        lin = np.where(al <= 0.04045, al / 12.92, ((al + 0.055) / 1.055) ** 2.4)
    fac = np.array((pbr.get('baseColorFactor') or [1, 1, 1, 1])[:3], float)
    part = np.round(A['_PART'][:, 0]).astype(int) if '_PART' in A else np.full(len(P), -1)
    col = A['COLOR_0'][:, :3].astype(np.float64) if 'COLOR_0' in A else np.ones((len(P), 3))
    uv = A['TEXCOORD_0'].astype(np.float64) if 'TEXCOORD_0' in A else np.zeros((len(P), 2))
    print('  draw %s: %d points, %d triangles, shapes %d (of the peak\'s %d named here: %d), two-sided %s, its place against the head\'s: moved %.1f mm'
          % (name, len(P), len(D['idx']), len(D['names']), len(PEAK), used, bool(mat.get('doubleSided', False)), 1000 * np.linalg.norm(rel[:3, 3])))
    return dict(name=name, P=P, Q=Q, idx=D['idx'], part=part, col=col, uv=uv, lin=lin, fac=fac, two=bool(mat.get('doubleSided', False)))


print('THE DRAWS, from the film file:')
head = draw('head'); low = draw('teeth_lower'); up = draw('teeth_upper')
# the two lip corners (the loop's ends, as gradeopen.py finds them) set the picture's middle column
keys = [tuple(np.round(p * 1e5).astype(int)) for p in head['P']]
pieceAt = {k for k, q in zip(keys, head['part']) if q > 0}
loop = np.array([i for i in range(len(head['P'])) if head['part'][i] == 0 and keys[i] in pieceAt])
ia, ib = loop[np.argmin(head['P'][loop, 0])], loop[np.argmax(head['P'][loop, 0])]
xm = (head['Q'][ia, 0] + head['Q'][ib, 0]) / 2
midx = X0 + (o0 + o1) / 2 + 0.5
skinT = (head['part'][head['idx']] == 0).all(axis=1)
REF = np.array([xm, head['Q'][loop, 1].mean(), head['Q'][loop, 2].max()])   # a place near the lips; the eye turns about it
print('  the loop: %d points, ends %d and %d; the middle of the two corners at x %.1f mm of the head, set at column %.1f' % (len(loop), ia, ib, 1000 * xm, midx))


def lay(d, th, dist, cy):
    n = np.array([0, np.sin(th), np.cos(th)]); u = np.array([0, np.cos(th), -np.sin(th)]); C = REF + dist * n
    dd = d['Q'] - C; zz = -(dd @ n)
    return midx + F * dd[:, 0] / zz, cy - F * (dd @ u) / zz, zz, C


def cast(d, sx, sy, sz, C, rows, sel=None, cull=True):
    """for each px (rows x the band's columns): the nearest triangle covering its middle. Returns tri index (-1 none), bary, depth."""
    idx = d['idx']; T = np.arange(len(idx))
    if sel is not None: T = T[sel]
    a0, a1, a2 = idx[T, 0], idx[T, 1], idx[T, 2]
    xs = np.stack([sx[a0], sx[a1], sx[a2]]); ys = np.stack([sy[a0], sy[a1], sy[a2]])
    ok = (xs.max(0) >= X0 + bx0) & (xs.min(0) <= X0 + bx1 + 1) & (ys.max(0) >= Y0 + rows[0]) & (ys.min(0) <= Y0 + rows[-1] + 1) & (np.stack([sz[a0], sz[a1], sz[a2]]).min(0) > 0)
    if cull and not d['two']:
        nrm = np.cross(d['Q'][a1] - d['Q'][a0], d['Q'][a2] - d['Q'][a0]); ok &= ((C - d['Q'][a0]) * nrm).sum(1) > 0
    T = T[ok]; a0, a1, a2 = idx[T, 0], idx[T, 1], idx[T, 2]
    npx = len(rows) * (bx1 - bx0 + 1)
    if not len(T): return np.full(npx, -1), np.zeros((npx, 3)), np.full(npx, np.inf)
    qx, qy = np.meshgrid(np.arange(X0 + bx0, X0 + bx1 + 1) + 0.5, Y0 + np.array(rows) + 0.5); qx = qx.ravel()[:, None]; qy = qy.ravel()[:, None]
    p0x, p0y, p1x, p1y, p2x, p2y = sx[a0], sy[a0], sx[a1], sy[a1], sx[a2], sy[a2]
    den = (p1y - p2y) * (p0x - p2x) + (p2x - p1x) * (p0y - p2y); den = np.where(np.abs(den) < 1e-12, np.nan, den)
    w0 = ((p1y - p2y) * (qx - p2x) + (p2x - p1x) * (qy - p2y)) / den; w1 = ((p2y - p0y) * (qx - p2x) + (p0x - p2x) * (qy - p2y)) / den; w2 = 1 - w0 - w1
    zq = w0 * sz[a0] + w1 * sz[a1] + w2 * sz[a2]
    zq = np.where((w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6), zq, np.inf)
    j = np.argmin(zq, axis=1); r = np.arange(len(j)); hit = np.isfinite(zq[r, j])
    return np.where(hit, T[j], -1), np.stack([w0[r, j], w1[r, j], w2[r, j]], axis=1), np.where(hit, zq[r, j], np.inf)


def restmean(th, dist, cy, rows):
    sx, sy, sz, C = lay(head, th, dist, cy)
    t, w, _ = cast(head, sx, sy, sz, C, rows, sel=skinT, cull=False)   # as c104's print: the nearest all-skin triangle, either face
    out = {}
    for k, y in enumerate(rows):
        s = slice(k * (bx1 - bx0 + 1), (k + 1) * (bx1 - bx0 + 1)); tt = t[s]; ww = w[s]; h = tt >= 0
        if not h.any():
            out[y] = (np.nan, np.nan, 0); continue
        rp = (head['P'][head['idx'][tt[h]]] * ww[h][:, :, None]).sum(1)
        out[y] = (1000 * rp[:, 1].mean(), 1000 * rp[:, 2].mean(), int(h.sum()))
    return out


FIT = list(range(ltop + 1, ltop + 28))


def cost(p):
    rm = restmean(p[0], p[1], p[2], FIT)
    return sum(((rm[y][0] - drawn[y]['ry']) ** 2 + (rm[y][1] - drawn[y]['rz']) ** 2) if rm[y][2] else 400.0 for y in FIT)


# start: flat-like (no tilt), the distance from gradeopen's 1,664.7 px to a metre, the row offset from the lip's top
p = np.array([0.0, F / 1664.7, 0.0]); sx, sy, sz, C = lay(head, p[0], p[1], 0.0)
crest = sy[loop[np.abs(head['P'][loop, 0] - xm) < 0.006]].max()
p[2] = Y0 + ltop - crest
best = cost(p); step = np.array([np.radians(2.0), 0.05, 1.5]); n = 1
while step[0] > np.radians(0.02) and n < 400:
    moved = False
    for k in range(3):
        for sgn in (1, -1):
            q = p.copy(); q[k] += sgn * step[k]; c = cost(q); n += 1
            if c < best: p, best, moved = q, c, True
    if not moved: step = step / 2
print('THE FIT (rows y %d to %d of the box, %d reckonings): the eye tilted %.2f degrees over the level, %.3f m off, row offset %.1f; the sum of squares %.2f mm2 over %d rows'
      % (FIT[0], FIT[-1], n, np.degrees(p[0]), p[1], p[2], best, len(FIT)))
ALL = list(range(ltop - 8, ltop + 30))
rm = restmean(p[0], p[1], p[2], ALL)
worst = max(max(abs(rm[y][0] - drawn[y]['ry']), abs(rm[y][1] - drawn[y]['rz'])) for y in FIT)
print('CHECK A (the fit\'s own rows): the worst gap of rest y or z on a row %.2f mm; CHECK %s (0.6 mm or under).' % (worst, 'HOLDS' if worst <= 0.6 else 'FAILS'))
out_rows = [y for y in (ltop - 3, ltop - 2, ltop - 1, ltop, ltop + 28, ltop + 29) if y in drawn]
gaps = ['y %d: file %.1f, %.1f; draw %.1f, %.1f' % (y, rm[y][0], rm[y][1], drawn[y]['ry'], drawn[y]['rz']) for y in out_rows]
okB = all(abs(rm[y][0] - drawn[y]['ry']) <= (15 if y < ltop - 1 else 3 if y < ltop else 1.5) and abs(rm[y][1] - drawn[y]['rz']) <= (25 if y < ltop - 1 else 8 if y < ltop else 1.5) for y in out_rows)
print('CHECK B (rows kept out of the fit; the nearest all-skin triangle\'s mean rest y, z in mm): %s; CHECK %s' % (' | '.join(gaps), 'HOLDS' if okB else 'FAILS'))
print('  (bars of check B, set before the run: y %d and %d within 15 mm of y and 25 mm of z; y %d within 3 and 8; the others within 1.5 and 1.5)' % (ltop - 3, ltop - 2, ltop - 1))
# what stands on top, any part, the card's way (one-sided draws show their front faces only)
PN = {-1: 'node', 0: 'skin', 1: 'upper', 2: 'lower', 3: 'tongue', 4: 'gums', 5: 'hollow'}
CMAP = {0: (1, 1, 1), 3: (1, 0, 0), 4: (0, 1, 0), 5: (0, 0, 1), 1: (1, 1, 0)}
res = {}
for d in (head, low, up):
    sx, sy, sz, C = lay(d, p[0], p[1], p[2]); res[d['name']] = cast(d, sx, sy, sz, C, ALL) + (d,)


def paintlum(d, t, w):
    tri = d['idx'][t]; uvq = (d['uv'][tri] * w[:, None]).sum(0); cq = (d['col'][tri] * w[:, None]).sum(0)
    tex = d['lin'][min(max(int(uvq[1] * d['lin'].shape[0]), 0), d['lin'].shape[0] - 1), min(max(int(uvq[0] * d['lin'].shape[1]), 0), d['lin'].shape[1] - 1)] if d['lin'] is not None else np.ones(3)
    v = tex * cq * d['fac']; enc = np.where(v <= 0.0031308, 12.92 * v, 1.055 * np.clip(v, 0, None) ** (1 / 2.4) - 0.055)
    return 255 * float(np.clip(enc, 0, 1) @ WL)


print("ROWS, the band's columns x %d to %d of the box (35 px): what is nearest the eye at each px, by the file laid from the fitted eye:" % (bx0, bx1))
print('  y: counts by what is on top; of the head\'s own tops, px that read white on the parts\' picture; the paint\'s Lum by the file of the tops')
print('     (mean); the rest y, z in mm of the head\'s own tops || c104\'s draw: skin px, paint, lit')
nb = bx1 - bx0 + 1
for k, y in enumerate(ALL):
    if not (ltop - 8 <= y <= ltop + 3): continue
    cnt = {}; white = 0; pl = []; ry = []; rz = []
    for c in range(nb):
        i = k * nb + c; cand = [(res[nm][2][i], nm) for nm in ('head', 'teeth_lower', 'teeth_upper') if res[nm][0][i] >= 0]
        if not cand:
            cnt['nothing'] = cnt.get('nothing', 0) + 1; continue
        _, nm = min(cand); t, w, _, d = res[nm]; tri = d['idx'][t[i]]
        if nm == 'head':
            ps = d['part'][tri]; lab = PN.get(int(ps[0]), 'part %d' % ps[0]) if (ps == ps[0]).all() else 'mixed'
            pc = (np.array([CMAP.get(int(q), (0, 1, 1)) for q in ps], float) * w[i][:, None]).sum(0); white += int((pc > 0.5).all())
            rp = (d['P'][tri] * w[i][:, None]).sum(0); ry.append(rp[1]); rz.append(rp[2])
        else:
            lab = 'the ' + nm.replace('teeth_', '') + ' teeth\'s node'
        cnt[lab] = cnt.get(lab, 0) + 1; pl.append(paintlum(d, t[i], w[i]))
    dr = drawn.get(y)
    print('  y %d: %s; white %d; paint %s; rest y %s, z %s || %s'
          % (y, ', '.join('%s %d' % kv for kv in sorted(cnt.items(), key=lambda kv: -kv[1])), white, ('%.1f' % np.mean(pl)) if pl else 'none',
             ('%.1f' % (1000 * np.mean(ry))) if ry else 'none', ('%.1f' % (1000 * np.mean(rz))) if rz else 'none',
             ('skin %d, paint %.1f, lit %.1f' % (dr['skin'], dr['paint'], dr['lit'])) if dr else 'not printed by c104'))

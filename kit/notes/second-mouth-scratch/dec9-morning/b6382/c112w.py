#!/usr/bin/env python3
# c112w.py <film glb> <the page's test file> <c112 log> <lights file copy> <c112g.py>: a read at rest for B6382 (4), no draw.
# Rows 7 and 8 of the film page (the upper teeth over the lower lip's top band; the band over the lip's box) with the
# lamps of draw c112's print: which lamps hold the seen upper teeth and the lower lip's rows.
#  - c112g.py is run as it stands, its print kept back, for its reader of the file, its fit of the file's places at
#    the laugh's peak onto the room (from c112's 396 px) and its px list.
#  - the lower lip: for each picture row of c104's kept line (in the same log) between the lip's top and the box's end,
#    and each of the band's columns, the nearest all-skin triangle that faces the eye, by rest x and y, with rest z
#    within 6 mm of the row's printed rest z. Rest x of a column from a straight fit over c112's px.
#  - the upper teeth: the teeth_upper draw's triangles laid into the room by the file's node places and the same fit;
#    seen = faces the eye and a straight ray to the eye meets no triangle of the file.
#  - for each: the flat and the smoothed normal against straight up, his top lamp and his fill (cosine, the cone's
#    share by the smoothstep of the cone and its soft edge), the sky lamps' share ((normal's up part + 1) / 2), and BY A
#    RAY AT REST whether a straight line to his top lamp meets a triangle of the file first (an ESTIMATE of the lamp's
#    shadow: the game's own shadow map is not read here), with the draw that stands in the way.
# Draws nothing, makes nothing, moves no bar, writes no file.
import io, contextlib, json, math, re, sys
import numpy as np
glb, test, logp, lightp, gpy = sys.argv[1:6]
G = {'__name__': 'c112g_kept_back'}; old = sys.argv; sys.argv = [gpy, glb, test, logp, lightp]
try:
    with contextlib.redirect_stdout(io.StringIO()): exec(compile(open(gpy).read(), gpy, 'exec'), G)
finally: sys.argv = old
J, acc, P, Q, NR, F, part, sc, R, tt, px, head, log, res = (G[k] for k in ('J', 'acc', 'P', 'Q', 'NR', 'F', 'part', 'sc', 'R', 'tt', 'px', 'head', 'log', 'res'))
print('c112g.py run as it stands, its print kept back: %d px, the fit leaves mean %.2f mm, most %.2f mm; scale %.2f mm for one unit of the file' % (len(px), res.mean(), res.max(), sc))
# ---- lamps and the eye from c112's head line
LAMP = re.compile(r'(L\d+) (\w+) (\S+), strength ([\d.]+), colour (\w+), at (-?\d+) (-?\d+) (-?\d+) mm(?:, aimed at (-?\d+) (-?\d+) (-?\d+) mm, cone ([\d.]+) degrees, softness ([\d.]+))?')
lamps = {}
for m in LAMP.finditer(head):
    lamps[m.group(1)] = dict(kind=m.group(2), name=m.group(3), k=float(m.group(4)), at=np.array([float(m.group(i)) for i in (6, 7, 8)]),
                             aim=np.array([float(m.group(i)) for i in (9, 10, 11)]) if m.group(9) else None, cone=float(m.group(12)) if m.group(12) else None, soft=float(m.group(13)) if m.group(13) else None)
top = [v for v in lamps.values() if v['name'].endswith('man-top-donnie')][0]; fill = [v for v in lamps.values() if v['name'].endswith('man-fill-donnie')][0]
me = re.search(r'the eye at (-?\d+) (-?\d+) (-?\d+) mm', head); EYE = np.array([float(me.group(i)) for i in (1, 2, 3)])
print('lamps read from c112\'s line: %d; his top lamp %s strength %.2f at %s, cone %.0f, softness %.2f; his fill %s strength %.2f at %s, cone %.0f, softness %.2f; the eye at %s mm' % (
    len(lamps), top['name'], top['k'], top['at'].astype(int).tolist(), top['cone'], top['soft'], fill['name'], fill['k'], fill['at'].astype(int).tolist(), fill['cone'], fill['soft'], EYE.astype(int).tolist()))
def unit(v): return v / np.linalg.norm(v)
def sst(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))) if b != a else float(x >= a); return t * t * (3 - 2 * t)
def cone(l, p):
    c = float(unit(p - l['at']) @ unit(l['aim'] - l['at'])); return sst(math.cos(math.radians(l['cone'])), math.cos(math.radians(l['cone'] * (1 - l['soft']))), c)
# ---- the file's nodes
nodes = J['nodes']; parent = {}
for i, n in enumerate(nodes):
    for c in n.get('children', []): parent[c] = i
def loc(n):
    if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
    T = np.eye(4); x, y, z, w = n.get('rotation', [0, 0, 0, 1]); s = n.get('scale', [1, 1, 1])
    Rm = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    T[:3, :3] = Rm @ np.diag(s); T[:3, 3] = n.get('translation', [0, 0, 0]); return T
def wm(i):
    M = loc(nodes[i])
    while i in parent: i = parent[i]; M = loc(nodes[i]) @ M
    return M
def eff(i):
    n = nodes[i]
    if 'skin' not in n: return wm(i), 'no skin'
    sk = J['skins'][n['skin']]; ib = acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1) if 'inverseBindMatrices' in sk else [np.eye(4)] * len(sk['joints'])
    Ms = [wm(j) @ ib[k] for k, j in enumerate(sk['joints'])]
    return Ms[0], 'skin of %d joints, their rest places apart by at most %.2g of a unit' % (len(Ms), max(float(np.abs(M - Ms[0]).max()) for M in Ms))
hm = [i for i, m in enumerate(J['meshes']) if m.get('name') == 'head'][0]; hn = [i for i, n in enumerate(nodes) if n.get('mesh') == hm][0]
E, hsay = eff(hn); Einv = np.linalg.inv(E)
def room(p): return sc * (p @ R.T) + tt
# every triangle of the file in the room: the head at the peak, the other draws at rest
V = [room(Q)]; T = [F]; lab = ['head'] * len(F); off = len(Q); teeth = None; said = []
for i, n in enumerate(nodes):
    if 'mesh' not in n or i == hn: continue
    M, s = eff(i); M = Einv @ M; k0 = sum(len(t) for t in T)
    for p in J['meshes'][n['mesh']]['primitives']:
        pts = acc(p['attributes']['POSITION']); pts = pts @ M[:3, :3].T + M[:3, 3]
        fi = acc(p['indices'])[:, 0].astype(int).reshape(-1, 3) if 'indices' in p else np.arange(len(pts)).reshape(-1, 3)
        if n.get('name') == 'teeth_upper':
            nr = acc(p['attributes']['NORMAL']) @ np.linalg.inv(M[:3, :3]); nr = nr / np.linalg.norm(nr, axis=1)[:, None]
            teeth = dict(pts=room(pts), nr=nr @ R.T, f=fi, k0=sum(len(t) for t in T))
        V.append(room(pts)); T.append(fi + off); off += len(pts); lab += [n.get('name', '?')] * len(fi)
    said.append('%s %d (%s)' % (n.get('name', '?'), sum(len(t) for t in T) - k0, s))
V = np.vstack(V); T = np.vstack(T); lab = np.array(lab)
V0 = V[T[:, 0]]; E1 = V[T[:, 1]] - V0; E2 = V[T[:, 2]] - V0
print('the file\'s draws, triangles: head %d (%s); %s' % (len(F), hsay, '; '.join(said)))
assert teeth is not None, 'no teeth_upper node'
def first_hit(o, d, far):
    h = np.cross(d, E2); a = (E1 * h).sum(1); ok = np.abs(a) > 1e-12; f = 1.0 / np.where(ok, a, 1.0)
    s = o - V0; u = f * (s * h).sum(1); q = np.cross(s, E1); v = f * (q @ d); t = f * (E2 * q).sum(1)
    m = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 0.05) & (t < far)
    if not m.any(): return -1
    return int(np.where(m, t, np.inf).argmin())
def what(k):
    if k < 0: return 'open'
    if lab[k] != 'head': return str(lab[k])
    return 'head ' + {0: 'skin', 3: 'tongue', 4: 'gums', 5: 'hollow'}.get(int(np.bincount(part[F[k]]).argmax()), 'other')
def terms(p, nf, ns):
    wt = unit(top['at'] - p); wf = unit(fill['at'] - p); k = first_hit(p + 0.3 * nf, wt, float(np.linalg.norm(top['at'] - p)))
    return dict(upF=math.degrees(math.acos(max(-1, min(1, nf[1])))), upS=math.degrees(math.acos(max(-1, min(1, ns[1])))), cF=max(0.0, float(nf @ wt)), cS=max(0.0, float(ns @ wt)), cone4=cone(top, p),
                fS=max(0.0, float(ns @ wf)), cone5=cone(fill, p), skyF=(nf[1] + 1) / 2, skyS=(ns[1] + 1) / 2, shade=k >= 0, by=what(k))
def mean(v): v = list(v); return sum(v) / len(v) if v else float('nan')
def wmean(v, w): v = np.array(list(v), float); w = np.array(list(w), float); return float((v * w).sum() / w.sum()) if len(v) else float('nan')
def group(label, g, w=None):
    if not g: print('%s: none' % label); return
    w = [1.0] * len(g) if w is None else w; by = {}
    for d, x in zip(g, w):
        if d['shade']: by[d['by']] = by.get(d['by'], 0) + x
    tot = sum(w)
    print('%s: flat normal with straight up %.0f degrees, smoothed %.0f; his top lamp: cosine flat %.2f, smoothed %.2f, cone\'s share %.2f, in shade by a ray %.2f%s, so cosine x cone x open to the lamp: flat %.2f, smoothed %.2f; his fill: cosine smoothed %.2f, cone\'s share %.2f; the sky lamps\' share: flat %.2f, smoothed %.2f' % (
        label, wmean([d['upF'] for d in g], w), wmean([d['upS'] for d in g], w), wmean([d['cF'] for d in g], w), wmean([d['cS'] for d in g], w), wmean([d['cone4'] for d in g], w), wmean([float(d['shade']) for d in g], w),
        (' (in the way: ' + ', '.join('%s %.2f' % (k, v / tot) for k, v in sorted(by.items(), key=lambda kv: -kv[1])) + ')') if by else '',
        wmean([d['cF'] * d['cone4'] * (0.0 if d['shade'] else 1.0) for d in g], w), wmean([d['cS'] * d['cone4'] * (0.0 if d['shade'] else 1.0) for d in g], w),
        wmean([d['fS'] for d in g], w), wmean([d['cone5'] for d in g], w), wmean([d['skyF'] for d in g], w), wmean([d['skyS'] for d in g], w)))
# ---- across the picture: px for a mm, from c112's px right over the top
cols = {}
for d in px: cols.setdefault(d['x'], []).append(d)
M1 = [max(cols[x], key=lambda d: d['y']) for x in sorted(cols)]
ctr = np.array([d['at'] for d in M1]).mean(0); view = unit(ctr - EYE); eu = unit(np.cross(view, np.array([0.0, 1.0, 0.0])))
uu = np.array([float((d['at'] - EYE) @ eu) for d in M1]); bx = np.array([float(d['x']) for d in M1]); A = np.polyfit(uu, bx, 1)
if A[0] < 0: eu = -eu; uu = -uu; A = np.polyfit(uu, bx, 1)
pxmm = float(A[0]); print('across the picture: %.3f px for a mm at the lip (a straight fit of box x over the place across, left over %.1f px in the mean); the mouth\'s middle stands %.0f mm from the eye' % (pxmm, float(np.abs(np.polyval(A, uu) - bx).mean()), float(np.linalg.norm(ctr - EYE))))
rx = np.array([d['rest'][0] * 1000 for d in M1]); B = np.polyfit(bx, rx, 1)
print('rest x of a column: %.4f mm for a px of box x, left over %.2f mm in the mean' % (B[0], float(np.abs(np.polyval(B, bx) - rx).mean())))
# ---- the lower lip's rows from c104's kept line
l104 = [l for l in log if l.startswith('[mouthpage SCRATCH c104] film')][0]
mh = re.search(r'rows y (\d+) to (\d+) of the picture, columns x (\d+) to (\d+), the lip\'s top y (\d+), the crease y (\d+)', l104)
ry0, ry1, cx0, cx1, lipTop, crease = (int(v) for v in mh.groups())
l8 = [l for l in log if l.startswith('[mouthpage] film lip\'s fall')][0]
mb = re.search(r'the top band x (\d+) to (\d+), y (\d+) to (\d+) at a mean Lum of [\d.]+ over the box x (\d+) to (\d+), y (\d+) to (\d+)', l8); bandx0, bandx1, by0, by1, _, _, qy0, qy1 = (int(v) for v in mb.groups())
l7 = [l for l in log if l.startswith('[mouthpage] film teeth over lip')][0]; boxTop = int(re.search(r'the lip\'s top at y (\d+)', l7).group(1)); dy = lipTop - boxTop; dx = cx0 - bandx0
print('c104\'s rows: picture y %d to %d, columns x %d to %d, the lip\'s top y %d, the crease y %d; the box stands %d px across and %d px down from the picture\'s corner; so the top band is picture y %d to %d and the box y %d to %d' % (ry0, ry1, cx0, cx1, lipTop, crease, dx, dy, by0 + dy, by1 + dy, qy0 + dy, qy1 + dy))
rows = {int(m.group(1)): dict(lit=float(m.group(2)), paint=float(m.group(3)), ry=float(m.group(4)), rz=float(m.group(5))) for m in re.finditer(r'y (\d+): lit ([\d.]+), readers [\d.]+, paint ([\d.]+), .*?rest y (-?[\d.]+), rest z (-?[\d.]+)', l104)}
skin = np.where((part[F] == 0).all(axis=1))[0]; RM = P[F[skin]].mean(1) * 1000; QM = room(Q)[F[skin]]; qmid = QM.mean(1)
fn = np.cross(QM[:, 1] - QM[:, 0], QM[:, 2] - QM[:, 0]); fn = fn / np.linalg.norm(fn, axis=1)[:, None]; faces = ((EYE - qmid) * fn).sum(1) > 0
RQ = room(Q); NRr = NR @ R.T; cache = {}; lip = {}
for y in range(max(ry0, lipTop), min(ry1, qy1 + dy) + 1):
    if y not in rows: continue
    r = rows[y]; out = []
    for cx in range(cx0, cx1 + 1):
        x = float(np.polyval(B, cx - dx)); ok = faces & (np.abs(RM[:, 2] - r['rz']) <= 6.0)
        if not ok.any(): continue
        dd = np.where(ok, np.hypot(RM[:, 0] - x, RM[:, 1] - r['ry']), np.inf); k = int(dd.argmin()); t = int(skin[k])
        if t not in cache:
            ns = NRr[F[t]].sum(0); cache[t] = terms(qmid[k], fn[k], unit(ns))
        e = dict(cache[t]); e['tri'] = t; e['off'] = float(dd[k]); e['offz'] = float(abs(RM[k, 2] - r['rz'])); out.append(e)
    lip[y] = out
allp = [e for y in lip for e in lip[y]]
print('the lower lip: %d rows, %d px, %d triangles; a px\'s triangle stands off its row\'s printed rest place by mean %.2f mm across and up, most %.2f; off the row\'s printed rest z by mean %.2f mm, most %.2f' % (
    len(lip), len(allp), len({e['tri'] for e in allp}), mean(e['off'] for e in allp), max(e['off'] for e in allp), mean(e['offz'] for e in allp), max(e['offz'] for e in allp)))
def rowsOf(a, b): return [e for y in lip if a <= y <= b for e in lip[y]]
def share(a, b): ys = [y for y in lip if a <= y <= b]; return mean(rows[y]['lit'] for y in ys), mean(rows[y]['paint'] for y in ys)
for label, a, b in (('the lip\'s top band (box y %d to %d)' % (by0, by1), by0 + dy, by1 + dy), ('the lip\'s box (box y %d to %d)' % (qy0, qy1), qy0 + dy, qy1 + dy), ('the box under the band (box y %d to %d)' % (by1 + 1, qy1), by1 + 1 + dy, qy1 + dy)):
    li, pa = share(a, b); group('%s: by c104\'s rows Lum as lit %.1f, paint alone %.1f, share %.2f; %d px' % (label, li, pa, li / pa, len(rowsOf(a, b))), rowsOf(a, b))
ys = sorted(lip); sh = np.array([rows[y]['lit'] / rows[y]['paint'] for y in ys])
def col(key): return np.array([mean(e[key] for e in lip[y]) for y in ys])
def rr(a, b): return float(np.corrcoef(a, b)[0, 1]) if a.std() > 0 and b.std() > 0 else float('nan')
openL = np.array([mean(e['cS'] * e['cone4'] * (0.0 if e['shade'] else 1.0) for e in lip[y]) for y in ys])
print('over the lip\'s %d rows, the share lit over paint against: the smoothed sky share r %.2f; the flat sky share r %.2f; the smoothed cosine to his top lamp r %.2f; the same with cone and ray r %.2f' % (len(ys), rr(sh, col('skyS')), rr(sh, col('skyF')), rr(sh, col('cS')), rr(sh, openL)))
print('by row (picture y: share lit over paint, smoothed sky share, smoothed cosine to his top lamp, in shade by a ray): ' + ' | '.join('%d: %.2f, %.2f, %.2f, %.2f' % (y, rows[y]['lit'] / rows[y]['paint'], mean(e['skyS'] for e in lip[y]), mean(e['cS'] for e in lip[y]), mean(float(e['shade']) for e in lip[y])) for y in ys))
# ---- the upper teeth
tp = teeth['pts']; tf = teeth['f']; tq = tp[tf]; tmid = tq.mean(1); tn = np.cross(tq[:, 1] - tq[:, 0], tq[:, 2] - tq[:, 0]); ar = np.linalg.norm(tn, axis=1) / 2; keep = ar > 1e-9
tn = tn / np.where(keep, 2 * ar, 1.0)[:, None]; toEye = EYE - tmid; dist = np.linalg.norm(toEye, axis=1); toEye = toEye / dist[:, None]; cosE = (tn * toEye).sum(1)
front = np.where(keep & (cosE > 0))[0]; seen = []
for k in front:
    if first_hit(tmid[k] + 0.05 * tn[k], toEye[k], float(dist[k])) < 0: seen.append(int(k))
pxa = {k: float(ar[k] * cosE[k] * pxmm * pxmm) for k in front}
out37 = [l for l in log if l.startswith('[mouthpage] film outline: the teeth_upper draw')][0]; npx, ncol = (int(v) for v in re.search(r'(\d+) px in (\d+) columns', out37).groups())
us = np.array([float((tmid[k] - EYE) @ eu) for k in seen]) if seen else np.zeros(1)
print('the upper teeth: %d triangles, %d face the eye, %d of them seen by a ray to the eye; their area on the page by the px for a mm: %.0f px against the outline\'s %d px (%.2f of it); they span %.0f px across against the outline\'s %d columns' % (
    len(tf), len(front), len(seen), sum(pxa[k] for k in seen), npx, sum(pxa[k] for k in seen) / npx if npx else float('nan'), (us.max() - us.min()) * pxmm, ncol))
tt_ = {k: terms(tmid[k], tn[k], unit(teeth['nr'][tf[k]].sum(0))) for k in seen}
bxOf = {k: float(np.polyval(A, (tmid[k] - EYE) @ eu)) for k in seen}
def tg(label, ks): group('%s: %d triangles, %.0f px' % (label, len(ks), sum(pxa[k] for k in ks)), [tt_[k] for k in ks], [pxa[k] for k in ks])
tg('the seen upper teeth, weighed by their px', seen)
tg('the seen teeth in the band\'s columns (box x %d to %d)' % (bandx0, bandx1), [k for k in seen if bandx0 <= bxOf[k] <= bandx1])
lo, hi = min(bx), max(bx)
tg('the seen teeth of the left end (the outermost 11 columns)', [k for k in seen if bxOf[k] < lo + 11]); tg('the seen teeth of the right end (the outermost 11 columns)', [k for k in seen if bxOf[k] > hi - 11])
print('row 7 by the log: ' + re.search(r'the upper teeth over it [^;(]*', l7).group(0).strip() + '; row 8 by the log: ' + re.search(r'the lip\'s own fall, the band over the box, [^;(]*', l7).group(0).strip())
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")

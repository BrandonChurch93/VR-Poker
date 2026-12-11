#!/usr/bin/env python3
"""px_that_differ_in_two_stills_by_what_stands_nearest_at_the_px_middle.py: a READER (second builder). It changes nothing and judges nothing.

    python3 -B px_that_differ_in_two_stills_by_what_stands_nearest_at_the_px_middle.py --a-still A.png --b-still B.png --a-head A.glb --b-head B.glb
        --a-record A.png.record.json --b-record B.png.record.json [--pad 3] [--px 1600,900] [--report r.json]

WHAT IT SAYS: two stills of two head files from one camera differ in some px. For every px that differs, what stands nearest the
camera AT THE PX MIDDLE in each file, by the camera's numbers alone (no page, no light, no paint; the camera, the head's place and the
face's shapes from the stills' own records, as px_from_the_seat_drawn_by_the_triangles_on_a_point.py lays them; the page's eye shapes
are NOT laid on), and so to which of five kinds the px belongs:
  1 the outline: a triangle stands at the px middle in one file and none in the other;
  2 another triangle in front: the nearest triangle is not the same one in the two files;
  3 the same triangle, moved: the nearest triangle is the same and holds a point whose rest place differs between the files;
  4 the same triangle, not moved: the nearest triangle is the same and holds no such point;
  5 no triangle at the px middle in either file.
For each kind: the px, how many differ by over 8 of 255, the greatest difference, in how many b reads brighter and in how many darker
than a (0.2126 R + 0.7152 G + 0.0722 B), the middle of the brightness change without its sign, and for kinds 2 and 3 the depth change
along the camera's axis (mm; its middle without sign, how many over 0.25 mm). For kinds 4 and 5: how many have one of their 8
neighbours in kind 1, 2 or 3 by the camera's numbers (whether or not that neighbour differs in the stills). And, as a check on what
it does not see: inside the box of the px that differ, widened by --pad, the px that do NOT differ, by the same kinds.
It reads the stills' bytes, so the light and the paint are in its brightness numbers; it cannot say which of them moved a px.
A drawer that smooths edges mixes a px with its neighbours; that is why kinds 4 and 5 are counted against their neighbours.
"""
import argparse, hashlib, json, math, os, sys
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
for d in (H, os.path.dirname(H), os.environ.get('TRIPO_DIR', '')):
    if d and os.path.exists(os.path.join(d, 'glbio.py')): sys.path.insert(0, d); break
import glbio
ap = argparse.ArgumentParser()
for n in ('a-still', 'b-still', 'a-head', 'b-head', 'a-record', 'b-record'): ap.add_argument('--' + n, required=True)
ap.add_argument('--pad', type=int, default=3); ap.add_argument('--px', default='1600,900'); ap.add_argument('--report', default=''); g = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); W, Hh = [int(v) for v in g.px.split(',')]
RA, RB = json.load(open(g.a_record)), json.load(open(g.b_record)); sh = (RA.get('face') or {}).get('shapes') or {}
if ((RB.get('face') or {}).get('shapes') or {}) != sh: print('the two records do not name the same shapes; stopped'); sys.exit(2)
def cam(R):
    return np.r_[np.array(R['camera']['placeM'], float), np.array(R['camera']['aimM'], float), [R['camera']['fovDeg']], np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float)]
camApart = float(np.abs(cam(RA) - cam(RB)).max())
def draws(p):
    J, B = glbio.load(p); hm, hp = glbio.mesh(J, B, 'head'); out = []
    for nd in J['nodes']:
        if 'mesh' not in nd: continue
        if any(k in nd for k in ('rotation', 'scale', 'matrix')): print('a node of the file carries a turn or a scale; this reader lays translations alone; stopped'); sys.exit(2)
        off = np.array(nd.get('translation', [0, 0, 0]), float); M = J['meshes'][nd['mesh']]; names = (M.get('extras') or {}).get('targetNames') or []
        for q in M['primitives']:
            P0 = glbio.acc(J, B, q['attributes']['POSITION']).astype(float); P = P0.copy()
            for s, w in sh.items():
                if s in names and w and 'targets' in q: P += w * glbio.acc(J, B, q['targets'][names.index(s)]['POSITION']).astype(float)
            out.append(dict(name=nd.get('name', M.get('name', '?')), P0=(P0 + off) * 1000.0, P=(P + off) * 1000.0, T=glbio.acc(J, B, q['indices']).reshape(-1, 3).astype(np.int64), head=(nd['mesh'] == hm and q is hp)))
    return out
DA, DB = draws(g.a_head), draws(g.b_head)
if len(DA) != len(DB) or any(x['P0'].shape != y['P0'].shape or x['T'].shape != y['T'].shape or (x['T'] != y['T']).any() for x, y in zip(DA, DB)): print('the two files do not hold the same draws, points and triangles; stopped'); sys.exit(2)
moved = [np.linalg.norm(x['P0'] - y['P0'], axis=1) > 1e-6 for x, y in zip(DA, DB)]; onMoved = [m[x['T']].any(1) for m, x in zip(moved, DA)]
a = np.asarray(Image.open(g.a_still).convert('RGB')).astype(int); b = np.asarray(Image.open(g.b_still).convert('RGB')).astype(int)
if a.shape != (Hh, W, 3) or b.shape != (Hh, W, 3): print('a still is not', W, 'by', Hh, '; stopped'); sys.exit(2)
dif = np.abs(a - b).max(2); ys, xs = np.nonzero(dif)
if not len(xs): print('no px differs; stopped'); sys.exit(2)
x0, x1, y0, y1 = max(0, int(xs.min()) - g.pad), min(W - 1, int(xs.max()) + g.pad), max(0, int(ys.min()) - g.pad), min(Hh - 1, int(ys.max()) + g.pad)
gx0, gx1, gy0, gy1 = max(0, x0 - 1), min(W - 1, x1 + 1), max(0, y0 - 1), min(Hh - 1, y1 + 1); gw, gh = gx1 - gx0 + 1, gy1 - gy0 + 1  # one px wider, for the neighbours
R = RA; fov = R['camera']['fovDeg']; f = (Hh / 2) / math.tan(math.radians(fov) / 2)
C = np.array(R['camera']['placeM'], float) * 1000; A_ = np.array(R['camera']['aimM'], float) * 1000; fw = (A_ - C) / np.linalg.norm(A_ - C); rt = np.cross(fw, [0, 1, 0]); rt /= np.linalg.norm(rt); upv = np.cross(rt, fw)
Mx = np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T; Rm = Mx[:3, :3]; tm = Mx[:3, 3] * 1000
def proj(P):
    Wd = P @ Rm.T + tm - C; z = Wd @ fw; return np.c_[W / 2 + f * (Wd @ rt) / z, Hh / 2 - f * (Wd @ upv) / z, z]
def nearest(D):
    """-> depth mm (inf where none), draw index (-1), triangle index (-1), over the grid gx0..gx1, gy0..gy1 at the px middles."""
    Z = np.full((gh, gw), np.inf); DI = np.full((gh, gw), -1); TI = np.full((gh, gw), -1)
    for di, d in enumerate(D):
        S = proj(d['P']); t = S[d['T']]
        hit = (t[:, :, 0].max(1) >= gx0) & (t[:, :, 0].min(1) <= gx1 + 1) & (t[:, :, 1].max(1) >= gy0) & (t[:, :, 1].min(1) <= gy1 + 1) & (t[:, :, 2].min(1) > 0)
        for i in np.nonzero(hit)[0]:
            (ax, ay, az), (bx, by, bz), (cx, cy, cz) = t[i]; ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
            if abs(ar) < 1e-12: continue
            u0, u1 = max(gx0, int(math.floor(min(ax, bx, cx)))), min(gx1, int(math.ceil(max(ax, bx, cx)))); v0, v1 = max(gy0, int(math.floor(min(ay, by, cy)))), min(gy1, int(math.ceil(max(ay, by, cy))))
            if u1 < u0 or v1 < v0: continue
            X, Y = np.meshgrid(np.arange(u0, u1 + 1) + 0.5, np.arange(v0, v1 + 1) + 0.5)
            w0 = ((bx - X) * (cy - Y) - (by - Y) * (cx - X)) / ar; w1 = ((cx - X) * (ay - Y) - (cy - Y) * (ax - X)) / ar; w2 = 1 - w0 - w1
            c = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
            if not c.any(): continue
            z = 1.0 / np.maximum(w0 / az + w1 / bz + w2 / cz, 1e-12); sl = (slice(v0 - gy0, v1 - gy0 + 1), slice(u0 - gx0, u1 - gx0 + 1)); nearer = c & (z < Z[sl])
            Z[sl] = np.where(nearer, z, Z[sl]); DI[sl] = np.where(nearer, di, DI[sl]); TI[sl] = np.where(nearer, i, TI[sl])
    return Z, DI, TI
ZA, DIA, TIA = nearest(DA); ZB, DIB, TIB = nearest(DB); ca, cb = DIA >= 0, DIB >= 0; same = ca & cb & (DIA == DIB) & (TIA == TIB)
mvTri = np.zeros((gh, gw), bool)
for di in range(len(DA)):
    m = same & (DIA == di)
    if m.any(): mvTri[m] = onMoved[di][TIA[m]]
kind = np.where(ca != cb, 1, np.where(ca & cb & ~same, 2, np.where(same & mvTri, 3, np.where(same, 4, 5))))
k123 = kind <= 3; pad = np.pad(k123, 1); nb = np.zeros((gh, gw), bool)
for dy in (0, 1, 2):
    for dx in (0, 1, 2):
        if (dy, dx) != (1, 1): nb |= pad[dy:dy + gh, dx:dx + gw]
box = (slice(y0 - gy0, y1 - gy0 + 1), slice(x0 - gx0, x1 - gx0 + 1)); K = kind[box]; NB = nb[box]; Dz = np.where(np.isfinite(ZA) & np.isfinite(ZB), ZB - ZA, np.nan)[box]
da = dif[y0:y1 + 1, x0:x1 + 1]; lum = lambda q: q[y0:y1 + 1, x0:x1 + 1] @ np.array([0.2126, 0.7152, 0.0722]); dl = lum(b) - lum(a)
names = {1: 'theOutline', 2: 'anotherTriangleInFront', 3: 'theSameTriangleMoved', 4: 'theSameTriangleNotMoved', 5: 'noTriangleAtThePxMiddle'}
def table(sel):
    o = {}
    for k in (1, 2, 3, 4, 5):
        m = sel & (K == k); n = int(m.sum()); r = dict(px=n)
        if n:
            r.update(over8Of255=int((da[m] > 8).sum()), greatestOf255=int(da[m].max()), bBrighter=int((dl[m] > 0).sum()), bDarker=int((dl[m] < 0).sum()), middleBrightnessChangeWithoutSign=round(float(np.median(np.abs(dl[m]))), 2))
            if k in (2, 3): z = np.abs(Dz[m]); r.update(middleDepthChangeMmWithoutSign=round(float(np.median(z)), 3), depthChangeOver025Mm=int((z > 0.25).sum()), greatestDepthChangeMm=round(float(z.max()), 3))
            if k in (4, 5): r.update(withANeighbourOfKind1To3=int((m & NB).sum()), withNone=int((m & ~NB).sum()))
        o[names[k]] = r
    return o
r = dict(tool='pipeline/heads/donnie/tripo/second_builder/px_that_differ_in_two_stills_by_what_stands_nearest_at_the_px_middle.py', fovDeg=fov, shapes=sh, greatestDifferenceOfTheTwoRecordsCameraAndHeadPlace=camApart,
         a=dict(still=os.path.basename(g.a_still), stillSha256=sha(g.a_still), headSha256=sha(g.a_head)), b=dict(still=os.path.basename(g.b_still), stillSha256=sha(g.b_still), headSha256=sha(g.b_head)),
         draws=[dict(name=d['name'], points=len(d['P']), triangles=len(d['T']), pointsWhoseRestPlaceDiffers=int(m.sum()), trianglesThatHoldOne=int(o.sum())) for d, m, o in zip(DA, moved, onMoved)],
         boxOfThePxThatDifferWidened=[x0, y0, x1, y1], pad=g.pad, pxInTheBox=int(K.size), pxThatDiffer=int((da > 0).sum()), pxThatDifferByKind=table(da > 0), pxInTheBoxThatDoNotDifferByKind=table(da == 0))
print('fov', fov, 'shapes', sh, '; records apart at most', camApart, '; box', r['boxOfThePxThatDifferWidened'], '; px that differ', r['pxThatDiffer'], 'of', r['pxInTheBox'])
print(' draws:', [(d['name'], d['pointsWhoseRestPlaceDiffers'], d['trianglesThatHoldOne']) for d in r['draws']])
for k, v in r['pxThatDifferByKind'].items(): print('  differ |', k, v)
for k, v in r['pxInTheBoxThatDoNotDifferByKind'].items(): print('  do not |', k, {q: v[q] for q in ('px', 'withANeighbourOfKind1To3', 'withNone') if q in v})
if g.report: json.dump(r, open(g.report, 'w'), indent=1)

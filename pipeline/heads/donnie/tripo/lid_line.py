"""lid_line.py: where a tier's eye openings end at rest against his painted lid line, read from the files' own points (system python: numpy). No picture.

    python3 lid_line.py --src DIR(src_P.npy, src_T.npy, src_kt.npy) --heads film=a.glb,rough=b.glb --own film=N+M,rough=N+M --out x.json

Seen from far in front (x across, y up), --px a mm, about each eye. HIS painted eye is the triangles of his surface that carry his painted white and iris
(kind 5 of the cut); his lid line is that patch's upper and lower end in a column. A TIER's opening is where its ball is the nearest surface among the
skin's triangles (the first N+M of the 'head' draw) and the ball's own; its edge is the upper and lower end of the longest open run in the column.
Read at five places across each eye, at 0.1, 0.3, 0.5, 0.7 and 0.9 of the way between the two corners of HIS painted eye, and at the ball's middle:
the two lines in mm (up positive, from the ball's middle), the tier's less his, and the opening's height.
"""
import argparse, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser()
for k in ('src', 'heads', 'own', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--px', type=float, default=20.0); ap.add_argument('--shares', default='0.1,0.3,0.5,0.7,0.9'); ap.add_argument('--bar-mm', type=float, default=0.5)
a = ap.parse_args(); PX = a.px; HX, HY = 24.0, 16.0; W = int(2 * HX * PX); H = int(2 * HY * PX)
own = dict((k, sum(int(x) for x in v.split('+'))) for k, v in (s.split('=') for s in a.own.split(',')))
def raster(P, T, cx, cy):
    """nearest depth [rows (y up), cols] of the triangles about (cx, cy); -inf where none"""
    Z = np.full((H, W), -np.inf); Q = P[T]; lo = Q.min(1); hi = Q.max(1)
    keep = (hi[:, 0] > cx - HX) & (lo[:, 0] < cx + HX) & (hi[:, 1] > cy - HY) & (lo[:, 1] < cy + HY)
    for q in Q[keep]:
        u = (q[:, 0] - (cx - HX)) * PX - 0.5; v = (q[:, 1] - (cy - HY)) * PX - 0.5
        c0, c1 = max(int(np.floor(u.min())), 0), min(int(np.ceil(u.max())), W - 1); r0, r1 = max(int(np.floor(v.min())), 0), min(int(np.ceil(v.max())), H - 1)
        if c1 < c0 or r1 < r0: continue
        cc, rr = np.meshgrid(np.arange(c0, c1 + 1), np.arange(r0, r1 + 1)); den = (v[1] - v[2]) * (u[0] - u[2]) + (u[2] - u[1]) * (v[0] - v[2])
        if abs(den) < 1e-12: continue
        w0 = ((v[1] - v[2]) * (cc - u[2]) + (u[2] - u[1]) * (rr - v[2])) / den; w1 = ((v[2] - v[0]) * (cc - u[2]) + (u[0] - u[2]) * (rr - v[2])) / den; w2 = 1 - w0 - w1
        ins = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9); z = w0 * q[0, 2] + w1 * q[1, 2] + w2 * q[2, 2]
        sub = Z[r0:r1 + 1, c0:c1 + 1]; np.maximum(sub, np.where(ins, z, -np.inf), out=sub)
    return Z
def ends(col):
    """upper and lower end (rows) of the longest run of True in a column, or None"""
    best = None; run = 0
    for i, v in enumerate(col):
        run = run + 1 if v else 0
        if run and (best is None or run > best[0]): best = (run, i - run + 1, i)
    return best
P = np.load(a.src + '/src_P.npy').astype(float); T = np.load(a.src + '/src_T.npy'); kt = np.load(a.src + '/src_kt.npy'); Te = T[kt == 5]
shares = [float(v) for v in a.shares.split(',')]; out = dict(tool='lid_line.py', how=__doc__.split('\n', 4)[4].strip(), pxAMm=PX, barMm=a.bar_mm, heads={})
for item in a.heads.split(','):
    name, path = item.split('='); J, B = glbio.load(path); hm = glbio.read_mesh(J, B, 'head'); Ps = hm['P'] * 1000.0; Ts = hm['T'][:own[name]] if name in own else hm['T']; res = dict(file=os.path.basename(path), eyes={})
    for en, nm, sgn in (('hisLeft', 'eyeball_L', 1.0), ('hisRight', 'eyeball_R', -1.0)):
        node = [n for n in J['nodes'] if n.get('name') == nm][0]; c = np.array(node['translation']) * 1000.0; bm = glbio.read_mesh(J, B, nm); Pb = bm['P'] * 1000.0 + c
        his = np.isfinite(raster(P, Te[P[Te[:, 0], 0] * sgn > 0], c[0], c[1])); Zs = raster(Ps, Ts, c[0], c[1]); Zb = raster(Pb, bm['T'], c[0], c[1]); opening = np.isfinite(Zb) & (Zb > Zs)
        cols = np.nonzero(his.any(0))[0]; x0, x1 = cols.min(), cols.max(); y_of = lambda r: (r + 0.5) / PX - HY; x_of = lambda cidx: (cidx + 0.5) / PX - HX + c[0]
        def read(ci):
            h_ = ends(his[:, ci]); t_ = ends(opening[:, ci]); row = dict(xMm=round(float(x_of(ci)), 2))
            if h_: row['his'] = dict(upperMm=round(y_of(h_[2]) + 0.5 / PX, 3), lowerMm=round(y_of(h_[1]) - 0.5 / PX, 3))
            if t_: row['tier'] = dict(upperMm=round(y_of(t_[2]) + 0.5 / PX, 3), lowerMm=round(y_of(t_[1]) - 0.5 / PX, 3))
            if h_ and t_:
                row['tierLessHis'] = dict(upperMm=round(row['tier']['upperMm'] - row['his']['upperMm'], 3), lowerMm=round(row['tier']['lowerMm'] - row['his']['lowerMm'], 3))
                row['openingMm'] = dict(his=round(row['his']['upperMm'] - row['his']['lowerMm'], 3), tier=round(row['tier']['upperMm'] - row['tier']['lowerMm'], 3))
                row['openingMm']['tierLessHis'] = round(row['openingMm']['tier'] - row['openingMm']['his'], 3)
            return row
        places = []
        for s in shares:
            row = read(int(round(x0 + s * (x1 - x0)))); row['shareOfTheWayAcrossHisPaintedEye'] = s; places.append(row)
        tcols = np.nonzero(opening.any(0))[0]
        res['eyes'][en] = dict(ballsMiddleMm=[round(float(v), 2) for v in c], hisPaintedEyeAcrossMm=[round(float(x_of(x0)), 2), round(float(x_of(x1)), 2)], tiersOpeningAcrossMm=[round(float(x_of(tcols.min())), 2), round(float(x_of(tcols.max())), 2)],
                               hisPaintedEyeMm2=round(float(his.sum()) / PX / PX, 1), tiersOpeningMm2=round(float(opening.sum()) / PX / PX, 1), openingOutsideHisPaintedEyeMm2=round(float((opening & ~his).sum()) / PX / PX, 1),
                               hisPaintedEyeNotOpenMm2=round(float((his & ~opening).sum()) / PX / PX, 1), fivePlaces=places, atTheBallsMiddle=read(int(round((HX) * PX - 0.5))),
                               mostOffHisLineMmAtTheFivePlaces=round(max(max(abs(p['tierLessHis']['upperMm']), abs(p['tierLessHis']['lowerMm'])) for p in places if 'tierLessHis' in p), 3))
    out['heads'][name] = res
json.dump(out, open(a.out, 'w'), indent=1)
for name, res in out['heads'].items():
    for en, v in res['eyes'].items():
        print(name, en, 'his eye %s mm2, opening %s, outside his %s, his not open %s; across his %s tier %s' % (v['hisPaintedEyeMm2'], v['tiersOpeningMm2'], v['openingOutsideHisPaintedEyeMm2'], v['hisPaintedEyeNotOpenMm2'], v['hisPaintedEyeAcrossMm'], v['tiersOpeningAcrossMm']))
        for p in v['fivePlaces'] + [v['atTheBallsMiddle']]:
            print('    x %6.2f  his %s  tier %s  tier-his %s  opening %s' % (p['xMm'], p.get('his'), p.get('tier'), p.get('tierLessHis'), p.get('openingMm')))

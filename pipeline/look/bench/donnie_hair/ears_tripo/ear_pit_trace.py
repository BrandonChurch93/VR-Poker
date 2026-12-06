"""Which mesh lies deepest at the places ear_pits.py counts (B1302 (2)): for each place of --least mm2 or more, from the side (yaw 0), the nearest thing the
head file shows at each dot is named by kind: the PIECE (the last triangles of the head mesh, as many as --ears has), the hair CAP (the head mesh's triangles
of --capPart), the head's SKIN (its other triangles) or another mesh; with how far it lies behind Brandon's surface at the dot (median, worst), what Brandon's
surface is there (his hair, --hisHairKind in kinds.npy, or not), and how far each kind lies behind his surface where it is met at all (its triangles that
face the eye, and any).

    python3 -B ear_pit_trace.py <head with the piece>.glb --ears <piece>.npz --his <folder: P.npy I.npy kinds.npy> --frames f.json --key vince.film --box zmin,ymin,zmax,ymax --cache <folder> [--capPart 6 --hisHairKind 2 --least 10 --deep 3 --save <png stem>]
"""
import sys, os, json, numpy as np
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g, ear_surf
f = sys.argv[1]; a = sys.argv[2:]; arg = dict(zip(a[0::2], a[1::2])); zmin, ymin, zmax, ymax = [float(v) for v in arg['--box'].split(',')]; K = 10.0; DEEP = float(arg.get('--deep', 3.0)); LEAST = float(arg.get('--least', 10.0)); CAP = int(arg.get('--capPart', 6))
def draw(u, v, d, W, H, zb, ib=None, ids=None):
    for t in range(len(u)):
        x0 = max(int(np.floor(u[t].min())), 0); x1 = min(int(np.ceil(u[t].max())), W - 1); y0 = max(int(np.floor(v[t].min())), 0); y1 = min(int(np.ceil(v[t].max())), H - 1)
        if x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); ax, ay = u[t, 0], v[t, 0]; bx, by = u[t, 1] - ax, v[t, 1] - ay; cx, cy = u[t, 2] - ax, v[t, 2] - ay; den = bx * cy - cx * by
        if abs(den) < 1e-9: continue
        px = gx - ax; py = gy - ay; l1 = (px * cy - cx * py) / den; l2 = (bx * py - px * by) / den; m = (l1 >= -1e-6) & (l2 >= -1e-6) & (l1 + l2 <= 1 + 1e-6)
        if not m.any(): continue
        dd = d[t, 0] + l1 * (d[t, 1] - d[t, 0]) + l2 * (d[t, 2] - d[t, 0]); zs = zb[y0:y1 + 1, x0:x1 + 1]; nearer = m & (dd < zs); zs[nearer] = dd[nearer]
        if ib is not None: ib[y0:y1 + 1, x0:x1 + 1][nearer] = ids[t]
def depth(P, T, facing, sg, W, H, win=None, ids=None):
    vd = np.array([-sg, 0, 0.0]); p = P[T]; n = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); u = (p[:, :, 2] - (zmin + zmax) / 2) * K + W / 2; v = (ymax - p[:, :, 1]) * K
    keep = (sg * p[:, :, 0].min(1) > 40) & ((n @ vd < 0) if facing else True) & (u.max(1) > 0) & (u.min(1) < W) & (v.max(1) > 0) & (v.min(1) < H)
    if win is not None: keep &= (u.max(1) > win[0]) & (u.min(1) < win[1]) & (v.max(1) > win[2]) & (v.min(1) < win[3])
    zb = np.full((H, W), 1e9); ib = np.full((H, W), -1, np.int64) if ids is not None else None; draw(u[keep], v[keep], p[keep] @ vd, W, H, zb, ib, ids[keep] if ids is not None else None); return (zb, ib) if ids is not None else zb
J, B = g.load(f); M = g.read_mesh(J, B, 'head'); Q = M['P'] * 1000.0; T = M['T']; nE = len(np.load(arg['--ears'])['tri']); nH = len(T) - nE; part = M['part'][:, 0].astype(int)
kind = np.where(np.arange(len(T)) >= nH, 0, np.where((part[T] == CAP).all(1), 1, np.where((part[T] == CAP).any(1), 2, 3))); NAMES = ['piece', 'hair cap', 'cap and skin mixed', "head's skin", 'another mesh']
others = []
for m in J['meshes']:
    if m['name'].split('.')[0] == 'head': continue
    try: o = g.read_mesh(J, B, m['name']); others.append((o['P'] * 1000.0, o['T']))
    except Exception: pass
fr = ear_surf.frame(arg['--key'], arg['--frames']); HP = None; out = {}; W = int((zmax - zmin) * K); H = int((ymax - ymin) * K); box = arg['--box'].replace(',', '_')
for sg, nm in ((1, 'hisLeft'), (-1, 'hisRight')):
    zh = np.load(os.path.join(arg['--cache'], 'his.%s.%s.0.%s.npy' % (arg['--key'], nm, box)))          # ear_pits.py's own picture of Brandon's surface
    zk = [depth(Q, T[kind == k], True, sg, W, H) for k in range(4)]; zo = np.full((H, W), 1e9)
    for P_, T_ in others: zo = np.minimum(zo, depth(P_, T_, True, sg, W, H))
    zk.append(zo); za = [depth(Q, T[kind == k], False, sg, W, H) for k in range(4)]; zb = np.minimum.reduce(zk); first = np.argmin(np.stack(zk), 0)
    pit = (zh < 1e8) & (zb - zh > DEEP); lab, n_ = ndimage.label(pit); sizes = ndimage.sum(pit, lab, np.arange(1, n_ + 1)) if n_ else np.zeros(0); big = [i + 1 for i in range(n_) if sizes[i] >= LEAST * K * K]; places = []
    for i in big:
        m = lab == i; ys, xs = np.nonzero(m); win = (xs.min() - 5, xs.max() + 5, ys.min() - 5, ys.max() + 5)
        if HP is None: HP = ear_surf.to_head_mm(np.load(arg['--his'] + '/P.npy').astype(np.float64), fr); HI = np.load(arg['--his'] + '/I.npy').astype(np.int64).reshape(-1, 3); HK = np.load(arg['--his'] + '/kinds.npy')
        z2, ih = depth(HP, HI, False, sg, W, H, win, np.arange(len(HI))); same = m & (np.abs(z2 - zh) < 0.05); hk = HK[ih[same]]; hairK = int(arg.get('--hisHairKind', 2))
        d = (zb - zh)[m]; none = zb[m] > 1e8; worst = np.argmax(np.where(none, -1, d)); rec = dict(mm2=round(float(m.sum()) / K / K, 2), y=round(ymax - ys.mean() / K, 1), z=round((xs.mean() - W / 2) / K + (zmin + zmax) / 2, 1),
            boxMm=dict(y=[round(ymax - ys.max() / K, 1), round(ymax - ys.min() / K, 1)], z=[round((xs.min() - W / 2) / K + (zmin + zmax) / 2, 1), round((xs.max() - W / 2) / K + (zmin + zmax) / 2, 1)]),
            nearestThingShownByKind_mm2={NAMES[k]: round(float(((first == k) & m & (zb < 1e8)).sum()) / K / K, 2) for k in range(5) if ((first == k) & m & (zb < 1e8)).any()}, nothingShownMm2=round(float(none.sum()) / K / K, 2),
            itLiesBehindHisSurfaceMm=dict(median=round(float(np.median(d[~none])), 2), worst=round(float(d[worst]), 2), worstAt=dict(y=round(ymax - ys[worst] / K, 1), z=round((xs[worst] - W / 2) / K + (zmin + zmax) / 2, 1)), worstIs=NAMES[int(first[ys[worst], xs[worst]])]) if (~none).any() else None,
            hisSurfaceThere=dict(dotsRead=int(same.sum()), ofThoseHisHair=int((hk == hairK).sum()), kinds={int(k): int(c) for k, c in zip(*np.unique(hk, return_counts=True))}), eachKindThere={})
        for k in range(4):
            e = {}
            for lbl, z in (('facingTheEye', zk[k]), ('anyFacing', za[k])):
                h = m & (z < 1e8)
                if h.any(): dd = (z - zh)[h]; e[lbl] = dict(mm2=round(float(h.sum()) / K / K, 2), behindHisSurfaceMm_least_median_most=[round(float(v), 2) for v in (dd.min(), np.median(dd), dd.max())])
            if e: rec['eachKindThere'][NAMES[k]] = e
        places.append(rec)
    out[nm] = places
    if '--save' in arg:
        from PIL import Image
        col = np.array([(240, 170, 150), (110, 70, 80), (200, 120, 200), (250, 220, 200), (120, 120, 120)], np.uint8); im = col[first]; im[zb > 1e8] = (0, 255, 0); im[pit & ~np.isin(lab, big)] = (255, 160, 0); im[np.isin(lab, big)] = (im[np.isin(lab, big)] * 0.45 + np.array([230, 30, 30]) * 0.55).astype(np.uint8); Image.fromarray(im).save('%s.%s.png' % (arg['--save'], nm))
print(json.dumps(dict(tool='ear_pit_trace.py', file=os.path.basename(f), deepMm=DEEP, leastMm2=LEAST, capPart=CAP, box_zy_mm=[zmin, ymin, zmax, ymax], sides=out), indent=1))

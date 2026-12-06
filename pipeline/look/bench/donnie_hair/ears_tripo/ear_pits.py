"""Where the eye looks INTO the head round an ear: the head file drawn from the side with depth beside Brandon's own surface drawn the same way (B1287 (3)).

    python3 -B ear_pits.py <head.glb> --his <folder of his arrays> --frames frames.json --key sal.film [--box zmin,ymin,zmax,ymax (mm) --yaws 0,-35,35 --deep 3 --cache <folder> --save <png stem>]

ear_slits.py counts a dot as covered when ANY triangle that faces the eye lies on its line, however deep: a gap between the ear piece and the hair's edge
through which the eye sees the inside of the head (drawn near black in a still: no light gets in) is not counted by it. Here a dot is a PIT when the nearest
thing the head file shows there (triangles that face the eye; all, where the material is two-sided) lies more than --deep mm behind Brandon's surface at that
dot, or nothing is there. 10 dots a mm, no perspective, --yaws in deg about the head's y (0 = from the side, + = from further in front). Places of fewer than 4
dots are not counted. The json has ear_slits.py's form (shutInPlaces, theirAreaMm2, theLargest: mm2, y, acrossMm), so ear_skirt.py --at and ear_putback.py --at
take it as it is. --cache keeps Brandon's depth pictures between runs.
"""
import sys, os, json, numpy as np
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g, ear_surf
f = sys.argv[1]; a = sys.argv[2:]; arg = dict(zip(a[0::2], a[1::2])); zmin, ymin, zmax, ymax = [float(v) for v in arg.get('--box', '-180,-95,-85,35').split(',')]; K = 10.0; DEEP = float(arg.get('--deep', 3.0))
def draw(u, v, d, W, H, zb):
    for t in range(len(u)):
        x0 = max(int(np.floor(u[t].min())), 0); x1 = min(int(np.ceil(u[t].max())), W - 1); y0 = max(int(np.floor(v[t].min())), 0); y1 = min(int(np.ceil(v[t].max())), H - 1)
        if x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); ax, ay = u[t, 0], v[t, 0]; bx, by = u[t, 1] - ax, v[t, 1] - ay; cx, cy = u[t, 2] - ax, v[t, 2] - ay; den = bx * cy - cx * by
        if abs(den) < 1e-9: continue
        px = gx - ax; py = gy - ay; l1 = (px * cy - cx * py) / den; l2 = (bx * py - px * by) / den; m = (l1 >= -1e-6) & (l2 >= -1e-6) & (l1 + l2 <= 1 + 1e-6)
        if not m.any(): continue
        dd = d[t, 0] + l1 * (d[t, 1] - d[t, 0]) + l2 * (d[t, 2] - d[t, 0]); zs = zb[y0:y1 + 1, x0:x1 + 1]; nearer = m & (dd < zs); zs[nearer] = dd[nearer]
def depth(P, T, two, sg, vd, rt, W, H):
    p = P[T]; n = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); c0 = np.array([0, 0, (zmin + zmax) / 2]); u = ((p - c0) @ rt) * K + W / 2; v = (ymax - p[:, :, 1]) * K
    keep = (sg * p[:, :, 0].min(1) > 40) & (two | (n @ vd < 0)) & (u.max(1) > 0) & (u.min(1) < W) & (v.max(1) > 0) & (v.min(1) < H)
    zb = np.full((H, W), 1e9); draw(u[keep], v[keep], p[keep] @ vd, W, H, zb); return zb
J, B = g.load(f); PT = []
for m in J['meshes']:
    try: M = g.read_mesh(J, B, m['name'])
    except Exception: continue
    PT.append((M['P'] * 1000.0, M['T'], bool(J['materials'][m['primitives'][0].get('material', 0)].get('doubleSided', False))))
fr = ear_surf.frame(arg['--key'], arg['--frames']); HP = None; out = {}
for sg, nm in ((1, 'hisLeft'), (-1, 'hisRight')):
    for yaw in [float(v) for v in arg.get('--yaws', '0').split(',')]:
        r = np.radians(yaw); vd = np.array([-sg * np.cos(r), 0, -np.sin(r)]); rt = np.array([-sg * np.sin(r), 0, np.cos(r)]); W = int((zmax - zmin) * K); H = int((ymax - ymin) * K)
        cf = os.path.join(arg['--cache'], 'his.%s.%s.%g.%s.npy' % (arg['--key'], nm, yaw, arg.get('--box', 'box').replace(',', '_'))) if '--cache' in arg else None
        if cf and os.path.exists(cf): zh = np.load(cf)
        else:
            if HP is None: HP = ear_surf.to_head_mm(np.load(arg['--his'] + '/P.npy').astype(np.float64), fr); HI = np.load(arg['--his'] + '/I.npy').astype(np.int64).reshape(-1, 3)
            zh = depth(HP, HI, False, sg, vd, rt, W, H)
            if cf: np.save(cf, zh)
        zb = np.full((H, W), 1e9)
        for P, T, two in PT: zb = np.minimum(zb, depth(P, T, two, sg, vd, rt, W, H))
        pit = (zh < 1e8) & (zb - zh > DEEP); lab, n_ = ndimage.label(pit); sizes = ndimage.sum(pit, lab, np.arange(1, n_ + 1)) if n_ else np.zeros(0); big = [i + 1 for i in range(n_) if sizes[i] >= 4]
        cm = ndimage.center_of_mass(pit, lab, big) if big else []
        out['%s yaw %g' % (nm, yaw)] = dict(shutInPlaces=len(big), theirAreaMm2=round(float(sum(sizes[i - 1] for i in big)) / K / K, 2), ofThatWithNothingThereMm2=round(float((np.isin(lab, big) & (zb > 1e8)).sum()) / K / K, 2),
                                           theLargest=[dict(mm2=round(float(sizes[i - 1]) / K / K, 2), y=round(ymax - c[0] / K, 1), acrossMm=round((c[1] - W / 2) / K, 1)) for i, c in sorted(zip(big, cm), key=lambda x: -sizes[x[0] - 1])[:12]])
        if '--save' in arg:
            from PIL import Image
            sh = np.clip(255 - (zb - np.where(zh < 1e8, zh, zb)) * 20, 60, 255).astype(np.uint8); im = np.stack([sh, sh, sh], 2); im[np.isin(lab, big)] = (230, 40, 40); Image.fromarray(im).save('%s.%s.%g.png' % (arg['--save'], nm, yaw))
print(json.dumps(dict(file=os.path.basename(f), what='pits: the nearest thing lies more than deepMm behind Brandon\'s surface, or nothing is there', deepMm=DEEP, box_zy_mm=[zmin, ymin, zmax, ymax], dotsAMm=K, sides=out), indent=1))

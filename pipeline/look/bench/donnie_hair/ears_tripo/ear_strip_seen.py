"""How much of the strip of ear_skirt.py the eye sees: the head with the piece (ear_in_head.py's file) drawn from the side with depth, 10 dots a mm; a dot is
the strip's where a strip triangle is the nearest thing to the eye there (by more than --by 0.02 mm). Also from --yaws (deg about the head's y).

    python3 -B ear_strip_seen.py <head with the piece .glb> --ears <name>_ears.<tier>.npz (with `skirt`) [--box zmin,ymin,zmax,ymax --yaws 0,-35,35,14 --by 0.02 --save <png stem>]

The piece's triangles are the last len(tri) of the head's mesh in that file (ear_in_head.py appends them); the strip's are the last of those.
"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
f = sys.argv[1]; a = sys.argv[2:]; arg = dict(zip(a[0::2], a[1::2])); zmin, ymin, zmax, ymax = [float(v) for v in arg.get('--box', '-180,-95,-85,35').split(',')]; K = 10.0; BY = float(arg.get('--by', 0.02))
E = np.load(arg['--ears']); nt = len(E['tri']); ns = int(E['skirt'][E['tri']].any(1).sum())
J, B = g.load(f); M = g.read_mesh(J, B, 'head'); Q = M['P'] * 1000.0; T = M['T']; strip = np.zeros(len(T), bool); strip[len(T) - ns:] = True; piece = np.zeros(len(T), bool); piece[len(T) - nt:] = True; out = {}
def draw(u, v, d, W, H, zb, idb, ids):
    for t in range(len(u)):
        x0 = max(int(np.floor(u[t].min())), 0); x1 = min(int(np.ceil(u[t].max())), W - 1); y0 = max(int(np.floor(v[t].min())), 0); y1 = min(int(np.ceil(v[t].max())), H - 1)
        if x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); ax, ay = u[t, 0], v[t, 0]; bx, by = u[t, 1] - ax, v[t, 1] - ay; cx, cy = u[t, 2] - ax, v[t, 2] - ay; den = bx * cy - cx * by
        if abs(den) < 1e-9: continue
        px = gx - ax; py = gy - ay; l1 = (px * cy - cx * py) / den; l2 = (bx * py - px * by) / den; m = (l1 >= 0) & (l2 >= 0) & (l1 + l2 <= 1)
        if not m.any(): continue
        dd = d[t, 0] + l1 * (d[t, 1] - d[t, 0]) + l2 * (d[t, 2] - d[t, 0]); zs = zb[y0:y1 + 1, x0:x1 + 1]; iss = idb[y0:y1 + 1, x0:x1 + 1]; nearer = m & (dd < zs - (BY if ids[t] else 0.0)); zs[nearer] = dd[nearer]; iss[nearer] = ids[t]
for sg, nm in ((1, 'hisLeft'), (-1, 'hisRight')):
    for yaw in [float(v) for v in arg.get('--yaws', '0').split(',')]:
        r = np.radians(yaw); vd = np.array([-sg * np.cos(r), 0, -np.sin(r)]); rt = np.array([-sg * np.sin(r), 0, np.cos(r)]); W = int((zmax - zmin) * K); H = int((ymax - ymin) * K)
        p = Q[T]; n = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); keep = (sg * p[:, :, 0].min(1) > 40) & (n @ vd < 0) & (p[:, :, 1].max(1) > ymin - 20) & (p[:, :, 1].min(1) < ymax + 20)
        order = np.r_[np.nonzero(keep & ~strip)[0], np.nonzero(keep & strip)[0]]; c0 = np.array([0, 0, (zmin + zmax) / 2]); u = ((p[order] - c0) @ rt) * K + W / 2; v = (ymax - p[order][:, :, 1]) * K; d = p[order] @ vd
        zb = np.full((H, W), 1e9); idb = np.zeros((H, W), bool); draw(u, v, d, W, H, zb, idb, strip[order])
        if '--save' in arg:   # a picture of what is nearest the eye: nothing black, the head grey, the piece green, the strip red
            from PIL import Image
            zb2 = np.full((H, W), 1e9); kb = np.zeros((H, W), np.int8); kd = np.where(strip[order], 3, np.where(piece[order], 2, 1)).astype(np.int8); draw(u, v, d, W, H, zb2, kb, kd)
            Image.fromarray(np.array([[0, 0, 0], [150, 150, 150], [60, 170, 90], [230, 50, 50]], np.uint8)[kb]).save('%s.%s.%g.png' % (arg['--save'], nm, yaw))
        from scipy import ndimage
        lab, k = ndimage.label(idb); sz = ndimage.sum(idb, lab, np.arange(1, k + 1)) if k else np.zeros(0); cm = ndimage.center_of_mass(idb, lab, np.arange(1, k + 1)) if k else []
        big = sorted(range(k), key=lambda i: -sz[i])[:6]
        out['%s yaw %g' % (nm, yaw)] = dict(stripSeenMm2=round(float(idb.sum()) / K / K, 2), places=int(k), theLargest=[dict(mm2=round(float(sz[i]) / K / K, 2), y=round(ymax - cm[i][0] / K, 1), acrossMm=round((cm[i][1] - W / 2) / K, 1)) for i in big])
print(json.dumps(dict(file=os.path.basename(f), stripTriangles=ns, byMm=BY, sides=out), indent=1))

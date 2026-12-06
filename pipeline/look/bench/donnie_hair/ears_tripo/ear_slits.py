"""The see-through places of a head file round each ear, by count: the head mesh drawn from the side (straight along the head's x, no perspective) as a mask of the
triangles that face the eye (or all, where the material is two-sided), 10 dots a mm; the uncovered dots that are shut in by covered ones are places where the
eye looks through the head's net. Also from --yaws (deg about the head's y, 0 = from the side, + = from further in front).

    python3 -B ear_slits.py <head.glb> [--box zmin,ymin,zmax,ymax (mm)] [--xLeast 40] [--yaws 0,-35,35] [--save <png stem>]
"""
import sys, os, json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
f = sys.argv[1]; a = sys.argv[2:]; arg = dict(zip(a[0::2], a[1::2])); zmin, ymin, zmax, ymax = [float(v) for v in arg.get('--box', '-180,-95,-85,35').split(',')]; XL = float(arg.get('--xLeast', 40)); K = 10.0
J, B = g.load(f); out = {}
both = all(m.get('doubleSided', False) for m in J['materials'])
PT = []
for mi, m in enumerate(J['meshes']):
    try: M = g.read_mesh(J, B, m['name'])
    except Exception: continue
    PT.append((M['P'] * 1000.0, M['T'], bool(J['materials'][m['primitives'][0].get('material', 0)].get('doubleSided', False))))
for sg, nm in ((1, 'hisLeft'), (-1, 'hisRight')):
    for yaw in [float(v) for v in arg.get('--yaws', '0').split(',')]:
        r = np.radians(yaw); vd = np.array([-sg * np.cos(r), 0, -np.sin(r)]); rt = np.array([-sg * np.sin(r), 0, np.cos(r)])   # the eye looks along vd; rt is the picture's x
        W = int((zmax - zmin) * K); H = int((ymax - ymin) * K); im = Image.new('L', (W, H)); dr = ImageDraw.Draw(im)
        for P, T, two in PT:
            p = P[T]; n = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); keep = (sg * p[:, :, 0].min(1) > XL) & (two | (n @ vd < 0)) & (p[:, :, 1].max(1) > ymin - 20) & (p[:, :, 1].min(1) < ymax + 20)
            c0 = np.array([0, 0, (zmin + zmax) / 2]); u = ((p[keep] - c0) @ rt) * K + W / 2; v = (ymax - p[keep][:, :, 1]) * K
            for t in range(len(u)): dr.polygon([(u[t, i], v[t, i]) for i in range(3)], fill=255, outline=255)
        m = np.asarray(im) == 0; lab, n_ = ndimage.label(m); edge = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]); sizes = ndimage.sum(m, lab, np.arange(1, n_ + 1)); shut = [i + 1 for i in range(n_) if (i + 1) not in edge and sizes[i] >= 4]
        cm = ndimage.center_of_mass(m, lab, shut) if shut else []
        out['%s yaw %g' % (nm, yaw)] = dict(shutInPlaces=len(shut), theirAreaMm2=round(float(sum(sizes[i - 1] for i in shut)) / K / K, 2),
                                           theLargest=[dict(mm2=round(float(sizes[i - 1]) / K / K, 2), y=round(ymax - c[0] / K, 1), acrossMm=round((c[1] - W / 2) / K, 1)) for i, c in sorted(zip(shut, cm), key=lambda x: -sizes[x[0] - 1])[:8]])
        if '--save' in arg: Image.fromarray(np.where(m, 0, 255).astype(np.uint8) if not shut else np.where(np.isin(lab, shut), 128, np.where(m, 0, 255)).astype(np.uint8)).save('%s.%s.%g.png' % (arg['--save'], nm, yaw))
print(json.dumps(dict(file=os.path.basename(f), box_zy_mm=[zmin, ymin, zmax, ymax], dotsAMm=K, sides=out), indent=1))

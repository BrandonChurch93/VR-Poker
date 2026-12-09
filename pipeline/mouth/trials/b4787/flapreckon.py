#!/usr/bin/env python3
"""flapreckon.py <label=head.glb> ...: B4802 (2), the flap's px of tests/scene.sal.laugh-flap.browser reckoned from a head file alone, no draw.
The test counts, inside the box of head-local x 24 to 41 mm, y -77.5 to -70.5 mm at z 44 mm, the px where the cigar shows with the whole head
MESH hidden and does not show with it drawn (480 px, field 26.3 degrees, the eye 0.30 m in front of the head-local point (0, -78, 50) mm, the
test's laugh weights). The head mesh holds the skin AND the mouth's parts (_PART 1 upper row, 2 lower row, 3 tongue, 4 gums, 5 hollow), so a
part of the mouth in front of the cigar counts as "flap" the same as skin does.
THE RECKONING: the head and the cigar in the file's own axes (the head's turn in the room is left out: the eye is put on the head's own z,
which the test's is only when the head faces the room's z), every px of the box at its middle: the nearest front or back face of the cigar, and
whether a head triangle lies nearer the eye, and of which part the nearest is. So the counts are a reckoning beside the test's, not the test.
--sweep: the same with the head and the cigar turned together about the box's middle by -15 to 15 degrees about the upright axis and about the
side axis, in steps of 5 (49 views), for the turn the reckoning does not know: per file the smallest and greatest count, and the greatest count
whose nearest part is not the skin."""
import sys, json, struct, numpy as np
src = open(__file__.replace('flapreckon.py', 'pairdiff.py')).read().split("a, b = head(sys.argv[1]), head(sys.argv[2])")[0]; exec(src)
W = {'mouthSmileLeft': 0.78, 'mouthSmileRight': 0.78, 'cheekSquintLeft': 0.6, 'cheekSquintRight': 0.6, 'browOuterUpLeft': 0.52, 'browOuterUpRight': 0.11, 'browInnerUp': 0.12, 'noseSneerLeft': 0.14, 'noseSneerRight': 0.14,
     'jawOpen': 0.45, 'mouthLowerDownLeft': 0.16, 'mouthLowerDownRight': 0.16, 'mouthUpperUpLeft': 0.12, 'mouthUpperUpRight': 0.12}
S = 480; f = (S / 2) / np.tan(np.radians(26.3 / 2)); eye = np.array([0, -0.078, 0.35])
def px(P): d = eye[2] - P[:, 2]; return np.c_[S / 2 + f * (P[:, 0] - eye[0]) / d, S / 2 - f * (P[:, 1] - eye[1]) / d, d]
def raster(P, F, tag, x0, x1, y0, y1, Z, T):
    Q = px(P); QF = Q[F]; keep = np.nonzero((QF[:, :, 0].max(axis=1) >= x0) & (QF[:, :, 0].min(axis=1) <= x1 + 1) & (QF[:, :, 1].max(axis=1) >= y0) & (QF[:, :, 1].min(axis=1) <= y1 + 1))[0]
    for k in keep:
        q = QF[k]
        xs = np.arange(max(x0, int(np.floor(q[:, 0].min()))), min(x1, int(np.ceil(q[:, 0].max()))) + 1); ys = np.arange(max(y0, int(np.floor(q[:, 1].min()))), min(y1, int(np.ceil(q[:, 1].max()))) + 1)
        if not len(xs) or not len(ys): continue
        X, Y = np.meshgrid(xs + 0.5, ys + 0.5); den = (q[1, 1] - q[2, 1]) * (q[0, 0] - q[2, 0]) + (q[2, 0] - q[1, 0]) * (q[0, 1] - q[2, 1])
        if abs(den) < 1e-12: continue
        l0 = ((q[1, 1] - q[2, 1]) * (X - q[2, 0]) + (q[2, 0] - q[1, 0]) * (Y - q[2, 1])) / den; l1 = ((q[2, 1] - q[0, 1]) * (X - q[2, 0]) + (q[0, 0] - q[2, 0]) * (Y - q[2, 1])) / den; l2 = 1 - l0 - l1
        ins = (l0 >= 0) & (l1 >= 0) & (l2 >= 0); z = 1 / (l0 / q[0, 2] + l1 / q[1, 2] + l2 / q[2, 2] + 1e-30)
        yy, xx = np.nonzero(ins); gy, gx = ys[yy] - y0, xs[xx] - x0; nearer = z[yy, xx] < Z[gy, gx]; Z[gy[nearer], gx[nearer]] = z[yy, xx][nearer]; T[gy[nearer], gx[nearer]] = tag[k]
NAMES = {0: 'skin', 1: 'upper row', 2: 'lower row', 3: 'tongue', 4: 'gums', 5: 'hollow'}
c = px(np.array([[0.024, -0.0705, 0.044], [0.041, -0.0775, 0.044]])); x0, x1, y0, y1 = int(np.floor(c[:, 0].min())), int(np.ceil(c[:, 0].max())), int(np.floor(c[:, 1].min())), int(np.ceil(c[:, 1].max()))
print(f"the box in px: x {x0}..{x1}, y {y0}..{y1} ({(x1 - x0 + 1) * (y1 - y0 + 1)} px); {f / 306:.2f} px a mm at the box")
SWEEP = '--sweep' in sys.argv; MID = np.array([0.0325, -0.074, 0.044])
def turn(P, yaw, pitch):
    cy, sy, cp, sp = np.cos(np.radians(yaw)), np.sin(np.radians(yaw)), np.cos(np.radians(pitch)), np.sin(np.radians(pitch))
    R = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]]); return (P - MID) @ R.T + MID
for arg in [v for v in sys.argv[1:] if v != '--sweep']:
    label, p = arg.split('='); g, raw = load(p); d = head(p); P = d['P'].copy()
    for n, w in W.items(): P += w * d['T'][d['names'].index(n)]
    if SWEEP:
        cig = [(acc(g, raw, pr['attributes']['POSITION']) + np.array(nd.get('translation', [0, 0, 0])), acc(g, raw, pr['indices']).ravel().astype(int).reshape(-1, 3)) for nd in g['nodes'] if 'cigar' in nd.get('name', '').lower() and 'mesh' in nd for pr in g['meshes'][nd['mesh']]['primitives']]
        res = []
        for yaw in range(-15, 16, 5):
            for pitch in range(-15, 16, 5):
                shp = (y1 - y0 + 1, x1 - x0 + 1); Zc = np.full(shp, 9.0); Tc = np.full(shp, -1); Zh = np.full(shp, 9.0); Th = np.full(shp, -1)
                for CP, CF in cig: raster(turn(CP, yaw, pitch), CF, np.zeros(len(CF), int), x0, x1, y0, y1, Zc, Tc)
                raster(turn(P, yaw, pitch), d['F'], d['part'][d['F'][:, 0]], x0, x1, y0, y1, Zh, Th); hid = (Tc >= 0) & (Zh < Zc); res.append((int(hid.sum()), int((hid & (Th != 0)).sum()), yaw, pitch))
        print(f"{label}, 49 views: px hidden by the head, smallest {min(r[0] for r in res)}, greatest {max(r[0] for r in res)} (at a turn of {max(res)[2]} and {max(res)[3]} degrees); greatest count whose nearest part is not the skin {max(r[1] for r in res)}; the counts view by view: {' '.join(str(r[0]) for r in res)}")
        continue
    shp = (y1 - y0 + 1, x1 - x0 + 1); Zc = np.full(shp, 9.0); Tc = np.full(shp, -1); Zh = np.full(shp, 9.0); Th = np.full(shp, -1)
    for nd in g['nodes']:
        if 'cigar' in nd.get('name', '').lower() and 'mesh' in nd:
            for pr in g['meshes'][nd['mesh']]['primitives']:
                CP = acc(g, raw, pr['attributes']['POSITION']) + np.array(nd.get('translation', [0, 0, 0])); CF = acc(g, raw, pr['indices']).ravel().astype(int).reshape(-1, 3)
                assert 'rotation' not in nd and 'scale' not in nd; raster(CP, CF, np.zeros(len(CF), int), x0, x1, y0, y1, Zc, Tc)
    raster(P, d['F'], d['part'][d['F'][:, 0]], x0, x1, y0, y1, Zh, Th)
    cig = Tc >= 0; hid = cig & (Zh < Zc); by = {NAMES[k]: int((hid & (Th == k)).sum()) for k in sorted(set(Th[hid].tolist()))}
    ys, xs = np.nonzero(hid)
    print(f"{label}: px of the box where the cigar shows with the head hidden {int(cig.sum())}; of them with a head triangle nearer the eye {int(hid.sum())}, by the nearest's part {by}" + (f"; they lie at px x {xs.min() + x0}..{xs.max() + x0}, y {ys.min() + y0}..{ys.max() + y0}; the head lies nearer than the cigar there by {((Zc - Zh)[hid] * 1000).min():.1f} to {((Zc - Zh)[hid] * 1000).max():.1f} mm" if hid.any() else ''))

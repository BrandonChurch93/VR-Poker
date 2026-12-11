# body_rows.py FRAME OUTDIR: no still opened here but for the denim rule. From the kept corners of the standing page (rough, seed 1987, FRAME; prjf.sh)
# and the triangles of the two standing rough files: where, in the still, the LEFT (and the right) sleeve's body from its hem is seen, and where the
# far piece. Every triangle of both hands is laid with its depth (the page's own); at each px the nearest wins. Written as whole-picture masks
# (.npy) for fold_way_m.py, with the arm's axis (the hem's ring's middle to the middle of the body's last ring) and a box.
#   body       winner is a triangle of the sleeve past the hem (v over 0.1955), not of the far piece (its v does not leap), facing the eye
#   far piece  winner is a far piece's triangle (one stretch, v leaps over 0.2), facing the eye
#   STILLS     (name=FILE ...) the BODY is the corners' own (its greatest joined piece): on each still it is printed what share of it is denim by the fold
#              tool's own rule and what share is bluish at all (blue over red by more than 2 steps), since something not in the corners (a card, a chip)
#              could hide it; the body cut by the denim rule is written beside as a control (the rule drops the cloth's own pale patches). The FAR PIECE
#              is cut to its bluish px (opened and closed as the tool does): a card of the table lies over it.
#   SPANS      body cut at L W along the axis from the hem, for each L given (--spans 1.2,1.5); W = the fold tool's own measure on the whole body's mask
# Prints the args for fold_way_m.py into OUTDIR/args_NAME.txt. Control printed: the old outline (args833.sh) as a mask, to be read beside.
import json, sys, os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
sys.path.insert(0, '/tmp/wp/thr2'); import glb_tris
FR = sys.argv[1]; OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True); STILLS = [a.split('=', 1) for a in sys.argv[3:] if '=' in a and not a.startswith('--')]
SPANS = [float(v) for v in next((a.split('=')[1] for a in sys.argv if a.startswith('--spans=')), '').split(',') if v]
J = json.load(open('/tmp/wp/thr2/op_rough_%s/corners.json' % FR))['meshes']; D = json.load(open('/tmp/wp/hemr/dump_rough.json')); GL = '/home/user/workspace/VR-Poker/public/models/hands/'
OLD = {'right_hand': ('1590,1175,1680,1500', '1500,1192;1678,1138;1716,1192;1756,1294;1850,1372;1915,1525;1588,1525;1585,1440;1545,1330'),
       'left_hand': ('1250,800,1050,1200', '1168,808;1258,854;1186,1000;1045,1250;945,1250;945,1160;825,1145;1000,960')}
Wd, Ht = 2720, 1530; zb = np.full((Ht, Wd), np.inf); lab = np.zeros((Ht, Wd), np.uint8)   # 1 left body, 2 left far, 3 right body, 4 right far, 5 other cloth or skin, 6 a body's triangle seen from behind
info = {}
for ki, key in enumerate(('left_hand', 'right_hand')):
    g = glb_tris.read(GL + key.replace('_', '-') + '.rough.glb')[0][key][0]; n = g['n']; R = np.array(J[key]['rows'])[:n]; sl = (np.array(D[key]['part']['v']).round() == 1)[:n]
    us = (R[:, 1] - 0.575) / 0.4; vs = (0.9791667 - R[:, 2]) / 0.6666667; xy = R[:, 3:5]; z = R[:, 5]; fac = R[:, 6]; P3 = R[:, 7:10]
    assert np.abs(R[:, 1:3] - g['uv']).max() < 1e-4
    vr = vs.round(3); hem0 = P3[sl & (vr == 0.196)].mean(0); dist = np.linalg.norm(P3 - hem0, axis=1); near = sl & (dist < 0.222)
    rings = sorted(set(vr[near & (vr >= 0.196)])); mids = {v: xy[near & (vr == v)].mean(0) for v in rings}; a = mids[0.196]; b = mids[rings[-1]]
    info[key] = dict(a=a, b=b, rings=rings, mids=mids); cnt = {1: 0, 2: 0}
    for t in g['idx']:
        if np.abs(us[t[1:]] - us[t[0]]).max() > 0.5 and sl[t].all(): pass   # the seam's triangle: its place in the still is right all the same
        p = xy[t]; x0, y0 = np.floor(p.min(0)).astype(int); x1, y1 = np.ceil(p.max(0)).astype(int) + 1; x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, Wd), min(y1, Ht)
        if x1 <= x0 or y1 <= y0: continue
        M = np.array([[p[1, 0] - p[0, 0], p[2, 0] - p[0, 0]], [p[1, 1] - p[0, 1], p[2, 1] - p[0, 1]]]); det = np.linalg.det(M)
        if abs(det) < 1e-9: continue
        yy, xx = np.mgrid[y0:y1, x0:x1]; q = np.linalg.solve(M, np.stack([xx.ravel() + 0.5 - p[0, 0], yy.ravel() + 0.5 - p[0, 1]])); l1, l2 = q; l0 = 1 - l1 - l2; ins = (l0 >= 0) & (l1 >= 0) & (l2 >= 0)
        if not ins.any(): continue
        zz = l0 * z[t[0]] + l1 * z[t[1]] + l2 * z[t[2]]; fy, fx = yy.ravel()[ins], xx.ravel()[ins]; win = zz[ins] < zb[fy, fx]
        if not win.any(): continue
        if sl[t].all() and vs[t].min() >= 0.1955:
            code = (2 if np.ptp(vs[t]) > 0.2 else 1) + 2 * ki if fac[t].mean() > 0 else 6
        else: code = 5
        zb[fy[win], fx[win]] = zz[ins][win]; lab[fy[win], fx[win]] = code
np.save(OUT + '/lab.npy', lab)
def den_of(f):
    p = np.asarray(Image.open(f).convert('RGB')).astype(float); r, g, b = p[..., 0], p[..., 1], p[..., 2]
    den = (b - r > 2 + 0.06 * (r + g + b) / 3) & (b >= g - 4); den = ndimage.binary_opening(den, iterations=2); den = ndimage.binary_closing(den, iterations=3)
    blu = b - r > 2; blo = ndimage.binary_closing(ndimage.binary_opening(blu, iterations=2), iterations=3); return ndimage.binary_fill_holes(den), blu, ndimage.binary_fill_holes(blo)
def biggest(m):
    l, k = ndimage.label(m)
    if k == 0: return m
    c = np.bincount(l.ravel()); c[0] = 0; return l == c.argmax()
def wmeasure(body, a, d):
    n = np.array([-d[1], d[0]]); yy, xx = np.nonzero(body); s = (xx - a[0]) * d[0] + (yy - a[1]) * d[1]; t = (xx - a[0]) * n[0] + (yy - a[1]) * n[1]
    reach = [np.ptp(t[np.abs(s - v) < 1.0]) for v in np.arange(s.min() + 5, s.max() - 5, 4.0) if (np.abs(s - v) < 1.0).sum() > 3]; return float(np.median(reach)), s
print('frame %s: px by their nearest triangle: left body %d, left far piece %d, right body %d, right far piece %d, a body\'s triangle seen from behind %d' % ((FR,) + tuple(int((lab == c).sum()) for c in (1, 2, 3, 4, 6))))
for name, f in STILLS:
    den, blu, blo = den_of(f); lines = []
    for ki, key in enumerate(('left_hand', 'right_hand')):
        a, b = info[key]['a'], info[key]['b']; d = (b - a) / np.linalg.norm(b - a); side = key.split('_')[0]
        raw = lab == 1 + 2 * ki; body = biggest(raw); bden = biggest(raw & den); far_raw = lab == 2 + 2 * ki; far = biggest(far_raw & blo) if far_raw.any() else far_raw
        W, s = wmeasure(body, a, d); yy, xx = np.nonzero(body); box = lambda m: '%d,%d,%d,%d' % (max(np.nonzero(m)[1].min() - 40, 0), max(np.nonzero(m)[0].min() - 40, 0), min(np.nonzero(m)[1].max() + 40, Wd), min(np.nonzero(m)[0].max() + 40, Ht))
        print('%s %s: the body by the corners %d px (its greatest joined piece %d); of it denim by the tool\'s rule %.3f, bluish at all %.3f; cut by the denim rule, the greatest piece %d | the axis %.0f, %.0f to %.0f, %.0f (rings v %.3f to %.3f; %d rings) | W %.0f px; the body runs %.0f px along the axis from the hem = %.2f W'
              % (name, side, raw.sum(), body.sum(), (body & den).sum() / max(body.sum(), 1), (body & blu).sum() / max(body.sum(), 1), bden.sum(), a[0], a[1], b[0], b[1], info[key]['rings'][0], info[key]['rings'][-1], len(info[key]['rings']), W, s.max(), s.max() / W))
        ax = '%.1f,%.1f,%.1f,%.1f' % (a[0], a[1], b[0], b[1]); np.save('%s/%s_%s_body.npy' % (OUT, name, side), body)
        lines.append('%s|ours %s %s, the body from its hem, all of it|%s|%s|mask:%s/%s_%s_body.npy' % (f, name, side, box(body), ax, OUT, name, side))
        np.save('%s/%s_%s_bodyden.npy' % (OUT, name, side), bden); lines.append('%s|ours %s %s, CONTROL: the body cut by the denim rule (%d px)|%s|%s|mask:%s/%s_%s_bodyden.npy' % (f, name, side, bden.sum(), box(bden), ax, OUT, name, side))
        for L in SPANS:
            m = np.zeros_like(body); m[yy, xx] = s <= L * W; m = biggest(m); np.save('%s/%s_%s_body_%.2f.npy' % (OUT, name, side, L), m)
            lines.append('%s|ours %s %s, the body from its hem over %.2f W (%d px of %d)|%s|%s|mask:%s/%s_%s_body_%.2f.npy' % (f, name, side, L, m.sum(), body.sum(), box(m), ax, OUT, name, side, L))
        if far.any():
            fy, fx = np.nonzero(far); c = np.array([fx.mean(), fy.mean()]); cov = np.cov(np.stack([fx, fy])); ev, vec = np.linalg.eigh(cov); fd = vec[:, 1]; fd = fd if fd @ d > 0 else -fd; sf = (fx - c[0]) * fd[0] + (fy - c[1]) * fd[1]; fa = c + fd * sf.min(); fb = c + fd * sf.max()
            np.save('%s/%s_%s_far.npy' % (OUT, name, side), far); print('   the far piece by the corners %d px; bluish %d (%.3f); its greatest joined bluish piece %d; its own long axis %.0f, %.0f to %.0f, %.0f' % (far_raw.sum(), (far_raw & blu).sum(), (far_raw & blu).sum() / far_raw.sum(), far.sum(), fa[0], fa[1], fb[0], fb[1]))
            lines.append('%s|ours %s %s, the FAR PIECE apart (no bar)|%s|%.1f,%.1f,%.1f,%.1f|mask:%s/%s_%s_far.npy' % (f, name, side, box(far), fa[0], fa[1], fb[0], fb[1], OUT, name, side))
        pm = Image.new('L', (Wd, Ht), 0); ImageDraw.Draw(pm).polygon([tuple(float(v) for v in q.split(',')) for q in OLD[key][1].split(';')], fill=1); pm = np.asarray(pm).astype(bool); np.save('%s/%s_%s_old.npy' % (OUT, name, side), pm)
        inter = lambda m: int((m & pm).sum())
        print('   the old outline (%d px) holds: this body %d px (%.2f of the outline, %.2f of the body), this far piece %d px (%.2f of the outline)' % (pm.sum(), inter(body), inter(body) / pm.sum(), inter(body) / max(body.sum(), 1), inter(far), inter(far) / pm.sum()))
        if FR == '833': lines.append('%s|ours %s %s, CONTROL: the old outline as a mask|%s|%s|mask:%s/%s_%s_old.npy' % (f, name, side, {'right_hand': '1380,1000,2000,1530', 'left_hand': '700,690,1380,1530'}[key], OLD[key][0], OUT, name, side))
    open('%s/args_%s.txt' % (OUT, name), 'w').write('\n'.join(lines) + '\n')

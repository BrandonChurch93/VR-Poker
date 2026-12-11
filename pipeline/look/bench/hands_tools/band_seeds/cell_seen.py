# cell_seen.py: no picture opened, nothing drawn. From the kept corners of the standing page (rough, seed 1987, frame 833: every corner of
# both hands placed in the still by the page's own bones and camera, prjf.sh 833), the triangles of the standing rough files (glb_tris.py)
# and the builder's file: how ONE cell of the cloth's colour field is SEEN on each sleeve's body, and what way of bands that shape alone gives.
#   The field (build_hands.py; the read's patch of 9:32 AM gave it its switches): 0.7 of a value field of cu by cv cells over the sleeve's own
#   UV square, leaning `lean` cells once round, + 0.3 of the same at half the counts. On rough the square lies on the sheet at u 0.575 to
#   0.975, file v 0.3125 to 0.9792 (ROUGH_SHEET_AT "cuff" 720, 0, 544, 544, pad 16, sheet 1280 by 768; _sheet_fill with uv scale 1, 1).
#   Each triangle of the sleeve past the hem (v over 0.196) that faces the eye carries its own exact px per unit of u and of v (J, from its
#   three corners). It stands for the px of it that lie inside the fold tool's own outline (args833.sh), drawn as a mask (no still is read:
#   what else hides the sleeve there is not known to this tool).
#   One cell's two sides as seen: a = J (1/cu, lean/(cu cv)), b = J (0, -1/cv) (the field's rows run from v 1 down). A field of even cells seen so has slopes with sums
#   S = (A A^T)^-1, A = [a b], summed over the body by px.
#   The tool smooths at W/50 before it reads slopes: here each cell's likeness to itself is taken as a bell of spread 1/sqrt(6) cell each
#   way (a triangle one cell wide each way), widened by that smoothing (W = the tool's own, 211 px right and 182 px left, from its print
#   of Dec 9); a cell seen thinner than the smoothing then gives little, as on the tool.
#   forecast way   = the way of least slope, in degrees off the arm's axis (the fold tool's own axis, a to b of args833.sh)
#   forecast share = the share of the slopes' sum that lies along the arm (the tool's F2)
# It is a forecast by shape alone: no light, no weave, no smoothing at W/7, no outline's inset of 0.15 W, no creases.
import json, sys, numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, '/tmp/wp/thr2'); import glb_tris
J = json.load(open('/tmp/wp/thr2/op_rough_833/corners.json'))['meshes']; D = json.load(open('/tmp/wp/hemr/dump_rough.json')); GL = '/home/user/workspace/VR-Poker/public/models/hands/'
OUT = {'right_hand': ('1590,1175,1680,1500', '1500,1192;1678,1138;1716,1192;1756,1294;1850,1372;1915,1525;1588,1525;1585,1440;1545,1330', 'right-hand.rough.glb'),
       'left_hand': ('1250,800,1050,1200', '1168,808;1258,854;1186,1000;1045,1250;945,1250;945,1160;825,1145;1000,960', 'left-hand.rough.glb')}
WREC = {'right_hand': 211.0, 'left_hand': 182.0}   # the fold tool's own W at frame 833 (fold.txt of Dec 9, STATED, not measured again)
FORMS = [('as it stands 18 by 10', 18, 10, 0, (7.4, 35.7, 0.28, 0.46)), ('14 by 12 leaning 6', 14, 12, 6, (17.8, 57.0, 0.35, 0.61)), ('12 by 14 leaning -7', 12, 14, -7, (36.3, 75.4, 0.46, 0.62)), ('8 by 20', 8, 20, 0, (77.8, 85.0, 0.64, 0.81))]
loc = {}; Wd, Ht = 2720, 1530
for key in ('right_hand', 'left_hand'):
    g = glb_tris.read(GL + OUT[key][2])[0][key][0]; n = g['n']; R = np.array(J[key]['rows'])[:n]; s = (np.array(D[key]['part']['v']).round() == 1)[:n]; tri = g['idx'][s[g['idx']].all(1)]
    us = (R[:, 1] - 0.575) / 0.4; vs = (0.9791667 - R[:, 2]) / 0.6666667; xy = R[:, 3:5]; fac = R[:, 6]; P3 = R[:, 7:10]
    print('%s: controls: the page\'s first %d corners carry the file\'s own UV to %.6f; the sleeve\'s own square by the file\'s numbers: u %.4f to %.4f, v %.4f to %.4f over its %d corners and %d triangles (0 to 1 each way if the place on the sheet is read right)'
          % (key, n, np.abs(R[:, 1:3] - g['uv']).max(), us[s].min(), us[s].max(), abs(vs[s].min()), vs[s].max(), int(s.sum()), len(tri)))
    ax = np.array([float(v) for v in OUT[key][0].split(',')]); d = (ax[2:] - ax[:2]) / np.linalg.norm(ax[2:] - ax[:2]); nrm = np.array([-d[1], d[0]])
    pm = Image.new('L', (Wd, Ht), 0); ImageDraw.Draw(pm).polygon([tuple(float(v) for v in q.split(',')) for q in OUT[key][1].split(';')], fill=1); pm = np.asarray(pm).astype(bool)
    Js, w, far, vm, cen, tk = [], [], [], [], [], []
    for t in tri:
        if vs[t].min() < 0.1955 or fac[t].mean() <= 0: continue
        du = us[t[1:]] - us[t[0]]; dv = vs[t[1:]] - vs[t[0]]; M = np.stack([du, dv], 1)
        if abs(np.linalg.det(M)) < 1e-12 or np.abs(du).max() > 0.5: continue
        Jm = np.linalg.solve(M, xy[t[1:]] - xy[t[0]]).T; x0, y0 = np.floor(xy[t].min(0)).astype(int) - 1; x1, y1 = np.ceil(xy[t].max(0)).astype(int) + 1; x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, Wd), min(y1, Ht)
        if x1 <= x0 or y1 <= y0: continue
        tm = Image.new('L', (x1 - x0, y1 - y0), 0); ImageDraw.Draw(tm).polygon([(float(a - x0), float(b - y0)) for a, b in xy[t]], fill=1); px = int((np.asarray(tm).astype(bool) & pm[y0:y1, x0:x1]).sum())
        if px == 0: continue
        Js.append(Jm); w.append(px); far.append(np.ptp(vs[t]) > 0.2); vm.append(vs[t].mean()); cen.append(xy[t].mean(0)); tk.append(t)
    Js = np.array(Js); w = np.array(w, float); far = np.array(far); vm = np.array(vm); cen = np.array(cen); loc[key] = (Js, w, d, nrm, WREC[key], far)
    lu = np.linalg.norm(Js[:, :, 0], axis=1); lv = np.linalg.norm(Js[:, :, 1], axis=1); ang = lambda vec: np.degrees(np.arccos(np.clip(np.abs(vec @ d) / np.linalg.norm(vec, axis=1), 0, 1)))
    def wq(x, ww, q):
        o = np.argsort(x); c = np.cumsum(ww[o]) / ww.sum(); return float(x[o][np.searchsorted(c, q)])
    for nm, m in (('all', np.ones(len(w), bool)), ('the body', ~far), ('the far piece', far)):
        if m.sum() == 0: print('   %-13s: no triangle inside the outline' % nm); continue
        wm = lambda x: float(np.sum(w[m] * x[m]) / np.sum(w[m])); q = lambda x: '%.0f (%.0f to %.0f)' % (wm(x), wq(x[m], w[m], 0.1), wq(x[m], w[m], 0.9))
        print('   %-13s: %4d triangles, %6d px (%.2f of the outline\'s %d px; %.2f of the sleeve\'s px in it) | sleeve v %.3f to %.3f | px per whole u (once round): %s | per whole v: %s | v over u %.2f | the way of v off the arm\'s axis %s degrees, of u %s'
              % (nm, m.sum(), w[m].sum(), w[m].sum() / pm.sum(), pm.sum(), w[m].sum() / w.sum(), min(vs[t].min() for t, mm in zip(tk, m) if mm), max(vs[t].max() for t, mm in zip(tk, m) if mm), q(lu), q(lv), wm(lv) / wm(lu), q(ang(Js[:, :, 1])), q(ang(Js[:, :, 0]))))
    vr = vs.round(3); hem0 = P3[s & (vr == 0.196)].mean(0); dist = np.linalg.norm(P3 - hem0, axis=1); eye = np.array(J[key]['eye'])
    for nm, lo, hi in (('the body\'s stretch inside the outline', vm[~far].min(), vm[~far].max()),):
        rs = np.unique(vr[s & (vr >= round(lo, 3) - 0.03) & (vr <= round(hi, 3) + 0.03) & (dist < 0.222)]); r0 = P3[s & (vr == rs[0]) & (dist < 0.222)].mean(0); r1 = P3[s & (vr == rs[-1]) & (dist < 0.222)].mean(0); axr = (r1 - r0) / np.linalg.norm(r1 - r0); cc = (r0 + r1) / 2; wy = (cc - eye) / np.linalg.norm(cc - eye); aa = np.arccos(abs(axr @ wy))
        print('   in the room, %s (rings v %.3f to %.3f): %.0f mm long, its middle %.0f mm from the eye; its axis meets the eye\'s way at %.1f degrees (sine %.2f; 90 is seen side on, 0 is seen down its length)' % (nm, rs[0], rs[-1], 1000 * np.linalg.norm(r1 - r0), 1000 * np.linalg.norm(cc - eye), np.degrees(aa), np.sin(aa)))
    print('   where the rings lie in the still (the middle of each ring\'s corners, x, y px): ' + '; '.join('v %.3f%s: %.0f, %.0f' % (v, nm, *xy[m2].mean(0)) for v, nm, m2 in [(v, '', s & (vr == v) & (dist < 0.222)) for v in (0.196, 0.376, 0.716, 0.943)] + [(0.209, ' (the far piece\'s near ring)', s & (vr == 0.209) & (dist > 0.1)), (1.0, ' (the far piece\'s far ring)', s & (vr == 1.0) & (dist > 0.26))] if m2.any()))
CSTD = 1.0 / 6 ** 0.5   # the spread of one cell's own likeness to itself, in cells (a triangle one cell each way): fixed before the run
def fore(key, cu, cv, lean, blur=True, part=None):
    Js, w, d, n, W, far = loc[key]
    if part is not None: Js, w = Js[far == part], w[far == part]
    E = np.array([[1.0 / cu, 0.0], [lean / (cu * cv), -1.0 / cv]]); A = Js @ E; AA = A @ np.transpose(A, (0, 2, 1)); S = np.zeros((2, 2)); sg = W / 50.0   # the field's rows run from v 1 down (build_hands.py line 597: row 0 = v 1), so its cells climb against the sleeve's v
    for amp, k in ((0.49, 1.0), (0.09, 4.0)):   # the field and its half-count twin (0.7 and 0.3 of the sum, squared)
        C = CSTD ** 2 * k * AA; Cb = C + (2 * sg * sg * np.eye(2) if blur else 0.0); f = np.sqrt(np.abs(np.linalg.det(C) / np.linalg.det(Cb)))
        S += amp * np.einsum('i,ijk->jk', w * f, np.linalg.inv(Cb))
    ev, vec = np.linalg.eigh(S); way = vec[:, 0]; sa = np.linalg.norm(A[:, :, 0], axis=1); sb = np.linalg.norm(A[:, :, 1], axis=1)
    return float(np.degrees(np.arccos(min(1.0, abs(way @ d))))), float(d @ S @ d / np.trace(S)), float(np.sum(w * sa) / np.sum(w)), float(np.sum(w * sb) / np.sum(w))
print('\nthe four forms read on the page at 9:32 AM (their six seeds\' means, STATED from that page, not measured again) beside the forecast by shape alone:')
err_w = []; err_s = []
for name, cu, cv, lean, m in FORMS:
    r = fore('right_hand', cu, cv, lean); l = fore('left_hand', cu, cv, lean); err_w += [abs(r[0] - m[0]), abs(l[0] - m[1])]; err_s += [abs(r[1] - m[2]), abs(l[1] - m[3])]
    print('   %-22s right: one cell seen %4.0f px round by %4.0f px along | way forecast %4.1f, read %4.1f | share forecast %.2f, read %.2f || left: cell %4.0f by %4.0f | way forecast %4.1f, read %4.1f | share forecast %.2f, read %.2f'
          % (name, r[2], r[3], r[0], m[0], r[1], m[2], l[2], l[3], l[0], m[1], l[1], m[3]))
print('   the forecast against the eight reads: the way off by %.1f to %.1f degrees (middle %.1f); the share off by %.2f to %.2f (middle %.2f)' % (min(err_w), max(err_w), float(np.median(err_w)), min(err_s), max(err_s), float(np.median(err_s))))
print('   as it stands, the left sleeve by its two pieces: ' + ' | '.join('%s: one cell %0.f px round by %.0f along, way %.1f, share %.2f' % ((nm,) + (lambda r: (r[2], r[3], r[0], r[1]))(fore('left_hand', 18, 10, 0, part=pp))) for nm, pp in (('the body', False), ('the far piece', True)) if (loc['left_hand'][5] == pp).any()))
r0 = fore('right_hand', 18, 10, 0, blur=False); l0 = fore('left_hand', 18, 10, 0, blur=False); print('   with the smoothing left out, as it stands: right way %.1f share %.2f | left way %.1f share %.2f' % (r0[0], r0[1], l0[0], l0[1]))
print('\nforms of the field by the forecast (cu 4 to 24, cv 4 to 24, lean -12 to 12; 11,025 forms; by shape alone). Bars: way 51.9 to 63.8, share 0.54 to 0.68:')
miss = lambda x, lo, hi: max(lo - x, 0.0, x - hi); T = []
for cu in range(4, 25):
    for cv in range(4, 25):
        for lean in range(-12, 13):
            r = fore('right_hand', cu, cv, lean); l = fore('left_hand', cu, cv, lean); T.append((cu, cv, lean, r[0], r[1], l[0], l[1], miss(r[0], 51.9, 63.8), miss(l[0], 51.9, 63.8), miss(r[1], 0.54, 0.68), miss(l[1], 0.54, 0.68)))
T = np.array(T); rw = T[:, 7] == 0; lw = T[:, 8] == 0
print('   the way inside on the right: %d forms; on the left: %d; on both: %d; way and share on both: %d' % (rw.sum(), lw.sum(), (rw & lw).sum(), (rw & lw & (T[:, 9] == 0) & (T[:, 10] == 0)).sum()))
print('   where the right\'s way is inside, the left\'s way is %.1f to %.1f (middle %.1f); where the left\'s is inside, the right\'s is %.1f to %.1f (middle %.1f)' % (T[rw, 5].min(), T[rw, 5].max(), np.median(T[rw, 5]), T[lw, 3].min(), T[lw, 3].max(), np.median(T[lw, 3])))
worst = np.maximum(T[:, 7], T[:, 8]); o = np.argsort(worst)[:6]
print('   the six forms whose worse sleeve misses the way\'s bar by least:')
for i in o: print('      %2d by %2d leaning %3d: right way %.1f share %.2f | left way %.1f share %.2f | the worse way misses by %.1f degrees' % (T[i, 0], T[i, 1], T[i, 2], T[i, 3], T[i, 4], T[i, 5], T[i, 6], worst[i]))
z = T[T[:, 2] == 0]; print('   with no lean, by the cells\' count along over round (cv over cu): ' + '; '.join('%.2f: right %.0f, left %.0f' % (q, z[np.argmin(np.abs(z[:, 1] / z[:, 0] - q)), 3], z[np.argmin(np.abs(z[:, 1] / z[:, 0] - q)), 5]) for q in (0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 2.5, 3.0)))

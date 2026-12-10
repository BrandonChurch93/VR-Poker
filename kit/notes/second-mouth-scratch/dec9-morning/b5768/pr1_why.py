#!/usr/bin/env python3
"""SCRATCH pr1_why.py (B5813 (3)): a read by files, no build, no draw. Why px beside the lifted points of pr1 fall.
<record> <base glb> <trial glb> <base still> <trial still>. Geometry by hold_pit_lum2.py's raster under the record's pose; normals and colours as the files hold them."""
import sys, json, numpy as np
from PIL import Image
sys.dont_write_bytecode = True
rec, base_glb, trial_glb, base_png, trial_png = sys.argv[1:6]
SRC = open('/tmp/s110/hold_pit_lum2.py').read().split("\nout = {}")[0]
def load(glb):
    ns = {}; old = sys.argv; sys.argv = ['x', rec, glb]
    try: exec(SRC, ns)
    finally: sys.argv = old
    g = ns['glbio']; J, B, pr = ns['J'], ns['B'], ns['pr']
    ns['NR'] = g.acc(J, B, pr['attributes']['NORMAL']).astype(float)
    c = g.acc(J, B, pr['attributes']['COLOR_0']).astype(float)[:, :3]; ns['COL'] = c / (65535 if c.max() > 255 else (255 if c.max() > 1.5 else 1))
    ns['COLRAW'] = g.acc(J, B, pr['attributes']['COLOR_0'])
    return ns
Bn, Tn = load(base_glb), load(trial_glb)
Lw = np.array([0.2126, 0.7152, 0.0722]); L = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float) @ Lw
LB, LT = L(base_png), L(trial_png); D = LT - LB
N0 = len(Bn['rest']); N1 = len(Tn['rest']); print('points: base %d, trial %d (new %d); triangles: base %d, trial %d' % (N0, N1, N1 - N0, len(Bn['I']), len(Tn['I'])))
print('old points: place differs at %d, normal differs at %d, colour differs at %d' % ((np.abs(Tn['rest'][:N0] - Bn['rest']).max(1) > 1e-9).sum(), (np.abs(Tn['NR'][:N0] - Bn['NR']).max(1) > 1e-6).sum(), (np.abs(Tn['COL'][:N0] - Bn['COL']).max(1) > 1e-6).sum()))
raw = Tn['COLRAW']; scale = 65535 if raw.max() > 255 else (255 if raw.max() > 1.5 else 1.0)
liftcol = np.array([9824, 5096, 6675]) / 65535.0
lifted = np.nonzero(np.abs(Tn['COL'] - liftcol).max(1) < 2e-3)[0]; lv = np.zeros(N1, bool); lv[lifted] = True
hn = Tn['NR'][lifted[0]]; print('points holding the lifted colour: %d (old %s); their normals: all one? %s; the normal %s' % (len(lifted), [int(v) for v in lifted if v < N0], bool((np.abs(Tn['NR'][lifted] - hn).max() < 1e-6)), np.round(hn, 4).tolist()))
# the eye
cam = Tn['cam']; W4 = Tn['W4']; R3 = W4[:3, :3]; s = abs(np.linalg.det(R3)) ** (1 / 3); Rn = R3 / s
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-30)
c = Tn['px'][Tn['a']]; cx, cy = int(round(c[0])), int(round(c[1])); win = (cx - 25, cy - 25, cx + 35, cy + 25); x0, y0, x1, y1 = win
tb, wb = Bn['box_read'](*win); tt, wt = Tn['box_read'](*win); h, w = tt.shape
def geo(ns, tri):   # room-space geometric normal of each px's triangle, posed: from the px rays we only need rest here (shapes move points little); use rest
    I = ns['I']; P = ns['rest']; k = np.maximum(tri, 0); n = np.cross(P[I[k, 1]] - P[I[k, 0]], P[I[k, 2]] - P[I[k, 0]]); return unit(n)
gb, gt = geo(Bn, tb), geo(Tn, tt); both = (tb >= 0) & (tt >= 0)
ang = lambda a, b: np.degrees(np.arccos(np.clip((a * b).sum(-1), -1, 1)))
print('window x %d to %d, y %d to %d (%d px): a triangle on both %d; on one alone %d' % (x0, x1 - 1, y0, y1 - 1, tt.size, both.sum(), ((tb >= 0) != (tt >= 0)).sum()))
print('(A) FACING. the px triangle\'s own face normal, trial against base, at the %d px: largest angle %.4f degrees; px over 0.01 degrees: %d' % (both.sum(), ang(gb, gt)[both].max(), (ang(gb, gt)[both] > 0.01).sum()))
newtri = (Tn['I'] >= N0).any(1) | lv[Tn['I']].any(1); ar = Tn['area'] * Tn['sign']
print('    triangles with a new or a lifted point: %d; of them facing the eye %d, away %d, edge-on (under 1e-12) %d' % (newtri.sum(), (ar[newtri] > 1e-12).sum(), (ar[newtri] < -1e-12).sum(), (np.abs(ar[newtri]) <= 1e-12).sum()))
# interpolated normals and colours per px
def interp(ns, tri, bw, arr): k = np.maximum(tri, 0); return (bw[..., None] * arr[ns['I'][k]]).sum(-2)
nb_raw = interp(Bn, tb, wb, Bn['NR']); nt_raw = interp(Tn, tt, wt, Tn['NR']); nb, nt = unit(nb_raw), unit(nt_raw)
wl = (wt * lv[Tn['I'][np.maximum(tt, 0)]]).sum(-1); wl[tt < 0] = 0
zero = both & (wl < 1e-9); some = both & (wl >= 1e-9)
print('(B) NORMALS AT THE CUTS, px that take no weight of a lifted point (%d px): the px normal, trial against base, largest angle %.4f degrees; over 0.5 degrees: %d px' % (zero.sum(), ang(nb, nt)[zero].max(), (ang(nb, nt)[zero] > 0.5).sum()))
print('    Lum change at those px: largest rise %.1f, largest fall %.1f; px changed by more than Lum 8: %d; px newly under Lum 25: %d' % (D[y0:y1, x0:x1][zero].max(), D[y0:y1, x0:x1][zero].min(), (np.abs(D[y0:y1, x0:x1])[zero] > 8).sum(), ((LT[y0:y1, x0:x1] < 25) & (LB[y0:y1, x0:x1] >= 25))[zero].sum()))
# the eye direction per px (room), and normals in the room
Pb = interp(Tn, tt, wt, Tn['rest']) @ R3.T + W4[:3, 3]; toeye = unit(cam - Pb)
ntr = unit(nt_raw @ Rn.T); nbr = unit(nb_raw @ Rn.T); hnr = unit(hn @ Rn.T)
oldn_at = Tn['NR'].copy()
print('(C) NORMALS AT THE LIFTED POINTS (%d px take some weight of a lifted point). The one written normal against what the wall held there:' % some.sum())
# what the wall held at each lifted point: base's interpolated normal at the px nearest each lifted point
lp = Tn['px'][lifted]; angs = []
for v, p in zip(lifted, lp):
    i, j = int(np.floor(p[0])) - x0, int(np.floor(p[1])) - y0
    if 0 <= i < w and 0 <= j < h and tb[j, i] >= 0: angs.append(ang(nb[j, i], hn))
angs = np.array(angs); print('    angle between the written normal and the base wall\'s normal at the lifted points\' px (%d of them in the window): least %.1f, median %.1f, most %.1f degrees' % (len(angs), angs.min(), np.median(angs), angs.max()))
print('    the written normal against the direction to the eye at the corner: %.1f degrees; the base wall\'s normal there: least %.1f, most %.1f degrees over the px with some weight' % (ang(hnr, toeye[cy - y0, cx - x0]), ang(nbr, toeye)[some].min(), ang(nbr, toeye)[some].max()))
ln = np.linalg.norm(nt_raw, axis=-1)
print('    length of the px normal before it is made unit, px with some weight: least %.3f, median %.3f; under 0.5: %d px; under 0.2: %d px' % (ln[some].min(), np.median(ln[some]), (ln[some] < 0.5).sum(), (ln[some] < 0.2).sum()))
cb = interp(Bn, tb, wb, Bn['COL']) @ Lw * 1000; ct = interp(Tn, tt, wt, Tn['COL']) @ Lw * 1000
print('(D) COLOUR. linear Lum x1000 of the px colour as the files hold it: px where the trial is under the base by more than 0.5: %d of %d; at px with some weight: least rise %.1f, most %.1f' % ((ct < cb - 0.5)[both].sum(), both.sum(), (ct - cb)[some].min(), (ct - cb)[some].max()))
print('PX TABLE: every px of the window that differs by more than Lum 8 or is newly under Lum 25 (* = newly under 25)')
print('   x,y | base Lum, trial Lum | trial triangle (points; L = lifted, n = new) | weight of lifted points | colour x1000 base, trial | normal: length before unit; angle to the base px normal; angle to the eye base, trial')
rows = []
for j in range(h):
    for i in range(w):
        y, x = y0 + j, x0 + i; nw = LT[y, x] < 25 and LB[y, x] >= 25
        if abs(D[y, x]) > 8 or nw:
            k = tt[j, i]; pts = Tn['I'][k]
            rows.append((wl[j, i], '  %s%d,%d | %.1f, %.1f | %d (%s) | %.2f | %.1f, %.1f | %.3f; %.1f; %.1f, %.1f' % ('*' if nw else ' ', x, y, LB[y, x], LT[y, x], k, ' '.join('%d%s' % (v, 'L' if lv[v] else ('n' if v >= N0 else '')) for v in pts), wl[j, i], cb[j, i], ct[j, i], ln[j, i], ang(nb[j, i], nt[j, i]), ang(nbr[j, i], toeye[j, i]), ang(ntr[j, i], toeye[j, i]))))
for _, r in sorted(rows): print(r)
ch = (np.abs(D[y0:y1, x0:x1]) > 8) & both
if ch.sum() > 3:
    dd = D[y0:y1, x0:x1][ch]; print('over the %d px that differ by more than Lum 8: Lum change against the weight of lifted points r = %.2f; against the angle of the trial px normal to the eye r = %.2f; against the px normal\'s turn from the base\'s r = %.2f' % (ch.sum(), np.corrcoef(dd, wl[ch])[0, 1], np.corrcoef(dd, ang(ntr, toeye)[ch])[0, 1], np.corrcoef(dd, ang(nb, nt)[ch])[0, 1]))
# base's own spread for the added row
hol = (tb >= 0) & (Bn['PT'][np.maximum(tb, 0)].max(-1) == 5); v = LB[y0:y1, x0:x1][hol]
print('BASE WALL (hollow px by geometry in the window, %d px): Lum least %.1f, 5th %.1f, median %.1f, 95th %.1f, 99th %.1f, most %.1f' % (hol.sum(), v.min(), *np.percentile(v, [5, 50, 95, 99]), v.max()))

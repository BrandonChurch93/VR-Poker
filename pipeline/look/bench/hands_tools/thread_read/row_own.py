"""row_own.py [STILL with %s for the tier]: the twin rows read along their own line (no draw; stills already standing at frame 400, and the /tmp copies for a control).
It answers the UNKNOWN of THREAD_TROUGH_PAGE_READ.md section 5: how much of ours' weak red and shallow sides by a row is smear of a read made
along the hem's line, of rows that do not run with it.
 control: the hem's middle stretch walked as hem_fixed_seg.py walks it (the same lines of code), the profile across it taken as the median
          along the stretch, and each recorded row (thr_flank.py's print) read on it at the recorded step of 0.005 W: this must give the
          recorded numbers back. Then the same read at the row's top found to 0.5 px, which is how the own lines below are read.
 own:     ours alone: the line that the page's geometry gives the row (proj.mjs's corners.json; the ring between the model's rings at the
          script's v 0.1708 and 0.1451), on the part under the hem's middle stretch; strips square to that line; "as laid" takes the median
          along the line with no slide, "slid" first slides each column to its own top of red less blue (within 0.020 W, the slide smoothed
          along the line as the hem's walk smooths it).
For each, as hem_rows.py reads it (luma: the median along the stretch; red less blue: the upper quartile along it, 1 px blur): luma at the
row's top over the cuff's recorded luma, red less blue at the top, the least luma within 0.020 W on each side and how
far off, in steps of 0.005 W. And column by column, with no median along the line: the row's own red less blue (the most within 0.0075 W of
the top) at the 10th, 50th and 90th of 100 columns, beside the cloth's (0.030 to 0.050 W off the row, both sides).
With ROW_OWN_DUMP=FILE each read's profile across the row (0.5 px steps from its top, + toward the hem) is written there for row_prof.py,
with the twin rows' gap in px (the control: the recorded places' difference; the own lines: the least way between the two lines)."""
import json, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
T = '/tmp/wp/thr2'
def load(f):
    im = np.asarray(Image.open(f).convert('RGB'), dtype=float); return im @ [0.2126, 0.7152, 0.0722], im[:, :, 0] - im[:, :, 2]
def path(P):
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)]); s = np.arange(0, cum[-1], 1.0)
    x = np.interp(s, cum, P[:, 0]); y = np.interp(s, cum, P[:, 1]); tx = np.gradient(ndi.gaussian_filter1d(x, 4)); ty = np.gradient(ndi.gaussian_filter1d(y, 4)); n = np.hypot(tx, ty)
    return x, y, -ty / n, tx / n
def smooth(raw):
    col = np.arange(len(raw), dtype=float); keep = np.ones(len(raw), bool)
    for _ in range(4):
        co = np.polyfit(col[keep], raw[keep], 2); f2 = np.polyval(co, col); keep = np.abs(raw - f2) <= max(1.5, 1.5 * np.std(raw[keep] - f2[keep]))
    return f2
def slid(S, t, fit): return np.stack([np.interp(t + fit[i], t, S[:, i]) for i in range(S.shape[1])], 1)
def hem_walk(L, pts, W):   # hem_fixed_seg.py's walk, word for word but for its return: the strips' maker, slid to the found edge
    x, y, nx, ny = path(pts); R = 0.20 * W; t = np.arange(-R - 10, R + 10.25, 0.5)
    strip = lambda M: ndi.map_coordinates(M, [y[None, :] + t[:, None] * ny[None, :], x[None, :] + t[:, None] * nx[None, :]], order=1, mode='nearest')
    S = strip(L); g = ndi.gaussian_filter1d(S, 4.0, axis=0); d = np.diff(g, axis=0); k0 = int(np.argmin(np.abs(t))); win = slice(k0 - 32, k0 + 32)
    raw = (np.argmin(d[win], axis=0) - 32) * 0.5; fit = smooth(raw); A = slid(S, t, fit); near = np.abs(t) <= 14; lags = np.arange(-12, 13)
    for _ in range(2):
        p0 = ndi.gaussian_filter1d(np.median(A, axis=1), 2.0); G = ndi.gaussian_filter1d(A, 2.0, axis=0)
        best = np.array([lags[np.argmin([np.mean((np.roll(G[:, i], -k)[near] - p0[near]) ** 2) for k in lags])] for i in range(A.shape[1])]) * 0.5
        fit = fit + smooth(best); A = slid(S, t, fit)
    p1 = ndi.gaussian_filter1d(np.median(A, axis=1), 2.0); z = np.where(np.abs(t) <= 8)[0][:-1]; fit = fit + t[z[np.argmin(np.diff(p1)[z])]] + 0.25
    return t, (lambda M: slid(strip(M), t, fit))
def say(tag, t, SL, SR, at, W, cuff, side, fixed=False):
    """t: px across (side * t > 0 is the hem's side); SL, SR: strips (t by columns) of luma and red less blue; at: the row's place in t."""
    pl, pr = np.median(SL, axis=1), ndi.gaussian_filter1d(np.quantile(SR, 0.75, axis=1), 1.0); w = np.abs(t - at) <= 0.0125 * W; k = np.where(w)[0][np.argmax(pr[w])]; top = at if fixed else t[k]; st = 0.005 * W
    lu = lambda j: float(np.interp(top + j * st, t, pl)); hs = min(range(1, 5), key=lambda j: lu(side * j)); fs = min(range(1, 5), key=lambda j: lu(-side * j))
    near = np.abs(t - top) <= 0.0075 * W; own = SR[near].max(axis=0); off = (np.abs(t - top) >= 0.030 * W) & (np.abs(t - top) <= 0.050 * W); cl = np.median(SR[off])
    q = np.percentile(own, [10, 50, 90])
    print('  %-34s %3d px | top %.2f, red less blue %+3.0f | hem side least %.2f at %.3f W off | far side least %.2f at %.3f W off | by columns: %+3.0f, %+3.0f, %+3.0f; the cloth %+3.0f' % (tag, SL.shape[1], lu(0) / cuff, np.interp(top, t, pr), lu(side * hs) / cuff, hs * 0.005, lu(-side * fs) / cuff, fs * 0.005, q[0], q[1], q[2], cl))
    DUMP.append(dict(tag=tag.strip(), W=W, cuff=cuff, side=side, t=[round(float(v), 2) for v in (t - top) * side], lu=[round(float(v), 4) for v in pl / cuff], rb=[round(float(v), 2) for v in pr], cloth=float(cl), px=int(SL.shape[1]), alu=[round(float(np.interp(top, t, SL[:, i])) / cuff, 3) for i in range(SL.shape[1])], arb=[round(float(np.interp(top, t, SR[:, i])), 1) for i in range(SR.shape[1])], amx=[round(float(v) / cuff, 3) for v in SL[near].max(axis=0)],
                     acl=[round(float(v) / cuff, 3) for v in np.median(SL[off], axis=0)], acr=[round(float(v), 1) for v in np.median(SR[off], axis=0)], arx=[round(float(v), 1) for v in own],
                     acf=[round(float(v) / cuff, 3) for v in np.median(SL[off & (side * (t - top) < 0)], axis=0)], acrf=[round(float(v), 1) for v in np.median(SR[off & (side * (t - top) < 0)], axis=0)],
                     lun=[round(float(v), 4) for v in np.median(SL / np.median(SL[off & (side * (t - top) < 0)], axis=0)[None, :], axis=1)],
                     rbn=[round(float(v), 4) for v in ndi.gaussian_filter1d(np.quantile((SR - np.median(SR[off & (side * (t - top) < 0)], axis=0)[None, :]) / np.median(SL[off & (side * (t - top) < 0)], axis=0)[None, :], 0.75, axis=1), 1.0)]))   # lun, rbn: the profile across with each column first set over its own cloth (away from the hem)   # the cloth beside the row and the row's reddest, column by column; acf, acrf: the cloth on the side away from the hem alone
    return top
import os
STRETCH = os.environ.get('ROW_OWN_STRETCH', 'middle')   # which third of each hem line, as thr_seg.py cuts it: first, middle or last
DUMP = []; rec = {}; cuffs = {}; seg = open(T + '/t_thr_seg_rows.txt').read().splitlines()
for i, l in enumerate(seg):
    if 'px of edge' in l and ', ' + STRETCH + ':' in l:
        name = l.split(':')[0]; cuffs[name] = float(re.search(r'cuff lum ([\d.]+)', l).group(1)); w = sorted(set(float(x) for x in re.findall(r'= ([\d.]+) W in', seg[i + 1]))); rb = [float(x) for x in seg[i + 2].split()[1:]]
        rec[name] = sorted(set(max(range(max(0, round(r / 0.005) - 1), min(len(rb), round(r / 0.005) + 2)), key=lambda j: rb[j]) * 0.005 for r in ((min(w), max(w)) if w else ())))
def middle(p):
    k = len(p); m = max(3, (k + 2) // 3); a = {'first': 0, 'middle': (k - m) // 2, 'last': k - m}[STRETCH]; return np.array([[float(v) for v in q.split(',')] for q in p[a:a + m]])
jobs = []; src = {'H3': '/tmp/appr/H3.png', 'H4': '/tmp/appr/H4.png', 'H5': '/tmp/appr/H5.png'}
for l in open('/tmp/wp/hem2/hem_places.txt'):
    if l.startswith('#') or l.startswith('ours') or '|' not in l: continue
    name, _, w, pts = l.strip().split('|'); jobs.append((src[name[:2]], name + ', ' + STRETCH, middle(pts.split(';')), float(w.split()[1]), None, None))
Rr = '1603,1228.0;1630,1207.0;1657,1195.0;1684,1181.0;1712,1177.0;1739,1178.0;1766,1178.0;1793,1186.5'; Lh = '923,1188.0;950,1173.5;978,1167.0;1005,1169.0;1033,1179.5;1060,1188.0;1088,1204.0;1115,1229.5'
FRAME = os.environ.get('ROW_OWN_FRAME')   # 400, 833 or 1500: the right cuff on rough alone, on prjf.sh's still and corners of that frame; the hem's points are
OPD = lambda tier: '%s/op_%s%s' % (T, tier, '' if FRAME in (None, '400') else '_' + FRAME)   # frame 400's, each moved as the hem ring's nearest corner moves
if FRAME:
    C4 = json.load(open(T + '/op_rough/corners.json'))['meshes']; CF = json.load(open(OPD('rough') + '/corners.json'))['meshes']; kk = [k for k in C4 if 'right' in k][0]; a4, aF = np.array(C4[kk]['rows']), np.array(CF[kk]['rows'])
    hr = np.where(np.abs(((0.9798 - a4[:, 2]) / 0.67).round(4) - 0.1920) < 0.00015)[0]; pts = np.array([[float(v) for v in q.split(',')] for q in Rr.split(';')])
    near = [hr[np.argmin(np.hypot(a4[hr, 3] - q[0], a4[hr, 4] - q[1]))] for q in pts]; pts = pts + aF[near, 3:5] - a4[near, 3:5]; pts = pts[np.argsort(pts[:, 0])]
    print('frame %s: the hem\'s 8 points moved by %.1f to %.1f px from their place at 400' % (FRAME, np.hypot(*(aF[near, 3:5] - a4[near, 3:5]).T).min(), np.hypot(*(aF[near, 3:5] - a4[near, 3:5]).T).max()))
    jobs = [(OPD('rough') + '/before.png', 'ours rough %s right, %s' % (FRAME, STRETCH), middle(['%r,%r' % (float(q[0]), float(q[1])) for q in pts]), 225.0, 'rough', 'right')]
for tier in (() if FRAME else ('rough', 'film')):
    for sd, p in (('left', Lh), ('right', Rr)): jobs.append(((sys.argv[1] % tier) if len(sys.argv) > 1 else '%s/of_%s/as_it_stands.png' % (T, tier), 'ours %s 400 %s, %s' % (tier, sd, STRETCH), middle(p.split(';')), 225.0, tier, sd))
for f, name, P, W, tier, sd in jobs:
    n0 = len(DUMP); L, RB = load(f); cuff = cuffs.get(name, float('nan')); print('%s (cuff luma %.1f as recorded)' % (name, cuff)); t, mk = hem_walk(L, P, W); SL, SR = mk(L), mk(RB)
    for r in rec.get(name, []):
        say('control at the recorded %.3f W' % r, t, SL, SR, -r * W, W, cuff, +1, True); tp = say('the same at its top to 0.5 px', t, SL, SR, -r * W, W, cuff, +1)
        print('     the top lies %.1f px from the recorded step' % abs(tp + r * W))
    for d in DUMP[n0:]: d['name'] = name; d['gap_px'] = abs(rec[name][-1] - rec[name][0]) * W if len(rec.get(name, [])) > 1 else float('nan')
    if tier is None: continue
    n1 = len(DUMP); mids = []
    cuff = float(np.median(np.median(SL, axis=1)[(t <= -0.06 * W) & (t >= -0.18 * W)]))   # ours: the cuff's luma of the still read (the recorded one for the control above)
    C = json.load(open(OPD(tier) + '/corners.json'))['meshes']; D = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier)); key = [k for k in C if sd in k][0]
    R = np.array(C[key]['rows']); m = D[key]; s = np.ones(len(R), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
    U = R[:, 1]; vs = (1 - R[:, 2]) if tier == 'film' else (0.9798 - R[:, 2]) / 0.67; vr = vs.round(4); xy = R[:, 3:5]; fac = R[:, 6]
    def ring(v):
        q = np.where(s & (np.abs(vr - v) < 0.00015))[0]; q = q[np.argsort(U[q])]; return q[np.concatenate(([True], np.diff(U[q]) > 1e-4))]
    vv = sorted(v for v in np.unique(vr[s]) if len(ring(v)) >= 20 and 0.09 < v < 0.21); hem = xy[ring(0.1920)]
    for v in (0.1708, 0.1451):
        va = min(x for x in vv if x >= v and x <= 0.1861); vb = max(x for x in vv if x < v); qa, qb = ring(va), ring(vb); a = (va - v) / (va - vb)
        ln = np.array([(1 - a) * xy[i] + a * xy[qb[np.argmin(np.abs(U[qb] - U[i]))]] for i in qa if fac[i] >= 0.60]); ln = ln[np.argsort(ln[:, 0])]
        ln = ln[(ln[:, 0] >= P[0, 0] - 14) & (ln[:, 0] <= P[-1, 0] + 14)] if len(ln) else ln
        if len(ln) < 2 or np.linalg.norm(np.diff(ln, axis=0), axis=1).sum() < 4: print('  own line at v %.4f: %d ring points under this stretch face the eye by 0.60 or more: not read' % (v, len(ln))); continue
        x, y, nx, ny = path(ln); keep = (x >= P[0, 0]) & (x <= P[-1, 0]); x, y, nx, ny = x[keep], y[keep], nx[keep], ny[keep]
        if len(x) < 12: print('  own line at v %.4f: %d px under this stretch face the eye by 0.60 or more: not read' % (v, len(x))); continue
        mid = len(x) // 2; mids.append((x[mid], y[mid], x, y)); h = hem[np.argmin(np.hypot(hem[:, 0] - x[mid], hem[:, 1] - y[mid]))]; side = 1 if (h[0] - x[mid]) * nx[mid] + (h[1] - y[mid]) * ny[mid] > 0 else -1
        t2 = np.arange(-0.08 * W, 0.08 * W + 0.25, 0.5); strip = lambda M: ndi.map_coordinates(M, [y[None, :] + t2[:, None] * ny[None, :], x[None, :] + t2[:, None] * nx[None, :]], order=1, mode='nearest')
        SL2, SR2 = strip(L), strip(RB); top = say('own line at v %.4f, as laid' % v, t2, SL2, SR2, 0.0, W, cuff, side)
        G = ndi.gaussian_filter1d(SR2, 1.0, axis=0); w = np.abs(t2 - top) <= 0.020 * W; raw = t2[np.where(w)[0][np.argmax(G[w], axis=0)]]; fit = smooth(raw)
        say('own line at v %.4f, slid' % v, t2, slid(SL2, t2, fit), slid(SR2, t2, fit), 0.0, W, cuff, side)
        print('     the still\'s top lies %+.1f px off the geometry\'s line on the median (to the hem\'s side is +); column by column it wanders %.1f px (standard) about its smoothed way, which itself runs %.1f px end to end' % (side * top, np.std(raw - fit), abs(fit[-1] - fit[0])))
    g = float(np.hypot(mids[1][2] - mids[0][0], mids[1][3] - mids[0][1]).min()) if len(mids) > 1 else float('nan')
    for d in DUMP[n1:]: d['name'] = name; d['gap_px'] = g
if os.environ.get('ROW_OWN_DUMP'): json.dump(DUMP, open(os.environ['ROW_OWN_DUMP'], 'w'))

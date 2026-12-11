#!/usr/bin/env python3
"""SCRATCH t2_held.py <glbio dir> <wr2 rough glb> <wk1 rough glb> <hold record.json> <wr2 hold still> <wk1 hold still> rough <piece npz> <695d329a hold still> <mode> [roads ...]
B6011 (5b): a reckoner HELD against a measured pair, by files and kept stills alone. No build, no make, no draw, no bar. Nothing is written.
THE PAIR: wr2's and wk1's hold stills of one run (they differ by one point's colour, 6728 times 2.1). The laying is t2_pit.py's as it lies.
THE MODEL, px by px and channel by channel, in a window of 72 px round the picture's left corner: a px is laid at 64 places (8 x 8); C is the sum over
its places on the piece of the file's colour there (weighed from the triangle's three points), over 64. The still's number v (of 255) is taken as
v ** (1 / g) = S + L * C, with S what the px holds that is not the piece. g is read from the pair on the px that lie whole on the piece
(g = log(v1 / v0) / log(C1 / C0)); its middle and spread are printed. L is read from the pair for every px whose C the pair changes; a px the pair
does not change takes L = v0 ** (1 / g) / C0 if it lies whole on the piece, else the middle L of its triangle's whole px (counted and printed).
So the model gives wk1 back as measured, by its making; that is said, and it is no test. Its test is g's spread alone. A road's px are the still's
numbers rounded as the still's are; Lum = 0.2126 R + 0.7152 G + 0.0722 B.
A ROAD: point:times[,point:times ...] on wr2's colours. PRINTED for each road, the four bars together, as they are worded:
 P  px of the piece (by the px's middle) in the row's box under Lum 40 (wr2 by this laying 19; wk1 2).
 R2 px that differ from 695d329a's kept still by more than Lum 8: outside the box (bar 30), in all (bar 60). (wr2 5 | 9; wk1 32 | 54.)
 R3 px farther than 60 px from the corner point whose C the road changes (bar 0).
 R9 (i) px outside the box under Lum 25 that are not so on 695d329a's still (bar 0); (ii) wall px (the piece, under Lum 40 on 695d329a's still) over 49.9 (bar 0).
MODES: 'where' prints the px that rise over Lum 8 on wk1 outside the box with their weights by point; 'roads r1 r2 ...' reckons each; 'scan p:from:to:step [p:from:to:step ...]'
walks the grid and prints every road with all four met, and the nearest misses."""
import sys, itertools, numpy as np
from PIL import Image
argv = sys.argv[:]; mode = argv[10]; rest = argv[11:]; sys.argv = argv[:9]
src = open('/tmp/l19/t2_pit.py').read(); cut = src.index('F = [File(sys.argv[2])'); ns = {'__name__': 'held'}; exec(compile(src[:cut], 't2_pit.py', 'exec'), ns)
File, nearest, glbio = ns['File'], ns['nearest'], ns['glbio']; f = File(argv[2])
def cols(p):
    g, b = glbio.load(p); c = glbio.read_draw(g, b, 'head')['attrs']['COLOR_0'].reshape(len(f.P0), -1).astype(float)[:, :3]; return c / (65535.0 if c.max() > 1.5 else 1.0)
c0, c1 = cols(argv[2]), cols(argv[3]); im = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float)
V0, V1, VB = im(argv[5]), im(argv[6]), im(argv[9]); LW = np.array([0.2126, 0.7152, 0.0722]); G = 8
cx, cy = f.S[f.ib, :2]; rx, ry = int(round(cx)), int(round(cy)); box = (rx - 3, ry - 1, rx + 6, ry + 4); RCH = 72; win = (rx - RCH, ry - RCH, rx + RCH, ry + RCH)
tb = nearest(f.S, f.T, f.allk, win, f.sign, G)[0][1]; H, W = tb.shape[0] // G, tb.shape[1] // G
piece_t = ~(f.part[f.T] == 0).all(1); SA, SB, SC = f.S[f.T[:, 0]], f.S[f.T[:, 1]], f.S[f.T[:, 2]]
area = (SB[:, 0] - SA[:, 0]) * (SC[:, 1] - SA[:, 1]) - (SB[:, 1] - SA[:, 1]) * (SC[:, 0] - SA[:, 0])
# per px: a dict point -> summed weight over its piece places / 64; its middle's triangle; how many of its places lie on the piece
PX = []
for j in range(H):
    for i in range(W):
        blk = tb[j * G:(j + 1) * G, i * G:(i + 1) * G]; wts = {}; n = 0
        for jj in range(G):
            for ii in range(G):
                t = int(blk[jj, ii])
                if t < 0 or not piece_t[t]: continue
                n += 1; X, Y = win[0] + i + (ii + .5) / G, win[1] + j + (jj + .5) / G; a, bb, c = SA[t], SB[t], SC[t]
                w0 = ((bb[0] - X) * (c[1] - Y) - (bb[1] - Y) * (c[0] - X)) / area[t]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[t]
                for q, w in zip(f.T[t], (w0, w1, 1 - w0 - w1)): wts[int(q)] = wts.get(int(q), 0.0) + w / 64.0
        if n == 0: continue
        tm = int(blk[G // 2, G // 2]); x, y = win[0] + i, win[1] + j
        PX.append(dict(x=x, y=y, n=n, w=wts, tm=tm, mid=bool(tm >= 0 and piece_t[tm]), v0=V0[y, x], v1=V1[y, x], vb=VB[y, x]))
C = lambda p, col, times=None: sum(w * col[q] * (times.get(q, 1.0) if times else 1.0) for q, w in p['w'].items())
for p in PX: p['C0'] = C(p, c0); p['C1'] = C(p, c1)
whole = [p for p in PX if p['n'] == 64]; gs = [[], [], []]
for p in whole:
    for ch in range(3):
        if p['C1'][ch] > 1.1 * p['C0'][ch] and p['v0'][ch] >= 8 and p['v1'][ch] > p['v0'][ch]: gs[ch].append(np.log(p['v1'][ch] / p['v0'][ch]) / np.log(p['C1'][ch] / p['C0'][ch]))
g = np.array([np.median(v) if v else np.nan for v in gs])
print('px with a place on the piece in the window: %d; whole on the piece: %d; the pair changes C on %d' % (len(PX), len(whole), sum(1 for p in PX if (p['C1'] > p['C0'] * (1 + 1e-9)).any())))
print('g from the pair, R, G, B: middle %s; tenth to ninth tenth %s; px used %s' % (' '.join('%.3f' % v for v in g), ' '.join('%.3f to %.3f' % (np.percentile(v, 10), np.percentile(v, 90)) if v else 'none' for v in gs), ' '.join(str(len(v)) for v in gs)))
gl = float(np.nanmedian(g)) if np.isnan(g).any() else None; g = np.where(np.isnan(g), np.nanmedian(g), g)
Lt = {}
for p in whole: Lt.setdefault(p['tm'], []).append(p['v0'] ** (1 / g) / np.maximum(p['C0'], 1e-12))
Lt = {t: np.median(np.array(v), axis=0) for t, v in Lt.items()}; Lall = np.median(np.array([v for v in Lt.values()]), axis=0); nfb = 0
for p in PX:
    d = p['C1'] - p['C0']
    if (d > 1e-9).all(): p['L'] = (p['v1'] ** (1 / g) - p['v0'] ** (1 / g)) / d; p['how'] = 'pair'
    elif p['n'] == 64: p['L'] = p['v0'] ** (1 / g) / np.maximum(p['C0'], 1e-12); p['how'] = 'whole'
    else: p['L'] = Lt.get(p['tm'], Lall); p['how'] = 'fallback'; nfb += 1
print('L by the pair on %d px, by a whole px\'s own number on %d, by its triangle\'s middle on %d (rim px the pair does not change)' % (sum(1 for p in PX if p['how'] == 'pair'), sum(1 for p in PX if p['how'] == 'whole'), nfb))
lum = lambda v: float(v @ LW); inbox = lambda p: box[0] <= p['x'] <= box[2] and box[1] <= p['y'] <= box[3]; far = lambda p: np.hypot(p['x'] + .5 - cx, p['y'] + .5 - cy) > 60
other = np.abs(V0 @ LW - VB @ LW) > 8; ys, xs = np.nonzero(other); pxset = {(p['x'], p['y']) for p in PX}
o_out = sum(1 for x, y in zip(xs, ys) if (x, y) not in pxset and not (box[0] <= x <= box[2] and box[1] <= y <= box[3])); o_in = sum(1 for x, y in zip(xs, ys) if (x, y) not in pxset and (box[0] <= x <= box[2] and box[1] <= y <= box[3]))
print('wr2\'s still against 695d329a\'s: px over Lum 8 that hold no place of the piece: outside the box %d, in it %d (these are carried into every road\'s R2)' % (o_out, o_in))
def reckon(times):
    r = dict(P=0, out=o_out, all=o_out + o_in, R3=0, i=0, ii=0, pl=[], most=0.0)
    for p in PX:
        Cn = C(p, c0, times); ch = np.abs(Cn - p['C0']).max() > 1e-12
        v = np.clip(np.round(np.clip(p['v0'] ** (1 / g) + p['L'] * (Cn - p['C0']), 0, None) ** g), 0, 255) if ch else p['v0']
        l = lum(v); lb = lum(p['vb']); ib = inbox(p)
        if ib and p['mid'] and l < 40: r['P'] += 1; r['pl'].append(l)
        if abs(l - lb) > 8: r['all'] += 1; r['out'] += 0 if ib else 1
        if ch and far(p): r['R3'] += 1
        if not ib and l < 25 and lb >= 25: r['i'] += 1
        if p['mid'] and lb < 40:
            r['most'] = max(r['most'], l)
            if l > 49.9: r['ii'] += 1
    r['met'] = r['P'] == 0 and r['out'] <= 30 and r['all'] <= 60 and r['R3'] == 0 and r['i'] == 0 and r['ii'] == 0; return r
say = lambda nm, r: print('%s: P %d left%s; R2 outside %d (30), in all %d (60); R3 %d; R9 (i) %d, (ii) %d (the wall\'s most %.1f): %s' % (nm, r['P'], (' at %.1f to %.1f' % (min(r['pl']), max(r['pl']))) if r['pl'] else '', r['out'], r['all'], r['R3'], r['i'], r['ii'], r['most'], 'ALL FOUR MET' if r['met'] else 'not all met'))
say('wr2 as it lies (no point changed)', reckon({})); say('wk1 given back (6728:2.1; by the model\'s making, no test)', reckon({6728: 2.1}))
if mode == 'where':
    pts = {}
    for p in PX:
        d = lum(p['v1']) - lum(p['v0'])
        if d > 8 and not inbox(p): print('   %d,%d rise %.1f (wr2 %.1f, 695d329a %.1f); places on the piece %d; weights %s' % (p['x'], p['y'], d, lum(p['v0']), lum(p['vb']), p['n'], ' '.join('%d:%.2f' % (q, w) for q, w in sorted(p['w'].items(), key=lambda kv: -kv[1]) if w >= 0.005)))
    for p in PX:
        if inbox(p) and p['mid']: print('   in the box %d,%d wr2 %.1f wk1 %.1f; places %d; weights %s' % (p['x'], p['y'], lum(p['v0']), lum(p['v1']), p['n'], ' '.join('%d:%.2f' % (q, w) for q, w in sorted(p['w'].items(), key=lambda kv: -kv[1]) if w >= 0.005)))
    for q in sorted({q for p in PX for q in p['w']}):
        n = sum(1 for p in PX if p['w'].get(q, 0) > 0.005)
        if n and any(abs(q - z) < 40 for z in (6728,)): pts[q] = n
    print('points near 6728 by number and the px that hold each: %s' % ' '.join('%d:%d(%.4f %.4f %.4f at px %.0f,%.0f)' % (q, n, *c0[q], *f.S[q, :2]) for q, n in pts.items()))
elif mode == 'roads':
    for rd in rest: say(rd, reckon({int(a.split(':')[0]): float(a.split(':')[1]) for a in rd.split(',')}))
elif mode == 'scan':
    axes = [(int(a.split(':')[0]), np.arange(float(a.split(':')[1]), float(a.split(':')[2]) + 1e-9, float(a.split(':')[3]))) for a in rest]; met = []; near = []
    for combo in itertools.product(*[ax[1] for ax in axes]):
        times = {ax[0]: float(v) for ax, v in zip(axes, combo)}; r = reckon(times); nm = ','.join('%d:%.2f' % kv for kv in times.items())
        miss = r['P'] + max(r['out'] - 30, 0) + max(r['all'] - 60, 0) + r['R3'] + r['i'] + r['ii']
        (met if r['met'] else near).append((miss, nm, r))
    print('scan %s: roads walked %d; with all four met %d' % (' '.join(rest), len(met) + len(near), len(met)))
    for _, nm, r in met[:12]: say(nm, r)
    for _, nm, r in sorted(near, key=lambda z: z[0])[:8]: say('nearest miss ' + nm, r)

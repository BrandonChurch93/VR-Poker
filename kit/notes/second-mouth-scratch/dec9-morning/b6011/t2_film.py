#!/usr/bin/env python3
"""SCRATCH t2_film.py <glbio dir> <film glb> <film glb> <hold record.json> <hold still> <hold still> film <piece npz> [list]
B6011 (5c), NOT MET line 2 (the film hold pits): a read by files and a kept still. No build, no make, no draw, no bar. Nothing is written.
Its words and the bars it reckons against were pushed first (b6011/l2.words.txt). The laying is t2_pit.py's as it lies; a px is read at its middle.
PART 1, each corner: the pit px (the piece, under Lum 40, in the row's box) with triangle, kind (wall or band), points and weights, and the Lum each
lacks to 40; the pit's triangles' points with ring, turn and colour; the px outside the box on the pit's wall triangles and their Lum.
PART 2, the colour road with no cut, reckoned. The rule: Lum' = Lum x (C' / C) ** 0.51, C the px's colour from its triangle's points (the mean of the
three channels' ratios). 0.51 is rough's measured number (wk1 against wr2); for film it is my assumption. A colour stops at 1.0.
Roads: ALL (every point of the pit's wall triangles times one k, the least k that brings each wall pit px to 40); LEAST (the points' times raised 5 in
100 at a step on the heaviest point of the shortest pit px until each wall pit px stands at 40); each walked for the wall's px alone and for the
wall's and the band's px. PRINTED against the bars as pushed: B1 px left; B2 px outside the box that rise over Lum 8 (30) and in all (90); B3 px
farther than 60 px from both corner points that rise over Lum 8 (0); F9 (ii) wall px over the side's ceiling (54.4 left, 57.6 right)."""
import sys, numpy as np
from PIL import Image
argv = sys.argv[:]; LIST = len(argv) > 9; sys.argv = argv[:9]
src = open('/tmp/l19/t2_pit.py').read(); cut = src.index('F = [File(sys.argv[2])'); ns = {'__name__': 'film'}; exec(compile(src[:cut], 't2_pit.py', 'exec'), ns)
File, nearest, glbio = ns['File'], ns['nearest'], ns['glbio']; f = File(argv[2]); LW = np.array([0.2126, 0.7152, 0.0722]); Lum = np.asarray(Image.open(argv[5]).convert('RGB')).astype(float) @ LW
g, b = glbio.load(argv[2]); A = glbio.read_draw(g, b, 'head')['attrs']; col = A['COLOR_0'].reshape(len(f.P0), -1).astype(float)[:, :3]; col = col / (65535.0 if col.max() > 1.5 else 1.0)
z = np.load(argv[8], allow_pickle=True); n5 = np.flatnonzero(z['part'] == 5); p5 = np.flatnonzero(f.part == 5); ring = {int(p5[k]): float(z['ring'][n5[k]]) for k in range(len(n5))}; turn = {int(p5[k]): float(z['turn'][n5[k]]) for k in range(len(n5))}
pt = lambda q: '%d (%s, colour %.4f %.4f %.4f%s)' % (q, 'ring %.0f, turn %.2f' % (ring[q], turn[q]) if q in ring else 'no ring', *col[q], ', a copy' if f.copy[q] else '')
piece_t = ~(f.part[f.T] == 0).all(1); band_t = piece_t & f.copy[f.T].any(1); hol_t = np.array([('hollow' in f.what(int(t))) if piece_t[t] else False for t in range(len(f.T))])
SA, SB, SC = f.S[f.T[:, 0]], f.S[f.T[:, 1]], f.S[f.T[:, 2]]; area = (SB[:, 0] - SA[:, 0]) * (SC[:, 1] - SA[:, 1]) - (SB[:, 1] - SA[:, 1]) * (SC[:, 0] - SA[:, 0])
corners = {'right': (f.ia, -6, 3, 57.6), 'left': (f.ib, -3, 6, 54.4)}; cpx = {k: f.S[v[0], :2] for k, v in corners.items()}; E = 0.51
for side, (ip, dx0, dx1, ceil) in corners.items():
    cx, cy = f.S[ip, :2]; rx, ry = int(round(cx)), int(round(cy)); box = (rx + dx0, ry - 1, rx + dx1, ry + 4); RW = 100; win = (rx - RW, ry - RW, rx + RW, ry + RW)
    tb = nearest(f.S, f.T, f.allk, win, f.sign, 1)[0][1]; rows = []
    for j in range(tb.shape[0]):
        for i in range(tb.shape[1]):
            t = int(tb[j, i])
            if t < 0 or not piece_t[t]: continue
            x, y = win[0] + i, win[1] + j; X, Y = x + .5, y + .5; a, bb, c = SA[t], SB[t], SC[t]
            w0 = ((bb[0] - X) * (c[1] - Y) - (bb[1] - Y) * (c[0] - X)) / area[t]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[t]
            rows.append((x, y, t, np.array([w0, w1, 1 - w0 - w1]), float(Lum[y, x])))
    n = len(rows); X_ = np.array([r[0] for r in rows]); Y_ = np.array([r[1] for r in rows]); T_ = np.array([r[2] for r in rows]); W_ = np.array([r[3] for r in rows]); L_ = np.array([r[4] for r in rows])
    inb = (X_ >= box[0]) & (X_ <= box[2]) & (Y_ >= box[1]) & (Y_ <= box[3]); dist = np.hypot(X_ + .5 - cx, Y_ + .5 - cy); reach = dist <= 60
    far = np.ones(n, bool)
    for k, (qx, qy) in cpx.items(): far &= np.hypot(X_ + .5 - qx, Y_ + .5 - qy) > 60
    isband = band_t[T_]; pit = inb & (L_ < 40); pw = pit & ~isband; pb = pit & isband; wallpx = reach & hol_t[T_] & ~isband & (L_ < 40)
    print('\nTHE PICTURE\'S %s corner: point %d at px %.1f, %.1f; the box x %d to %d, y %d to %d. Pit px (the piece, under Lum 40, in the box): %d; on the wall %d (Lum %.1f to %.1f), on the band %d (Lum %s)' % (side.upper(), ip, cx, cy, box[0], box[2], box[1], box[3], pit.sum(), pw.sum(), L_[pw].min(), L_[pw].max(), pb.sum(), ('%.1f to %.1f' % (L_[pb].min(), L_[pb].max())) if pb.any() else 'none'))
    print('   the wall in reach on this still (the hollow, not the band, under Lum 40): %d px, Lum least %.1f, middle %.1f, most %.1f; the lack to 40 on the wall\'s pit px: %.1f to %.1f; on the band\'s: %s' % (wallpx.sum(), L_[wallpx].min(), np.median(L_[wallpx]), L_[wallpx].max(), 40 - L_[pw].max(), 40 - L_[pw].min(), ('%.1f to %.1f' % (40 - L_[pb].max(), 40 - L_[pb].min())) if pb.any() else 'none'))
    for kind, m in (('wall', pw), ('band', pb)):
        for t in sorted(set(T_[m].tolist())):
            s = m & (T_ == t); o = (T_ == t) & ~inb; pts = f.T[t]
            print('   %s triangle %d: pit px %d (Lum %.1f to %.1f; weights on its points %s); its px outside the box %d (under Lum 40: %d; Lum %s); points %s' % (kind, t, s.sum(), L_[s].min(), L_[s].max(), ' '.join('%.2f to %.2f' % (W_[s][:, q].min(), W_[s][:, q].max()) for q in range(3)), o.sum(), (o & (L_ < 40)).sum(), ('%.1f to %.1f' % (L_[o].min(), L_[o].max())) if o.any() else 'none', '; '.join(pt(int(q)) for q in pts)))
    if LIST:
        for r in np.flatnonzero(pit): print('      %d,%d Lum %.1f, lacks %.1f: %s triangle %d, weights %s' % (X_[r], Y_[r], L_[r], 40 - L_[r], 'band' if isband[r] else 'wall', T_[r], ' '.join('%d:%.2f' % (int(q), w) for q, w in zip(f.T[T_[r]], W_[r]))))
    P_ = f.T[T_]; C0 = (W_[:, :, None] * col[P_]).sum(1)
    def reck(times):
        tm = np.ones(len(f.P0)); 
        for q, v in times.items(): tm[q] = v
        C1 = (W_[:, :, None] * (col[P_] * tm[P_][:, :, None])).sum(1); r = (C1 / np.maximum(C0, 1e-12)).mean(1); return L_ * r ** E
    def say(nm, times, target):
        L1 = reck(times); rise = L1 - L_; over = rise > 8
        print('   %s: points changed %d (times %.2f to %.2f); B1 px left %d (wall %d, band %d); B2 outside the box %d (30), in all %d (90); B3 %d (0); F9 (ii) wall px over %.1f: %d; the greatest Lum on a wall px %.1f' % (nm, len(times), min(times.values()) if times else 1, max(times.values()) if times else 1, int((pit & (L1 < 40)).sum()), int((pw & (L1 < 40)).sum()), int((pb & (L1 < 40)).sum()), int((over & ~inb & reach).sum()), int((over & reach).sum()), int((over & far).sum()), ceil, int((wallpx & (L1 > ceil)).sum()), float(L1[wallpx].max())))
    cap = lambda q: 1.0 / max(col[q].max(), 1e-9)
    for nm, tgt in (('the wall\'s pit px alone', pw), ('the wall\'s and the band\'s pit px', pit)):
        pts = sorted({int(q) for t in set(T_[tgt].tolist()) for q in f.T[t]}); print('  FOR %s (%d px, %d points on their triangles):' % (nm, tgt.sum(), len(pts)))
        k = float(((40.0 / L_[tgt]) ** (1 / E)).max()); out = [q for q in pts if k > cap(q)]
        say('ALL times %.2f%s' % (k, '' if not out else ' (out of the colour\'s reach on %d points; stopped at 1.0 there)' % len(out)), {q: min(k, cap(q)) for q in pts}, tgt)
        times = {}; stuck = 0
        for it in range(4000):
            L1 = reck(times); short = np.flatnonzero(tgt & (L1 < 40))
            if not len(short): break
            r = short[np.argmin(L1[short])]; order = np.argsort(-W_[r]); done = False
            for o in order:
                q = int(P_[r][o])
                if W_[r][o] > 0.02 and times.get(q, 1.0) * 1.05 <= cap(q): times[q] = times.get(q, 1.0) * 1.05; done = True; break
            if not done: stuck = int(len(short)); break
        say('LEAST%s' % ('' if not stuck else ' (stopped: %d px out of the colour\'s reach)' % stuck), times, tgt)

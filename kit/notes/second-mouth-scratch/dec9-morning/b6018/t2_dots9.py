#!/usr/bin/env python3
"""SCRATCH t2_dots9.py <glbio dir> <rough glb> <records' file glb> <far_keep dir> <farlog.py print> <dots2.out>
Line 4, the far dots, rough. Words and bar pushed first: b6018/dots9.words.txt. Nothing is written; no make, no draw.
t2_dots8.py's second run (03f3cc08) with ONE change: the hidden triangle's plane and the owning skin triangle's plane are both read at the sample's
place turned over in x about the px's middle (what I read in the software GL's source for a sample's depth), not at the px's middle."""
import sys, io, json, contextlib, numpy as np
src = open('/tmp/l30/t2_dots5.py').read(); src = src[src.index('import sys, io, json'):src.index("names = {2: 'skin'")]
ns = {'__name__': 'dots8'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_dots5.py', 'exec'), ns)
P0, T, kind, FAR, part, px_of, dP, dotcol, argv = (ns[k] for k in ('P0', 'T', 'kind', 'FAR', 'part', 'px_of', 'dP', 'dotcol', 'argv')); nearest = ns['ns']['ns']['nearest']
CELLS = {'as written': [(1, 0), (3, 1), (0, 2), (2, 3)], 'y turned over': [(1, 3), (3, 2), (0, 1), (2, 0)]}  # (column, row) of the 4 x 4 places: .375 .125, .875 .375, .125 .625, .625 .875
def points_to(need):
    r, g, b = need
    if g > 200 and r < 200 and b < 200: return 'teeth_lower'
    if r > 200 and g > 200 and b > 200: return 'part 5'
    if r > 200 and b > 200 and g < 200: return 'part 4'
    if r > 200 and g < 200 and b < 200: return 'teeth_upper'
    return '?'
tot = {(w, 0.0): [0, 0, 0, 0] for w in CELLS}  # dots, dots foretold, foretold with the colour pointed to, foretold where no dot
for tick in sorted(px_of):
    F = FAR[tick]; J = json.load(open('%s/rough.pose.on.%d.json' % (argv[4], tick))); tn = [q['name'] for q in J['meshes'] if q['name'] in ('teeth_upper', 'teeth_lower')]
    S = F['px'](F['W'] + dP @ F['M'].T); dots = [(x, y) for w, x, y in px_of[tick] if w == 'dot']
    sets = [('head', S, T, kind)] + [(nm, St, It, np.zeros(len(It), int)) for nm, (St, It) in zip(tn, F['teeth'])]
    cand = []
    for lab, Sx, I, kd in sets:
        A, B, C = Sx[I[:, 0]], Sx[I[:, 1]], Sx[I[:, 2]]; ar = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
        for k in np.flatnonzero((((part[I] >= 1) & (part[I] <= 5)).any(1) if lab == 'head' else np.ones(len(I), bool)) & (ar * F['sign'] > 1e-12)): cand.append((lab, int(k), A[k], B[k], C[k], ar[k], ('part %d' % max(int(part[q]) for q in I[k])) if lab == 'head' else lab))
    allc = np.array([c[i][:2] for c in cand for i in (2, 3, 4)]); x0, y0 = np.floor(allc.min(0)).astype(int) - 2; x1, y1 = np.ceil(allc.max(0)).astype(int) + 2; box = (max(int(x0), 0), max(int(y0), 0), min(int(x1), 1279), min(int(y1), 719))  # SECOND RUN: the page alone
    o = nearest(S, T, kind, box, F['sign'], 4); zs = o[2][0]; tsg = o[2][1]; zn = np.full_like(zs, 1e9)
    for kk in (0, -1):
        if kk in o: zn = np.minimum(zn, o[kk][0])
    for nm, (St, It) in zip(tn, F['teeth']): zn = np.minimum(zn, nearest(St, It, np.zeros(len(It), int), box, F['sign'], 4)[0][0])
    plainc = (zs < 1e9) & (zs < zn); h, w = zs.shape[0] // 4, zs.shape[1] // 4
    print('tick %d: box x %d to %d, y %d to %d; triangles of the piece, of both parts and of the teeth that face the eye: %d; dots drawn %d' % (tick, box[0], box[2], box[1], box[3], len(cand), len(dots)))
    for way, cells, EPS in [(w_, c_, 0.0) for w_, c_ in CELLS.items()]:
        plain = np.ones((h, w), bool)
        for cx, cy in cells: plain &= plainc[cy::4, cx::4]
        fore = {}
        for lab, k, a, bb, c, ar, nm in cand:
            px0 = max(int(np.floor(min(a[0], bb[0], c[0]))), box[0]); px1 = min(int(np.floor(max(a[0], bb[0], c[0]))), box[2]); py0 = max(int(np.floor(min(a[1], bb[1], c[1]))), box[1]); py1 = min(int(np.floor(max(a[1], bb[1], c[1]))), box[3])
            if px1 < px0 or py1 < py0: continue
            X, Y = np.meshgrid(np.arange(px0, px1 + 1), np.arange(py0, py1 + 1)); Xm, Ym = X + .5, Y + .5
            def wts(Xq, Yq):
                w0 = ((bb[0] - Xq) * (c[1] - Yq) - (bb[1] - Yq) * (c[0] - Xq)) / ar; w1 = ((c[0] - Xq) * (a[1] - Yq) - (c[1] - Yq) * (a[0] - Xq)) / ar; return w0, w1, 1 - w0 - w1
            hh = (abs(ar) / np.linalg.norm(bb[:2] - c[:2]), abs(ar) / np.linalg.norm(c[:2] - a[:2]), abs(ar) / np.linalg.norm(a[:2] - bb[:2]))  # each corner's height over its far side, px
            for cx, cy in cells:
                s0, s1, s2 = wts(X + (cx + .5) / 4, Y + (cy + .5) / 4); ins = (s0 * hh[0] >= -EPS) & (s1 * hh[1] >= -EPS) & (s2 * hh[2] >= -EPS)
                if not ins.any(): continue
                zsk = zs[(Y - box[1]) * 4 + cy, (X - box[0]) * 4 + cx]; tsk = tsg[(Y - box[1]) * 4 + cy, (X - box[0]) * 4 + cx]
                mx, my = (3 - cx + .5) / 4, (cy + .5) / 4  # THE ONE CHANGE: the depth's place = the sample's place turned over in x
                m0, m1, m2 = wts(X + mx, Y + my); qmid = m0 / a[2] + m1 / bb[2] + m2 / c[2]
                for yy, xx in zip(*np.nonzero(ins & plain[Y - box[1], X - box[0]])):
                    sa, sb, sc = S[T[tsk[yy, xx]]]; sar = (sb[0] - sa[0]) * (sc[1] - sa[1]) - (sb[1] - sa[1]) * (sc[0] - sa[0]); Xq, Yq = X[yy, xx] + mx, Y[yy, xx] + my
                    u0 = ((sb[0] - Xq) * (sc[1] - Yq) - (sb[1] - Yq) * (sc[0] - Xq)) / sar; u1 = ((sc[0] - Xq) * (sa[1] - Yq) - (sc[1] - Yq) * (sa[0] - Xq)) / sar; qskin = u0 / sa[2] + u1 / sb[2] + (1 - u0 - u1) / sc[2]
                    if not qmid[yy, xx] > qskin: continue
                    qs = s0[yy, xx] / a[2] + s1[yy, xx] / bb[2] + s2[yy, xx] / c[2]
                    fore.setdefault((int(X[yy, xx]), int(Y[yy, xx])), []).append((lab, k, nm, (1 / qs - zsk[yy, xx]) * 1000, (cx + .5) / 4, (cy + .5) / 4))
        ds = set(dots); hitd = [d for d in dots if d in fore]; miss = [d for d in dots if d not in fore]; extra = sorted(p for p in fore if p not in ds)
        okc = 0
        print('   %ssamples %s: plain skin px in the box %d; foretold %d px; of the %d dots foretold %d, not foretold %d; foretold where no dot was drawn %d' % ('BESIDE, no bar, cover within 0.10 px: ' if EPS else '', way, int(plain.sum()), len(fore), len(dots), len(hitd), len(miss), len(extra)))
        for d in hitd:
            want = points_to(dotcol[(tick, d[0], d[1])][2]) if (tick, d[0], d[1]) in dotcol else '?'; same = all(f[2] == want for f in fore[d]); okc += 1 if same else 0
            print('      dot %d,%d foretold: %s; the dot\'s needed colour points to %s: %s' % (d[0], d[1], '; '.join('%s triangle %d (%s) at sample %.3f %.3f, %.1f mm behind the skin there' % (f[0], f[1], f[2], f[4], f[5], f[3]) for f in fore[d]), want, 'the same' if same else 'NOT the same'))
        if miss: print('      dots not foretold: %s' % ' '.join('%d,%d' % d for d in miss))
        if extra: print('      foretold where no dot was drawn (the first 24): %s' % '; '.join('%d,%d by %s %d (%s)' % (p[0], p[1], fore[p][0][0], fore[p][0][1], fore[p][0][2]) for p in extra[:24]))
        r = tot[(way, EPS)]; r[0] += len(dots); r[1] += len(hitd); r[2] += okc; r[3] += len(extra)
print('== THE COUNTS')
for (way, EPS), r in tot.items():
    print(('BESIDE, no bar, cover within 0.10 px: ' if EPS else '') + 'samples %s: dots foretold %d of %d (with the colour pointed to %d); foretold where no dot was drawn %d -> the bar (10 or more, 6 or fewer, each colour the same): %s' % (way, r[1], r[0], r[2], r[3], ('met' if (r[1] >= 10 and r[3] <= 6 and r[2] == r[1]) else 'NOT MET') if not EPS else 'no bar'))

#!/usr/bin/env python3
"""SCRATCH t2_dots14.py <glbio dir> <rough glb> <records' file glb> <far_keep dir> <farlog.py print> <dots2.out>
Line 4, the far dots, rough. Nothing is written; no make, no draw.
t2_dots9.py (bc3d9508) with ONE change: corners rounded to the source's 1/16 px grid, cover by the source's rule in whole numbers, planes on the rounded corners.
Words and bar first: b6018/dots13.words.txt.
t2_dots14.py = t2_dots13.py with ONE print added (THE JOIN, words ADDED in the same file): no bar."""
import sys, io, json, contextlib, numpy as np
src = open('/tmp/l30/t2_dots5.py').read(); src = src[src.index('import sys, io, json'):src.index("names = {2: 'skin'")]
ns = {'__name__': 'dots8'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_dots5.py', 'exec'), ns)
P0, T, kind, FAR, part, px_of, dP, dotcol, argv = (ns[k] for k in ('P0', 'T', 'kind', 'FAR', 'part', 'px_of', 'dP', 'dotcol', 'argv')); nearest = ns['ns']['ns']['nearest']
CELLS = {'as written': [(1, 0), (3, 1), (0, 2), (2, 3)], 'y turned over': [(1, 3), (3, 2), (0, 1), (2, 0)]}  # (column, row) of the 4 x 4 places: .375 .125, .875 .375, .125 .625, .625 .875
def cover(aI, bI, cI, Sx, Sy, flipped):
    """The source's rule in whole numbers of 1/16 px, still's axes: the rows of an edge run from its upper end to its lower end, the upper end in and the lower out
    (flipped: the still's lower end in, upper out); on a row the px from the left edge's x taken up to the right edge's x taken up: left in, right out."""
    span = np.zeros(Sx.shape, int); ge = np.zeros(Sx.shape, int)
    for (px_, py_), (qx_, qy_) in ((aI, bI), (bI, cI), (cI, aI)):
        if py_ == qy_: continue
        (lx, ly), (hx, hy) = ((px_, py_), (qx_, qy_)) if py_ < qy_ else ((qx_, qy_), (px_, py_)); dy = hy - ly; dx = hx - lx
        on = ((Sy > ly) & (Sy <= hy)) if flipped else ((Sy >= ly) & (Sy < hy)); num = lx * dy + (Sy - ly) * dx
        span += on; ge += on & (Sx * dy >= num)
    return (span == 2) & (ge == 1)
def plane(aI, bI, cI, w3, x, y):
    ar = (bI[0] - aI[0]) * (cI[1] - aI[1]) - (bI[1] - aI[1]) * (cI[0] - aI[0])
    if ar == 0: return None
    w0 = ((bI[0] - x) * (cI[1] - y) - (bI[1] - y) * (cI[0] - x)) / ar; w1 = ((cI[0] - x) * (aI[1] - y) - (cI[1] - y) * (aI[0] - x)) / ar
    return w0 / w3[0] + w1 / w3[1] + (1 - w0 - w1) / w3[2]
def points_to(need):
    r, g, b = need
    if g > 200 and r < 200 and b < 200: return 'teeth_lower'
    if r > 200 and g > 200 and b > 200: return 'part 5'
    if r > 200 and b > 200 and g < 200: return 'part 4'
    if r > 200 and g < 200 and b < 200: return 'teeth_upper'
    return '?'
join = {}
tot = {(w, 0.0): [0, 0, 0, 0] for w in CELLS}  # dots, dots foretold, foretold with the colour pointed to, foretold where no dot
for tick in sorted(px_of):
    F = FAR[tick]; J = json.load(open('%s/rough.pose.on.%d.json' % (argv[4], tick))); tn = [q['name'] for q in J['meshes'] if q['name'] in ('teeth_upper', 'teeth_lower')]
    S = F['px'](F['W'] + dP @ F['M'].T); dots = [(x, y) for w, x, y in px_of[tick] if w == 'dot']
    sets = [('head', S, T, kind)] + [(nm, St, It, np.zeros(len(It), int)) for nm, (St, It) in zip(tn, F['teeth'])]
    cand = []
    for lab, Sx, I, kd in sets:
        A, B, C = Sx[I[:, 0]], Sx[I[:, 1]], Sx[I[:, 2]]; ar = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
        for k in np.flatnonzero((((part[I] >= 1) & (part[I] <= 5)).any(1) if lab == 'head' else np.ones(len(I), bool))): cand.append((lab, int(k), A[k], B[k], C[k], ar[k], ('part %d' % max(int(part[q]) for q in I[k])) if lab == 'head' else lab))
    allc = np.array([c[i][:2] for c in cand for i in (2, 3, 4)]); x0, y0 = np.floor(allc.min(0)).astype(int) - 2; x1, y1 = np.ceil(allc.max(0)).astype(int) + 2; box = (max(int(x0), 0), max(int(y0), 0), min(int(x1), 1279), min(int(y1), 719))  # SECOND RUN: the page alone
    o = nearest(S, T, kind, box, F['sign'], 4); zs = o[2][0]; tsg = o[2][1]; zn = np.full_like(zs, 1e9)
    for kk in (0, -1):
        if kk in o: zn = np.minimum(zn, o[kk][0])
    for nm, (St, It) in zip(tn, F['teeth']): zn = np.minimum(zn, nearest(St, It, np.zeros(len(It), int), box, F['sign'], 4)[0][0])
    plainc = (zs < 1e9) & (zs < zn); h, w = zs.shape[0] // 4, zs.shape[1] // 4
    print('tick %d: box x %d to %d, y %d to %d; triangles of the piece, of both parts and of the teeth, facing or not: %d; dots drawn %d' % (tick, box[0], box[2], box[1], box[3], len(cand), len(dots)))
    for way, cells, EPS in [(w_, c_, 0.0) for w_, c_ in CELLS.items()]:
        plain = np.ones((h, w), bool)
        for cx, cy in cells: plain &= plainc[cy::4, cx::4]
        fore = {}; flat = turned = noskin = 0
        grid = (lambda v: (int(np.rint(16 * v[0] - 8)) + 8, int(np.rint(16 * v[1] - 8)) + 8)) if way == 'as written' else (lambda v: (int(np.rint(16 * v[0] - 8)) + 8, 11520 - (int(np.rint(16 * (720 - v[1]) - 8)) + 8)))
        for lab, k, a, bb, c, ar, nm in cand:
            aI, bI, cI = (grid(v) for v in (a, bb, c)); arI = int((bI[0] - aI[0]) * (cI[1] - aI[1]) - (bI[1] - aI[1]) * (cI[0] - aI[0]))
            if arI == 0: flat += 1; continue
            if arI * F['sign'] < 0: turned += 1; continue
            px0 = max(int(min(aI[0], bI[0], cI[0]) // 16) - 1, box[0]); px1 = min(int(max(aI[0], bI[0], cI[0]) // 16) + 1, box[2]); py0 = max(int(min(aI[1], bI[1], cI[1]) // 16) - 1, box[1]); py1 = min(int(max(aI[1], bI[1], cI[1]) // 16) + 1, box[3])
            if px1 < px0 or py1 < py0: continue
            X, Y = np.meshgrid(np.arange(px0, px1 + 1, dtype=np.int64), np.arange(py0, py1 + 1, dtype=np.int64))
            for cx, cy in cells:
                SxI, SyI = 16 * X + 4 * cx + 2, 16 * Y + 4 * cy + 2; ins = cover(aI, bI, cI, SxI, SyI, way == 'y turned over')
                if not ins.any(): continue
                zsk = zs[(Y - box[1]) * 4 + cy, (X - box[0]) * 4 + cx]; tsk = tsg[(Y - box[1]) * 4 + cy, (X - box[0]) * 4 + cx]
                MxI = 16 * X + 4 * (3 - cx) + 2  # dots9's change kept: the depth's place = the sample's place turned over in x
                for yy, xx in zip(*np.nonzero(ins & plain[Y - box[1], X - box[0]])):
                    qmid = plane(aI, bI, cI, (a[2], bb[2], c[2]), MxI[yy, xx], SyI[yy, xx]); sa, sb, sc = S[T[tsk[yy, xx]]]; qskin = plane(grid(sa), grid(sb), grid(sc), (sa[2], sb[2], sc[2]), MxI[yy, xx], SyI[yy, xx])
                    if qskin is None: noskin += 1; continue
                    if not qmid > qskin: continue
                    qs = plane(aI, bI, cI, (a[2], bb[2], c[2]), SxI[yy, xx], SyI[yy, xx])
                    fore.setdefault((int(X[yy, xx]), int(Y[yy, xx])), []).append((lab, k, nm, (1 / qs - zsk[yy, xx]) * 1000, (cx + .5) / 4, (cy + .5) / 4))
        print('      rounded: %d of the %d triangles have no area on the grid, %d turn from the eye; skin planes of no area %d' % (flat, len(cand), turned, noskin))
        ds = set(dots); hitd = [d for d in dots if d in fore]; miss = [d for d in dots if d not in fore]; extra = sorted(p for p in fore if p not in ds)
        okc = 0
        print('   %ssamples %s: plain skin px in the box %d; foretold %d px; of the %d dots foretold %d, not foretold %d; foretold where no dot was drawn %d' % ('BESIDE, no bar, cover within 0.10 px: ' if EPS else '', way, int(plain.sum()), len(fore), len(dots), len(hitd), len(miss), len(extra)))
        for d in hitd:
            want = points_to(dotcol[(tick, d[0], d[1])][2]) if (tick, d[0], d[1]) in dotcol else '?'; same = all(f[2] == want for f in fore[d]); okc += 1 if same else 0
            print('      dot %d,%d foretold: %s; the dot\'s needed colour points to %s: %s' % (d[0], d[1], '; '.join('%s triangle %d (%s) at sample %.3f %.3f, %.1f mm behind the skin there' % (f[0], f[1], f[2], f[4], f[5], f[3]) for f in fore[d]), want, 'the same' if same else 'NOT the same'))
        if miss: print('      dots not foretold: %s' % ' '.join('%d,%d' % d for d in miss))
        if extra: print('      foretold where no dot was drawn (the first 24): %s' % '; '.join('%d,%d by %s %d (%s)' % (p[0], p[1], fore[p][0][0], fore[p][0][1], fore[p][0][2]) for p in extra[:24]))
        rec = set((int(q[0]), int(q[1])) for q in J['px']); ein = [p for p in extra if p in rec]; eout = [p for p in extra if p not in rec]
        recplain = sorted(p for p in rec if box[0] <= p[0] <= box[2] and box[1] <= p[1] <= box[3] and plain[p[1] - box[1], p[0] - box[0]]); rf = [p for p in recplain if p in fore]; rn = [p for p in recplain if p not in fore]
        print('      THE JOIN (a): of the %d px foretold where no dot was drawn, IN the still\'s list of px where the piece shows %d: %s; NOT in it %d: %s' % (len(extra), len(ein), ' '.join('%d,%d' % p for p in ein) or 'none', len(eout), ' '.join('%d,%d' % p for p in eout) or 'none'))
        print('      THE JOIN (b): the still\'s list holds %d px; %d of them the files call plain skin at all four samples; foretold %d of those; not foretold %d: %s' % (len(rec), len(recplain), len(rf), len(rn), ' '.join('%d,%d' % p for p in rn[:40]) or 'none'))
        jt = join.setdefault(way, [0, 0, 0, 0, 0]); jt[0] += len(extra); jt[1] += len(ein); jt[2] += len(recplain); jt[3] += len(rf); jt[4] += len(rn)
        r = tot[(way, EPS)]; r[0] += len(dots); r[1] += len(hitd); r[2] += okc; r[3] += len(extra)
print('== THE COUNTS')
for (way, EPS), r in tot.items():
    print(('BESIDE, no bar, cover within 0.10 px: ' if EPS else '') + 'samples %s: dots foretold %d of %d (with the colour pointed to %d); foretold where no dot was drawn %d -> the bar (10 or more, 6 or fewer, each colour the same): %s' % (way, r[1], r[0], r[2], r[3], ('met' if (r[1] >= 10 and r[3] <= 6 and r[2] == r[1]) else 'NOT MET') if not EPS else 'no bar'))
print('== THE JOIN, no bar')
for way, jt in join.items(): print('samples %s: px foretold where no dot was drawn %d, of them in the still\'s list %d, not in it %d; the list\'s px on plain skin by the files %d, foretold %d, not foretold %d' % (way, jt[0], jt[1], jt[0] - jt[1], jt[2], jt[3], jt[4]))

#!/usr/bin/env python3
"""SCRATCH t2_twin28.py <glbio dir> <rough glb> <records' file glb> <far_keep dir> <farlog.py print> <dots2.out>
Line 4: every sample of the box against every covering triangle on the source's grid; the read's list against the still's list. t2_rule25.py with ONE thing added, named: twin28 (words first: b6025/twin28.words.txt), the triangles named at the twin's samples and whether they hold row 6714; before it twin26, the samples at which the two reads name another triangle, by kind (words first: b6025/twin26.words.txt). Before it, t2_dots24.py with ONE thing added, named: the far-dots file's first rule laid on each list (scipy's label, fill and grow, 4-joined). Words first: b6025/rule25.words.txt. A print, no bar; the tool's own THE BAR lines are dots17's. Nothing is written; no make, no draw."""
import sys, io, json, contextlib, numpy as np
src = open('/tmp/l30/t2_dots5.py').read(); src = src[src.index('import sys, io, json'):src.index("names = {2: 'skin'")]
ns = {'__name__': 'dots17'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_dots5.py', 'exec'), ns)
P0, T, FAR, part, dP, dotcol, argv = (ns[k] for k in ('P0', 'T', 'FAR', 'part', 'dP', 'dotcol', 'argv'))
s13 = open('/tmp/l30/t2_dots13.py').read(); exec(s13[s13.index('def cover('):s13.index('tot = {(w, 0.0)')], globals())  # cover, plane, points_to, as pushed
part = np.asarray(part).astype(int); pt = part[T]; ALLSKIN = (pt == 0).all(1); PIECE = ((pt >= 1) & (pt <= 5)).any(1)
WAYS = {'as written': ([(1, 0), (3, 1), (0, 2), (2, 3)], False), 'y turned over': ([(1, 3), (3, 2), (0, 1), (2, 0)], True)}
def snap(S, flipped):
    gx = np.rint(16 * S[:, 0] - 8).astype(np.int64) + 8; gy = (np.rint(16 * S[:, 1] - 8).astype(np.int64) + 8) if not flipped else 11520 - (np.rint(16 * (720 - S[:, 1]) - 8).astype(np.int64) + 8)
    return gx, gy
def first_rule(P, Wd=1280, Ht=720):
    """The far-dots file's first rule, its lines 250 to 278 at bcbbbe7c, on a set of px: the largest 4-joined piece, its holes filled (what the
    picture's edge cannot reach round it), grown 2 px by 4-joined steps; returns the px of the set outside that opening."""
    from scipy import ndimage
    flat = np.zeros((Ht, Wd), bool)
    for x, y in P: flat[y, x] = True
    lab, n = ndimage.label(flat)
    if n == 0: return []
    sizes = ndimage.sum(flat, lab, range(1, n + 1)); big = lab == (1 + int(np.argmax(sizes)))
    op = ndimage.binary_fill_holes(big); op = ndimage.binary_dilation(op, iterations=2)
    ys, xs = np.nonzero(flat & ~op); return sorted(zip(xs.tolist(), ys.tolist()))
def pieces4(P):
    """the sizes of the 4-joined pieces of a set of px, largest first"""
    left = set(P); out = []
    while left:
        st = [left.pop()]; n = 0
        while st:
            x, y = st.pop(); n += 1
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if q in left: left.remove(q); st.append(q)
        out.append(n)
    return sorted(out, reverse=True) or [0]
tot = {}
for tick in sorted(FAR):
    F = FAR[tick]; J = json.load(open('%s/rough.pose.on.%d.json' % (argv[4], tick))); S = F['px'](F['W'] + dP @ F['M'].T)
    tn = [q['name'] for q in J['meshes'] if q['name'] in ('teeth_upper', 'teeth_lower')]; rec = set((int(q[0]), int(q[1])) for q in J['px']); dots = [(int(q[0]), int(q[1])) for q in J['dots']]
    for way, (cells, flipped) in WAYS.items():
        tris = []  # (corner ints 3 x 2, w3, piece?, label)
        for lab, Sv, I, alls, pc in [('head', S, T, ALLSKIN, PIECE)] + [(nm, St, It, np.zeros(len(It), bool), np.ones(len(It), bool)) for nm, (St, It) in zip(tn, F['teeth'])]:
            gx, gy = snap(Sv, flipped); X3, Y3 = gx[I], gy[I]; ar = (X3[:, 1] - X3[:, 0]) * (Y3[:, 2] - Y3[:, 0]) - (Y3[:, 1] - Y3[:, 0]) * (X3[:, 2] - X3[:, 0])
            use = (ar != 0) & ((ar * F['sign'] > 0) | alls)
            for k in np.flatnonzero(use): tris.append(((int(X3[k, 0]), int(Y3[k, 0])), (int(X3[k, 1]), int(Y3[k, 1])), (int(X3[k, 2]), int(Y3[k, 2])), (Sv[I[k, 0], 2], Sv[I[k, 1], 2], Sv[I[k, 2], 2]), bool(pc[k]), (lab if lab != 'head' else 'part %d' % int(part[I[k]].max())), lab, int(k)))
        pcs = [t for t in tris if t[4]]; xs = [c[0] for t in pcs for c in t[:3]]; ys = [c[1] for t in pcs for c in t[:3]]
        box = (max(min(xs) // 16 - 2, 0), max(min(ys) // 16 - 2, 0), min(max(xs) // 16 + 2, 1279), min(max(ys) // 16 + 2, 719)); w, h = box[2] - box[0] + 1, box[3] - box[1] + 1
        best = {r: np.full((4, h, w), -1.0) for r in ('turned', 'true')}; win = {r: np.full((4, h, w), -1, int) for r in ('turned', 'true')}
        for ti, (aI, bI, cI, w3, pc, name, lab, k) in enumerate(tris):
            px0 = max(min(aI[0], bI[0], cI[0]) // 16 - 1, box[0]); px1 = min(max(aI[0], bI[0], cI[0]) // 16 + 1, box[2]); py0 = max(min(aI[1], bI[1], cI[1]) // 16 - 1, box[1]); py1 = min(max(aI[1], bI[1], cI[1]) // 16 + 1, box[3])
            if px1 < px0 or py1 < py0: continue
            X, Y = np.meshgrid(np.arange(px0, px1 + 1, dtype=np.int64), np.arange(py0, py1 + 1, dtype=np.int64))
            for ci, (cx, cy) in enumerate(cells):
                Sx, Sy = 16 * X + 4 * cx + 2, 16 * Y + 4 * cy + 2; ins = cover(aI, bI, cI, Sx, Sy, flipped)
                if not ins.any(): continue
                yy, xx = np.nonzero(ins); gy_, gx_ = Y[yy, xx] - box[1], X[yy, xx] - box[0]
                for r, q in (('true', plane(aI, bI, cI, w3, Sx[yy, xx], Sy[yy, xx])), ('turned', plane(aI, bI, cI, w3, 16 * X[yy, xx] + 4 * (3 - cx) + 2, Sy[yy, xx]))):
                    b = best[r][ci]; up = q > b[gy_, gx_]; b[gy_[up], gx_[up]] = q[up]; win[r][ci][gy_[up], gx_[up]] = ti
        if flipped:
            cls = np.array([(2 if t[6] != 'head' else 1) if t[4] else 0 for t in tris] + [3]); kn = ['skin', 'the piece', 'teeth', 'nothing']
            ca, cb = cls[win['true']], cls[win['turned']]; dif = win['true'] != win['turned']; inl = lambda c: ((c == 1) | (c == 2)).any(0)
            pl = lambda m: ' '.join('%d,%d' % (int(x) + box[0], int(y) + box[1]) for y, x in list(zip(*np.nonzero(m)))[:30])
            print('   twin26, tick %d: samples in the box %d; the two reads name another triangle at %d samples on %d px' % (tick, dif.size, int(dif.sum()), int(dif.any(0).sum())))
            for i in range(4):
                for j in range(4):
                    m = (ca == i) & (cb == j)
                    if i != j and m.any(): print('      twin26: truly %s, by the turned read %s: %d samples on %d px (the first 30): %s' % (kn[i], kn[j], int(m.sum()), int(m.any(0).sum()), pl(m.any(0))))
            tw = ((ca == 1) | (ca == 2)) & (cb == 0)
            for ci, y, x in zip(*np.nonzero(tw)):
                ta, tb = tris[win['true'][ci, y, x]], tris[win['turned'][ci, y, x]]; ra = T[ta[7]].tolist() if ta[6] == 'head' else []; rb = T[tb[7]].tolist() if tb[6] == 'head' else []
                print('      twin28: %d,%d sample %d: truly %s %d (%s; rows %s; holds row 6714: %s); drawn %s %d (%s; rows %s; holds row 6714: %s)' % (int(x) + box[0], int(y) + box[1], ci, ta[6], ta[7], ta[5], ra, 6714 in ra, tb[6], tb[7], tb[5], rb, 6714 in rb))
            whole = inl(ca) & ~inl(cb); wp = [(int(x) + box[0], int(y) + box[1]) for y, x in zip(*np.nonzero(whole))]
            print('      twin26: px the true read holds and the turned read leaves out whole: %d (%s); of them in the still\'s list %d' % (len(wp), ' '.join('%d,%d' % p for p in wp) or 'none', sum(1 for p in wp if p in rec)))
        ispc = np.array([t[4] for t in tris] + [False]); recbox = set(p for p in rec if box[0] <= p[0] <= box[2] and box[1] <= p[1] <= box[3])
        print('tick %d, samples %s: box x %d to %d, y %d to %d; triangles drawn on the grid %d, of the piece %d; the still\'s list %d px, %d of them outside the box; dots %d' % (tick, way, box[0], box[2], box[1], box[3], len(tris), len(pcs), len(rec), len(rec) - len(recbox), len(dots)))
        for r in ('turned', 'true'):
            takes = ispc[win[r]]; lst = takes.any(0); mine = set((int(x) + box[0], int(y) + box[1]) for y, x in zip(*np.nonzero(lst)))
            both = mine & recbox; only_m = sorted(mine - recbox); only_s = sorted(recbox - mine); dn = [d for d in dots if d in mine]; okc = 0; said = []
            for d in dn:
                wi = [win[r][ci][d[1] - box[1], d[0] - box[0]] for ci in range(4)]; nm = sorted(set(tris[i][5] for i in wi if i >= 0 and tris[i][4])); want = points_to(dotcol[(tick, d[0], d[1])][2]) if (tick, d[0], d[1]) in dotcol else '?'
                same = (nm == [want]); okc += 1 if same else 0; said.append('%d,%d by %s at %d sample%s (%s), needed %s: %s' % (d[0], d[1], ' and '.join(nm), int(takes[:, d[1] - box[1], d[0] - box[0]].sum()), '' if takes[:, d[1] - box[1], d[0] - box[0]].sum() == 1 else 's', '; '.join('%s %d' % (tris[i][6], tris[i][7]) for i in sorted(set(wi)) if i >= 0 and tris[i][4]), want, 'the same' if same else 'NOT the same'))
            print('      rule25, the far-dots file\'s first rule (largest piece, holes filled, grown 2 px): px of the read\'s list outside that opening %d (%s); of the still\'s list %d (%s)' % ((lambda q: (len(q), ' '.join('%d,%d' % p for p in q) or 'none'))(first_rule(mine)) + (lambda q: (len(q), ' '.join('%d,%d' % p for p in q) or 'none'))(first_rule(recbox))))
            print('      dots24, 4-joined pieces (the far-dots file\'s first rule: the largest is the opening): the read\'s list %s, off the largest %d px; the still\'s list in the box %s, off the largest %d px' % ((lambda q: (', '.join(map(str, q[:9])), sum(q[1:])))(pieces4(mine)) + (lambda q: (', '.join(map(str, q[:9])), sum(q[1:])))(pieces4(recbox))))
            print('   THE %s READ: its list %d px; in both lists %d; in the read alone %d; in the still alone %d; dots in the read\'s list %d of %d (the part the same at %d)' % (r.upper(), len(mine), len(both), len(only_m), len(only_s), len(dn), len(dots), okc))
            if said: print('      dots: ' + ' | '.join(said))
            if [d for d in dots if d not in mine]: print('      dots not in the read\'s list: %s' % ' '.join('%d,%d' % d for d in dots if d not in mine))
            if only_m: print('      in the read alone (the first 40): %s' % ' '.join('%d,%d' % p for p in only_m[:40]))
            if only_s: print('      in the still alone (the first 40): %s' % ' '.join('%d,%d' % p for p in only_s[:40]))
            v = tot.setdefault((way, r), [0, 0, 0, 0, 0, 0, 0]); v[0] += len(mine); v[1] += len(both); v[2] += len(only_m); v[3] += len(only_s); v[4] += len(dn); v[5] += okc; v[6] += len(dots)
print('== THE COUNTS, four ticks')
for (way, r), v in tot.items(): print('samples %s, the %s read: list %d px; in both %d; in the read alone %d; in the still alone %d; the two lists differ at %d px; dots in the list %d of %d (the part the same at %d)' % (way, r, v[0], v[1], v[2], v[3], v[2] + v[3], v[4], v[6], v[5]))
for way in WAYS:
    a, b = tot[(way, 'turned')], tot[(way, 'true')]; ok = (a[4] >= 10 and a[5] == a[4], a[2] + a[3] <= 6, b[4] <= 3)
    print('THE BAR, samples %s: (1) 10 or more dots, each part the same: %s (%d, %d); (2) the lists differ at 6 px or fewer: %s (%d); (3) the true read holds 3 dots or fewer: %s (%d) -> %s' % (way, 'met' if ok[0] else 'NOT MET', a[4], a[5], 'met' if ok[1] else 'NOT MET', a[2] + a[3], 'met' if ok[2] else 'NOT MET', b[4], 'HOLDS ON THIS READ' if all(ok) else 'DOES NOT HOLD'))

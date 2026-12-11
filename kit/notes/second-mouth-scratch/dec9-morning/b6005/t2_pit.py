#!/usr/bin/env python3
"""SCRATCH t2_pit.py <glbio dir> <base head glb> <closed part's glb> <far_keep dir> <trial head glb> <base hold record.json> <base hold still> <trial hold still> [tier word]
B6005 (4), a read by files alone: no build, no make, no draw, no bar. NOT MET lines 1 and 2, the hold pits.
THE ROW (tests/world.donnie.mouthpage.test.ts, (13)): at the hold from the seat's eye at 26.3 degrees, the lip loop's corner points (the skin's points
that share their rest place with a point of the mouth's piece; greatest rest x the picture's right corner, least x the left); a box of 10 x 6 px at each
(right: cx - 6 to cx + 3; left: cx - 3 to cx + 6; y from cy - 1 to cy + 4); the pit px are those under Lum 40 that the parts' picture gives to the piece.
THIS TOOL: the head draw of each file is laid at the kept hold still's own eye (its record), by t2_far.py's laying as it lies. For every px of the two
boxes: its Lum on the kept still (0.2126 R + 0.7152 G + 0.0722 B), and the nearest triangle of the head draw that faces the eye at the px's middle,
with its number, its three points, their _PART (0 skin, 5 hollow, 4 gums, 3 tongue, others as written), and whether it is the band my fit sews (a
corner on a copy of a loop point) or the piece's model's own. At 64 places a px: how many places each triangle takes.
NOT LAID: the teeth's two draws (nodes teeth_upper, teeth_lower) and every other draw of the page. A px where a tooth stands before the head draw is
read wrong by this tool; the row's own parts' picture says which part a px is, and its count stands beside mine as a check.
THE MAKE: the same on the trial's file and the trial's still; then, px by px, what changed."""
import contextlib, io, os, sys, numpy as np
from PIL import Image
tier = sys.argv[9] if len(sys.argv) > 9 else 'rough'; trial = sys.argv[5]; rec = sys.argv[6]; stills = sys.argv[7:9]
src = open('/tmp/l17/b5995/t2_far.py').read().replace("points = [int(v) for v in sys.argv[5].split(',')]", "points = []")
sys.argv = sys.argv[:5] + ['', rec]; ns = {'__name__': 'far'}
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, 't2_far.py', 'exec'), ns)
P0, T, nearest, D, NEAR, glbio = (ns[k] for k in ('P0', 'T', 'nearest', 'D', 'NEAR', 'glbio')); N = NEAR[0]
part = np.round(D['attrs']['_PART'].reshape(len(P0), -1)[:, 0]).astype(int)
g2, b2 = glbio.load(trial); D1 = glbio.read_draw(g2, b2, 'head'); P1 = D1['attrs']['POSITION'].astype(float); T1 = D1['idx'].reshape(-1, 3).astype(int); dP = P1 - P0; mv = np.flatnonzero(np.abs(dP).max(1) > 1e-9)
same = len(D1['targets']) == len(D['targets']) and all(np.array_equal(a, b) for a, b in zip(D1['targets'], D['targets']))
print('%s. the eye: %s. trial against the base: points that differ at rest: %s; the triangles\' lists the same: %s; the shapes\' steps the same: %s; _PART the same: %s' % (tier, N['name'], mv.tolist(), bool(T1.shape == T.shape and (T1 == T).all()), same, bool(np.array_equal(D1['attrs']['_PART'], D['attrs']['_PART']))))
unit = 1000.0 if np.abs(P0).max() < 2.0 else 1.0
# the loop: skin points that share their rest place with a point of the piece; the copies: those points of the piece
sk = np.flatnonzero(part == 0); pc = np.flatnonzero(part != 0); key = lambda P, i: tuple(np.round(P[i] * unit, 3))
pk = {}
for i in pc: pk.setdefault(key(P0, i), []).append(int(i))
loop = [int(i) for i in sk if key(P0, i) in pk]; copy = np.zeros(len(P0), bool)
for i in loop: copy[pk[key(P0, i)]] = True
ia = max(loop, key=lambda i: P0[i, 0]); ib = min(loop, key=lambda i: P0[i, 0])
S0 = N['px'](N['W']); S1 = N['px'](N['W'] + dP @ N['M'].T)
print('the loop: %d skin points with a copy in the piece (%d copies). the corners: the picture\'s right, point %d at px %.1f, %.1f; the picture\'s left, point %d at px %.1f, %.1f' % (len(loop), int(copy.sum()), ia, S0[ia, 0], S0[ia, 1], ib, S0[ib, 0], S0[ib, 1]))
names = {0: 'skin', 5: 'hollow', 4: 'gums', 3: 'tongue', 1: 'part 1', 2: 'part 2'}
def what(t):
    p = part[T[t]]
    if (p == 0).all(): return 'skin'
    if (p == 0).any(): return 'skin and piece'
    w = '/'.join(sorted({names.get(int(v), 'part %d' % v) for v in p})); c = int(copy[T[t]].sum())
    return w + (', the band (%d corner%s on a copy)' % (c, '' if c == 1 else 's') if c else ", the piece's own")
allk = np.zeros(len(T), int); G = 8
def lum(im): a = np.asarray(Image.open(im).convert('RGB'), float); return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
L = [lum(stills[0]), lum(stills[1])]
for side, c, lo, hi in (("the picture's right", ia, -6, 3), ("the picture's left", ib, -3, 6)):
    cx, cy = int(round(S0[c, 0])), int(round(S0[c, 1])); box = (cx + lo, cy - 1, cx + hi, cy + 4); h, w = box[3] - box[1] + 1, box[2] - box[0] + 1
    print('\n%s corner, %s: the box x %d to %d, y %d to %d (%d px)' % (side.upper(), tier, box[0], box[2], box[1], box[3], h * w))
    res = []
    for nm, S, Lm in (('base', S0, L[0]), ('trial', S1, L[1])):
        o1 = nearest(S, T, allk, box, N['sign'], 1)[0]; o8 = nearest(S, T, allk, box, N['sign'], G)[0][1]; res.append((o1, o8, Lm))
        dark = [(x, y) for y in range(box[1], box[3] + 1) for x in range(box[0], box[2] + 1) if Lm[y, x] < 40]
        mid = lambda x, y: int(o1[1][y - box[1], x - box[0]]); isp = lambda t: t >= 0 and (part[T[t]] != 0).all()
        dp = [q for q in dark if isp(mid(*q))]; byp = {}
        for y in range(box[1], box[3] + 1):
            for x in range(box[0], box[2] + 1): k = what(mid(x, y)).split(',')[0] if mid(x, y) >= 0 else 'no triangle'; byp[k] = byp.get(k, 0) + 1
        print('  %s: px by the head draw\'s nearest triangle at the px\'s middle: %s; under Lum 40: %d px; of them on the piece: %d (mean Lum %.1f); the box\'s least Lum %.1f' % (nm, ', '.join('%s %d' % kv for kv in sorted(byp.items())), len(dark), len(dp), np.mean([Lm[y, x] for x, y in dp]) if dp else 0, Lm[box[1]:box[3] + 1, box[0]:box[2] + 1].min()))
        tris = {}
        for x, y in dark:
            t = mid(x, y); cell = o8[(y - box[1]) * G:(y - box[1] + 1) * G, (x - box[0]) * G:(x - box[0] + 1) * G]; u, n = np.unique(cell, return_counts=True)
            sh = '; '.join('%d: %d' % (a, b) for a, b in sorted(zip(u.tolist(), n.tolist()), key=lambda v: -v[1]))
            print('     %d,%d Lum %.1f: triangle %d (%s), %.1f mm from the eye; of 64 places: %s' % (x, y, Lm[y, x], t, what(t) if t >= 0 else 'none', o1[0][y - box[1], x - box[0]] * (1000.0 / unit) if t >= 0 else 0, sh)); tris[t] = tris.get(t, 0) + 1
        for t, n in sorted(tris.items(), key=lambda v: -v[1]):
            if t < 0: continue
            print('     triangle %d: %d dark px; points %s, _PART %s, on a copy %s; %s; holds a moved point: %s' % (t, n, T[t].tolist(), part[T[t]].tolist(), copy[T[t]].astype(int).tolist(), what(t), bool(np.isin(T[t], mv).any())))
    (a1, a8, La), (b1, b8, Lb) = res; ch = []
    for y in range(box[1], box[3] + 1):
        for x in range(box[0], box[2] + 1):
            j, i = y - box[1], x - box[0]; ta, tb = int(a1[1][j, i]), int(b1[1][j, i]); da, db = La[y, x] < 40, Lb[y, x] < 40
            if ta != tb or da != db or abs(La[y, x] - Lb[y, x]) > 0.5: ch.append('%d,%d: triangle %d (%s) to %d (%s), Lum %.1f to %.1f%s' % (x, y, ta, what(ta).split(',')[0] if ta >= 0 else 'none', tb, what(tb).split(',')[0] if tb >= 0 else 'none', La[y, x], Lb[y, x], ', dark on the base alone' if da and not db else ', dark on the trial alone' if db and not da else ''))
    print('  the make, px by px in this box: %d px change their triangle or their Lum%s' % (len(ch), ':' if ch else '')); [print('     ' + c) for c in ch]

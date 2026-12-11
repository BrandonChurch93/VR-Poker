#!/usr/bin/env python3
"""SCRATCH t2_pit.py <glbio dir> <base head glb> <trial head glb> <base hold record.json> <base hold still> <trial hold still> [tier word]
B6005 (4), a read by files alone: no build, no make, no draw, no bar. NOT MET lines 1 and 2, the hold pits.
THE ROW (tests/world.donnie.mouthpage.test.ts, (13)): at the hold from the seat's eye at 26.3 degrees, the lip loop's corner points (the skin's points
that share their rest place with a point of the mouth's piece; greatest rest x the picture's right corner, least x the left); a box of 10 x 6 px at each
(right: cx - 6 to cx + 3; left: cx - 3 to cx + 6; y from cy - 1 to cy + 4); the pit px are those under Lum 40 that the parts' picture gives to the piece.
THIS TOOL: the head draw of each file, each with its own points, triangles and shapes, is laid at the kept hold still's own eye (the base's record;
the laying is t2_far.py's, its lines copied here so that a film file can be read too). For every px of the two boxes: its Lum on the kept still
(0.2126 R + 0.7152 G + 0.0722 B), and the nearest triangle of the head draw that faces the eye at the px's middle, with its number, its three points,
their _PART (0 skin, 5 hollow, 4 gums, 3 tongue, others as written), and whether it is the band my fit sews (a corner on a copy of a loop point) or
the piece's model's own. At 64 places a px: how many places each triangle takes. The depth is printed in the file's room unit (m).
NOT LAID: the teeth's two draws (nodes teeth_upper, teeth_lower) and every other draw of the page. A px where a tooth stands before the head draw is
read wrong by this tool; the row's own parts' picture says which part a px is, and its count stands beside mine as a check.
THE SECOND FILE: the same on the trial's file and the trial's still; then, px by px, what changed.
PUT RIGHT against this tool's first push (eb35e5ee): that one printed the depth with the word mm; the number was metres. It also leaned on t2_far.py's
far frames, which a film file cannot pass through.
PUT RIGHT against the second push (6eaef475): a copy that a knob draws off the skin's edge (film) was not known as a copy, so a band triangle on it
was printed as the piece's own. With the piece's npz as the last argument the copies are the part-5 points after the piece's own."""
import json, sys, numpy as np
from PIL import Image
sys.path.insert(0, sys.argv[1]); import glbio
tier = sys.argv[7] if len(sys.argv) > 7 else 'rough'; R = json.load(open(sys.argv[4])); stills = sys.argv[5:7]
PIECE = int((np.load(sys.argv[8], allow_pickle=True)['part'] == 5).sum()) if len(sys.argv) > 8 else None
def eyeof(eye, aim, fov, W, H):
    f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
    def px(Q):
        d = Q - eye; z = d @ f; return np.c_[W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2), z]
    return px
def nearest(S, I, K, box, sign, G=1):
    x0, y0, x1, y1 = box; A, B, C = S[I[:, 0]], S[I[:, 1]], S[I[:, 2]]; lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
    area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    ok = np.flatnonzero((area * sign > 1e-12) & (hi[:, 0] >= x0) & (lo[:, 0] <= x1 + 1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1 + 1))
    h, w = (y1 - y0 + 1) * G, (x1 - x0 + 1) * G; out = {k: (np.full((h, w), 1e9), np.full((h, w), -1, int)) for k in set(K.tolist())}
    for k in ok:
        a, bb, c = A[k], B[k], C[k]
        jx0 = max(int(np.floor((lo[k, 0] - x0) * G)), 0); jx1 = min(int(np.ceil((hi[k, 0] - x0) * G)), w - 1); jy0 = max(int(np.floor((lo[k, 1] - y0) * G)), 0); jy1 = min(int(np.ceil((hi[k, 1] - y0) * G)), h - 1)
        if jx1 < jx0 or jy1 < jy0: continue
        X, Y = np.meshgrid(x0 + (np.arange(jx0, jx1 + 1) + .5) / G, y0 + (np.arange(jy0, jy1 + 1) + .5) / G)
        w0 = ((bb[0] - X) * (c[1] - Y) - (bb[1] - Y) * (c[0] - X)) / area[k]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[k]; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        zz = np.where(ins, 1 / (w0 / a[2] + w1 / bb[2] + w2 / c[2]), 1e9); zb, tb = out[int(K[k])]; sl = (slice(jy0, jy1 + 1), slice(jx0, jx1 + 1)); better = zz < zb[sl]
        zb[sl] = np.where(better, zz, zb[sl]); tb[sl] = np.where(better, k, tb[sl])
    return out
Wm = np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T; pw, ph = R['px']
px = eyeof(np.array(R['camera']['placeM'], float), np.array(R['camera']['aimM'], float), R['camera']['fovDeg'], pw, ph)
names = {0: 'skin', 5: 'hollow', 4: 'gums', 3: 'tongue', 1: 'part 1', 2: 'part 2'}
class File:
    def __init__(s, path):
        g, b = glbio.load(path); D = glbio.read_draw(g, b, 'head'); s.P0 = D['attrs']['POSITION'].astype(float); s.T = D['idx'].reshape(-1, 3).astype(int)
        s.part = np.round(D['attrs']['_PART'].reshape(len(s.P0), -1)[:, 0]).astype(int); P = s.P0.copy()
        for n, v in R['face']['shapes'].items():
            if n in D['names'] and v: P += v * D['targets'][D['names'].index(n)].reshape(-1, 3)
        s.S = px((np.c_[P, np.ones(len(P))] @ Wm.T)[:, :3]); unit = 1000.0 if np.abs(s.P0).max() < 2.0 else 1.0
        sk = np.flatnonzero(s.part == 0); pc = np.flatnonzero(s.part != 0); key = lambda i: tuple(np.round(s.P0[i] * unit, 3)); pk = {}
        for i in pc: pk.setdefault(key(i), []).append(int(i))
        s.loop = [int(i) for i in sk if key(i) in pk]; s.copy = np.zeros(len(s.P0), bool)
        for i in s.loop: s.copy[pk[key(i)]] = True
        if PIECE is not None:  # the second rule: the fit writes its copies after the piece's own part-5 points, and a knob can draw a copy off the skin's edge
            p5 = np.flatnonzero(s.part == 5); s.off = int((~s.copy[p5[PIECE:]]).sum()); s.copy[p5[PIECE:]] = True; assert not s.copy[p5[:PIECE]].any()
        s.ia = max(s.loop, key=lambda i: s.P0[i, 0]); s.ib = min(s.loop, key=lambda i: s.P0[i, 0]); s.allk = np.zeros(len(s.T), int)
        A, B, C = s.S[s.T[:, 0]], s.S[s.T[:, 1]], s.S[s.T[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
        nr = (s.part[s.T] == 0).all(1) & (np.abs(A[:, :2] - s.S[s.ib, :2]).max(1) < 60); s.sign = 1 if (area[nr] > 0).sum() > (area[nr] < 0).sum() else -1
    def what(s, t):
        if t < 0: return 'none'
        p = s.part[s.T[t]]
        if (p == 0).all(): return 'skin'
        if (p == 0).any(): return 'skin and piece'
        w = '/'.join(sorted({names.get(int(v), 'part %d' % v) for v in p})); c = int(s.copy[s.T[t]].sum())
        return w + (', the band (%d corner%s on a copy)' % (c, '' if c == 1 else 's') if c else ", the piece's own")
F = [File(sys.argv[2]), File(sys.argv[3])]; b0, b1 = F
samepts = b0.P0.shape == b1.P0.shape; mv = np.flatnonzero(np.abs(b1.P0 - b0.P0).max(1) > 1e-9) if samepts else None
print('%s. the eye: %s at %s. second file against the first: points %d and %d, triangles %d and %d; points that differ at rest: %s; the triangles\' lists the same: %s' % (tier, R['face'].get('name'), R['camera']['fovDeg'], len(b0.P0), len(b1.P0), len(b0.T), len(b1.T), (mv.tolist() if len(mv) <= 12 else '%d points' % len(mv)) if samepts else 'not the same count', bool(b0.T.shape == b1.T.shape and (b0.T == b1.T).all())))
for nm, f in (('first file', b0), ('second file', b1)): print('%s: the loop: %d skin points with a copy in the piece (%d copies%s). the corners: the picture\'s right, point %d at px %.1f, %.1f; the picture\'s left, point %d at px %.1f, %.1f' % (nm, len(f.loop), int(f.copy.sum()), ', of them %d off the skin at rest, found by their place in the file after the piece\'s own %d part-5 points' % (f.off, PIECE) if PIECE is not None else '', f.ia, f.S[f.ia, 0], f.S[f.ia, 1], f.ib, f.S[f.ib, 0], f.S[f.ib, 1]))
G = 8
def lum(im): a = np.asarray(Image.open(im).convert('RGB'), float); return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
L = [lum(stills[0]), lum(stills[1])]
for side, cn, lo, hi in (("the picture's right", 'ia', -6, 3), ("the picture's left", 'ib', -3, 6)):
    c = getattr(b0, cn); cx, cy = int(round(b0.S[c, 0])), int(round(b0.S[c, 1])); box = (cx + lo, cy - 1, cx + hi, cy + 4); h, w = box[3] - box[1] + 1, box[2] - box[0] + 1
    print('\n%s corner, %s: the box (from the first file\'s corner) x %d to %d, y %d to %d (%d px)' % (side.upper(), tier, box[0], box[2], box[1], box[3], h * w))
    res = []
    for nm, f, Lm in (('first file', b0, L[0]), ('second file', b1, L[1])):
        o1 = nearest(f.S, f.T, f.allk, box, f.sign, 1)[0]; o8 = nearest(f.S, f.T, f.allk, box, f.sign, G)[0][1]; res.append((o1, f, Lm))
        dark = [(x, y) for y in range(box[1], box[3] + 1) for x in range(box[0], box[2] + 1) if Lm[y, x] < 40]
        mid = lambda x, y: int(o1[1][y - box[1], x - box[0]]); isp = lambda t: t >= 0 and (f.part[f.T[t]] != 0).all()
        dp = [q for q in dark if isp(mid(*q))]; byp = {}
        for y in range(box[1], box[3] + 1):
            for x in range(box[0], box[2] + 1): k = f.what(mid(x, y)).split(',')[0] if mid(x, y) >= 0 else 'no triangle'; byp[k] = byp.get(k, 0) + 1
        print('  %s: px by the head draw\'s nearest triangle at the px\'s middle: %s; under Lum 40: %d px; of them on the piece: %d (mean Lum %.1f); the box\'s least Lum %.1f' % (nm, ', '.join('%s %d' % kv for kv in sorted(byp.items())), len(dark), len(dp), np.mean([Lm[y, x] for x, y in dp]) if dp else 0, Lm[box[1]:box[3] + 1, box[0]:box[2] + 1].min()))
        tris = {}
        for x, y in dark:
            t = mid(x, y); cell = o8[(y - box[1]) * G:(y - box[1] + 1) * G, (x - box[0]) * G:(x - box[0] + 1) * G]; u, n = np.unique(cell, return_counts=True)
            sh = '; '.join('%d: %d' % (a, b) for a, b in sorted(zip(u.tolist(), n.tolist()), key=lambda v: -v[1]))
            print('     %d,%d Lum %.1f: triangle %d (%s), %.3f m from the eye; of 64 places: %s' % (x, y, Lm[y, x], t, f.what(t), o1[0][y - box[1], x - box[0]] if t >= 0 else 0, sh)); tris[t] = tris.get(t, 0) + 1
        for t, n in sorted(tris.items(), key=lambda v: -v[1]):
            if t < 0: continue
            print('     triangle %d: %d dark px; points %s, _PART %s, on a copy %s; %s%s' % (t, n, f.T[t].tolist(), f.part[f.T[t]].tolist(), f.copy[f.T[t]].astype(int).tolist(), f.what(t), '; holds a point that differs: %s' % bool(np.isin(f.T[t], mv).any()) if samepts else ''))
    (a1, fa, La), (c1, fb, Lb) = res; ch = []
    for y in range(box[1], box[3] + 1):
        for x in range(box[0], box[2] + 1):
            j, i = y - box[1], x - box[0]; ta, tb = int(a1[1][j, i]), int(c1[1][j, i]); da, db = La[y, x] < 40, Lb[y, x] < 40
            if ta != tb or da != db or abs(La[y, x] - Lb[y, x]) > 0.5: ch.append('%d,%d: triangle %d (%s) to %d (%s), Lum %.1f to %.1f%s' % (x, y, ta, fa.what(ta).split(',')[0], tb, fb.what(tb).split(',')[0], La[y, x], Lb[y, x], ', dark on the first alone' if da and not db else ', dark on the second alone' if db and not da else ''))
    print('  the second file against the first, px by px in this box: %d px change their triangle or their Lum%s' % (len(ch), ':' if ch else '')); [print('     ' + c) for c in ch]

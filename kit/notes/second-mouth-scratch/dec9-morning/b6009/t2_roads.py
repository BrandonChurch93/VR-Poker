#!/usr/bin/env python3
"""SCRATCH t2_roads.py <glbio dir> <rough glb> <rough glb> <hold record.json> <hold still> <hold still> rough <piece npz>
B6009 (5), the read before the ONE make on NOT MET line 1 (the rough hold pit): a read by files and a kept still, no draw, no build, no bar.
The file read is wr2's rough (the rough base carried on scratch); the still is wr2's kept hold still at 26.3. The laying is t2_pit.py's as it lies
(its lines down to where it reads its two files are run here; nothing of it is changed). The teeth's draws are not laid.
PRINTS: (1) the corner and the row's box; (2) a map of a window round the picture's left corner, one sign a px: '.' skin, '#' no triangle, a letter for
each triangle of the piece (the list under the map: its points, each point's ring and turn from the piece's npz, its colour in the file, px in the
window, px under Lum 40, Lum least to most); the box's px are marked in a second map of Lum over 10; (3) the points of the pit's triangles: rest place
in head-file mm, the normal, the triangles that hold them; (4) at each pit px's middle, every triangle of the head draw the line of sight meets, nearest
first, with its facing (so what stands behind the wall there, and what stands before it turned away); (5) the colour road with no cut, reckoned: the
lift at the pit's points that brings every pit px to Lum 40, and how many px of the window would then rise by more than Lum 8 (pr1's R2 counts those:
outside the box no more than 30, in all no more than 60) and how many would stand over R9's ceiling 49.9. The reckoning takes a px's rise as its
weight on the lifted points times the lift; it is a reckoning and no draw."""
import sys, numpy as np
from PIL import Image
src = open('/tmp/l19/t2_pit.py').read(); cut = src.index('F = [File(sys.argv[2])'); ns = {'__name__': 'roads'}; exec(compile(src[:cut], 't2_pit.py', 'exec'), ns)
File, nearest, glbio, R = ns['File'], ns['nearest'], ns['glbio'], ns['R']; f = File(sys.argv[2]); im = np.asarray(Image.open(sys.argv[5]).convert('RGB')).astype(float)
Lum = im @ [0.2126, 0.7152, 0.0722]; g, b = glbio.load(sys.argv[2]); D = glbio.read_draw(g, b, 'head'); A = D['attrs']; print('the head draw holds: ' + ', '.join(sorted(A)))
col = A['COLOR_0'].reshape(len(f.P0), -1).astype(float); col = col / (65535.0 if col.max() > 1.5 else 1.0); nrm = A['NORMAL'].reshape(-1, 3).astype(float)
z = np.load(sys.argv[8], allow_pickle=True); n5 = np.flatnonzero(z['part'] == 5); p5 = np.flatnonzero(f.part == 5); ring = {}; turn = {}
for k in range(len(n5)): ring[int(p5[k])] = float(z['ring'][n5[k]]); turn[int(p5[k])] = float(z['turn'][n5[k]])
d = np.abs(col[p5[:len(n5)], :3] - z['col'][n5]).max(); print("the piece's own part-5 points: %d; their colour in the file against the npz's, greatest difference %.4f (0 when the pairing holds and no step paints them after)" % (len(n5), d))
unit = 1000.0 if np.abs(f.P0).max() < 2.0 else 1.0; cx, cy = f.S[f.ib, :2]; rx, ry = int(round(cx)), int(round(cy)); box = (rx - 3, ry - 1, rx + 6, ry + 4)
print('the picture\'s left corner: point %d at px %.1f, %.1f; the box x %d to %d, y %d to %d' % (f.ib, cx, cy, box[0], box[2], box[1], box[3]))
win = (rx - 22, ry - 16, rx + 34, ry + 26); o = nearest(f.S, f.T, f.allk, win, f.sign, 1)[0]; tb = o[1]; H, W = tb.shape
def pt(i): return '%d (ring %s, turn %s, colour %.4f %.4f %.4f%s)' % (i, ('%g' % ring[i]) if i in ring else 'none', ('%.2f' % turn[i]) if i in turn else 'none', col[i, 0], col[i, 1], col[i, 2], ', a copy' if f.copy[i] else '')
ids = [int(t) for t in np.unique(tb) if t >= 0 and not (f.part[f.T[t]] == 0).all()]; sign = {}
for k, t in enumerate(sorted(ids, key=lambda t: -int((tb == t).sum()))): sign[t] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[k] if k < 62 else '?'
print('\nTHE MAP, x %d to %d (left to right), y %d to %d (top to bottom); the box\'s px stand between | and |' % (win[0], win[2], win[1], win[3]))
for j in range(H):
    y = win[1] + j; s = ''
    for i in range(W):
        x = win[0] + i; t = int(tb[j, i]); c = '#' if t < 0 else sign.get(t, '.')
        s += ('|' if (x == box[0] and box[1] <= y <= box[3]) else '') + c + ('|' if (x == box[2] and box[1] <= y <= box[3]) else '')
    print('  %d %s' % (y, s))
print('\nLum over 10 (one sign a px, 0 to 9, + for 100 and over), the same window')
for j in range(H): print('  %d %s' % (win[1] + j, ''.join('+' if Lum[win[1] + j, win[0] + i] >= 100 else str(int(Lum[win[1] + j, win[0] + i] // 10)) for i in range(W))))
print('\nTHE PIECE\'S TRIANGLES in the window, most px first')
for t in sorted(ids, key=lambda t: -int((tb == t).sum())):
    m = tb == t; L = Lum[win[1]:win[3] + 1, win[0]:win[2] + 1][m]; print('  %s triangle %d (%s): %d px, under Lum 40: %d, Lum %.1f to %.1f; points %s' % (sign[t], t, f.what(t), int(m.sum()), int((L < 40).sum()), L.min(), L.max(), '; '.join(pt(int(i)) for i in f.T[t])))
ob = nearest(f.S, f.T, f.allk, box, f.sign, 1)[0][1]; LB = Lum[box[1]:box[3] + 1, box[0]:box[2] + 1]; pit = [(box[0] + i, box[1] + j, int(ob[j, i])) for j in range(ob.shape[0]) for i in range(ob.shape[1]) if ob[j, i] >= 0 and not (f.part[f.T[ob[j, i]]] == 0).all() and LB[j, i] < 40]
pts = sorted({int(i) for _, _, t in pit for i in f.T[t]}); print('\nTHE PIT: %d px of the piece under Lum 40 in the box, Lum %.1f to %.1f; their triangles %s; their points %s' % (len(pit), min(Lum[y, x] for x, y, _ in pit), max(Lum[y, x] for x, y, _ in pit), sorted({t for _, _, t in pit}), pts))
for x, y, t in pit[:3] + pit[-2:]: print('   px %d,%d: R G B %s, Lum %.1f, triangle %d' % (x, y, tuple(int(v) for v in im[y, x]), Lum[y, x], t))
print('\nTHE PIT\'S POINTS')
for i in pts:
    ts = np.flatnonzero((f.T == i).any(1)); print('  point %s: rest place %.2f %.2f %.2f mm, normal %.2f %.2f %.2f, px at the hold %.1f, %.1f, %.4f m from the eye; in %d triangles: %s' % (pt(i), *(f.P0[i] * unit), *nrm[i], *f.S[i], len(ts), ' '.join('%d[%s]' % (t, ','.join(str(int(v)) for v in f.T[t])) for t in ts)))
print('\nTHE LINE OF SIGHT at pit px\' middles (first, middle and last pit px): every triangle met, nearest first')
SA, SB, SC = f.S[f.T[:, 0]], f.S[f.T[:, 1]], f.S[f.T[:, 2]]; area = (SB[:, 0] - SA[:, 0]) * (SC[:, 1] - SA[:, 1]) - (SB[:, 1] - SA[:, 1]) * (SC[:, 0] - SA[:, 0])
def weights(X, Y):
    with np.errstate(divide='ignore', invalid='ignore'):
        w0 = ((SB[:, 0] - X) * (SC[:, 1] - Y) - (SB[:, 1] - Y) * (SC[:, 0] - X)) / area; w1 = ((SC[:, 0] - X) * (SA[:, 1] - Y) - (SC[:, 1] - Y) * (SA[:, 0] - X)) / area
    return w0, w1, 1 - w0 - w1
for x, y, t in [pit[0], pit[len(pit) // 2], pit[-1]]:
    w0, w1, w2 = weights(x + .5, y + .5); ins = np.flatnonzero((np.abs(area) > 1e-12) & (w0 >= 0) & (w1 >= 0) & (w2 >= 0)); zz = 1 / (w0[ins] / SA[ins, 2] + w1[ins] / SB[ins, 2] + w2[ins] / SC[ins, 2]); print('  px %d,%d (Lum %.1f):' % (x, y, Lum[y, x]))
    for k in np.argsort(zz)[:9]:
        q = int(ins[k]); print('     %.4f m, triangle %d (%s), %s; points %s' % (zz[k], q, f.what(q), 'faces the eye' if area[q] * f.sign > 0 else 'turned away', '; '.join(pt(int(i)) for i in f.T[q])))
print('\nTHE COLOUR ROAD WITH NO CUT, reckoned (no draw). The window\'s px on the piece, each at its middle: its weight on the lifted points')
wb = np.zeros((H, W)); onp = np.zeros((H, W), bool)
for j in range(H):
    for i in range(W):
        t = int(tb[j, i])
        if t < 0 or (f.part[f.T[t]] == 0).all(): continue
        w = weights(win[0] + i + .5, win[1] + j + .5); onp[j, i] = True
for name, LIFT in (('all the pit\'s points', set(pts)),) + tuple(('point %d alone' % i, {i}) for i in pts):
    wb[:] = 0
    for j in range(H):
        for i in range(W):
            if onp[j, i]:
                t = int(tb[j, i]); w = weights(win[0] + i + .5, win[1] + j + .5); wb[j, i] = sum(float(w[c][t]) for c in range(3) if int(f.T[t, c]) in LIFT)
    need = max((40.0 - Lum[y, x]) / max(wb[y - win[1], x - win[0]], 1e-9) for x, y, _ in pit); LW = Lum[win[1]:win[3] + 1, win[0]:win[2] + 1]; rise = wb * need
    inbox = np.zeros((H, W), bool); inbox[box[1] - win[1]:box[3] - win[1] + 1, box[0] - win[0]:box[2] - win[0] + 1] = True
    print('  lifting %s: the pit px\' weights %.2f to %.2f; the lift that brings each to Lum 40: %.1f Lum at a full weight; px that then rise by more than Lum 8: in all %d, in the box %d, outside %d (R2: outside no more than 30, in all no more than 60); px over R9\'s ceiling 49.9: %d (most %.1f); px on the window\'s edge that rise: %d' % (name, min(wb[y - win[1], x - win[0]] for x, y, _ in pit), max(wb[y - win[1], x - win[0]] for x, y, _ in pit), need, int((rise > 8).sum()), int(((rise > 8) & inbox).sum()), int(((rise > 8) & ~inbox).sum()), int(((LW + rise > 49.9) & onp & (LW < 40)).sum()), float((LW + rise)[onp & (LW < 40)].max()), int((rise[[0, -1], :] > 0).sum() + (rise[:, [0, -1]] > 0).sum())))

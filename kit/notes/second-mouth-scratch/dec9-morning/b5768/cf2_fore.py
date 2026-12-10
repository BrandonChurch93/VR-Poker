#!/usr/bin/env python3
"""SCRATCH cf2_fore.py (B5768): a reckoning before the ONE build, no build and no draw. On the base film head as the tool writes it before the teeth's nodes
(the raw file of the base fit, knob absent) and the base's hold still's record: the knob cornerFill's weight at every point for a reach named (turns, fade),
and by geometry on the still (hold_pit_lum2.py's reading) the px near each corner whose triangle takes any of it. Prints, for each reach: the least weight
over the piece's px in each box, and the px that take weight over 0.1 in a window of 120 x 80 px about each corner."""
import sys, json, numpy as np
src = open('/tmp/s110/hold_pit_lum2.py').read().split("\nout = {}")[0]
argv = sys.argv; sys.argv = ['x', '/tmp/s104/base.hold.png.record.json', '/tmp/s113/base.film.raw.glb']
exec(src); sys.argv = argv
d = np.load('/tmp/s113/turns.npz'); turn, pturn, ring, pp = d['turn'], d['pturn'], d['ring'], d['pp']; n_new, L, used = int(d['n_new']), int(d['L']), int(d['used'])
n = len(rest); print('points', n, '= used', used, '+ piece', n_new, '+ loop copies', L, ':', n == used + n_new + L)
def weights(tw, fd, rings=(1, 2, 3, 4)):
    def cw(u):
        u = np.asarray(u, float) % 1.0; dd = np.full(u.shape, 9.0)
        for c0 in (0.0, 0.5):
            e = np.abs(u - c0); dd = np.minimum(dd, np.minimum(e, 1.0 - e))
        return np.clip(1.0 - (dd - tw) / fd, 0.0, 1.0) if fd > 0 else (dd <= tw + 1e-9).astype(float)
    w = np.zeros(n); w[used:used + n_new] = np.where((pp[:n_new] == 5) & np.isin(ring[:n_new], rings), cw(pturn[:n_new]), 0.0); w[used + n_new:] = cw(turn); return w
from PIL import Image
S = np.asarray(Image.open('/tmp/s104/base.hold.png').convert('RGB')).astype(float) @ np.array([0.2126, 0.7152, 0.0722])
wins = []
for side, c, dx0, dx1 in (('right', b, -6, 3), ('left', a, -3, 6)):
    cx, cy = int(round(px[c][0])), int(round(px[c][1])); bx = (cx + dx0, cy - 1, cx + dx1 + 1, cy + 5); wn = (cx - 60, cy - 40, cx + 60, cy + 40); tri, bw = box_read(*wn); wins.append((side, bx, wn, tri, bw))
    print(side, 'box', bx, 'window', wn)
for tw, fd in [tuple(float(x) for x in q.split(',')) for q in sys.argv[1:]]:
    w = weights(tw, fd); line = 'turns %.4f fade %.4f: hollow points with weight %d (at full %d), loop copies %d (at full %d)' % (tw, fd, (w[used:used + n_new] > 0).sum(), (w[used:used + n_new] >= 1).sum(), (w[used + n_new:] > 0).sum(), (w[used + n_new:] >= 1).sum())
    for side, bx, wn, tri, bw in wins:
        ok = tri >= 0; wp = np.zeros(tri.shape); wp[ok] = (bw[ok] * w[I[tri[ok]]]).sum(-1); pc_ = ok & (PT[np.maximum(tri, 0)].max(-1) > 0)
        j0, i0 = bx[1] - wn[1], bx[0] - wn[0]; inb = np.zeros(tri.shape, bool); inb[j0:j0 + (bx[3] - bx[1]), i0:i0 + (bx[2] - bx[0])] = True
        dark = inb & pc_ & (S[wn[1]:wn[3], wn[0]:wn[2]] < 40)
        line += ' | %s: dark px of the piece in the box %d, their least weight %.2f, of them under 0.8: %d; px in the window with weight over 0.1: %d (in the box %d), over 0.5: %d' % (side, dark.sum(), wp[dark].min() if dark.any() else -1, (wp[dark] < 0.8).sum(), (wp > 0.1).sum(), (inb & (wp > 0.1)).sum(), (wp > 0.5).sum())
    print(line)

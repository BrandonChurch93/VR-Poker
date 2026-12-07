#!/usr/bin/env python3
"""shellras.py <head trace json> <shell trace json> <probe still> x0,y0,x1,y1 [n]: inside a box of the still, the head's
triangles that show their front and the probe's shell (both sides) are drawn again from the trace's own picture places and
depths, n x n samples a px (default 8), nearest wins. Prints how many samples and px show the shell, how many samples show
nothing of the head's front, and how far each green px of the still lies from the nearest px that shows the shell so."""
import sys, json, numpy as np
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/mouth')
from green import green_mask, rgb
H = json.load(open(sys.argv[1])); S = json.load(open(sys.argv[2])); still = sys.argv[3]
x0, y0, x1, y1 = [int(t) for t in sys.argv[4].split(',')]; n = int(sys.argv[5]) if len(sys.argv) > 5 else 8
first = int(sys.argv[6]) if len(sys.argv) > 6 else 9454
bits = int(sys.argv[7]) if len(sys.argv) > 7 else 0      # 0: the depth as it is; 16 or 24: the depth kept in whole steps of that many bits, a tie won by the later draw (the shell)
W_, H_ = (x1 - x0 + 1) * n, (y1 - y0 + 1) * n
zb = np.full((H_, W_), np.inf); who = np.zeros((H_, W_), np.int8); row = -np.ones((H_, W_), np.int32)   # 0 nothing, 1 head skin, 2 piece, 3 shell
def draw(T, kind, front_only):
    xy = np.array(T['xy']).reshape(-1, 6); F = np.array(T['index']).reshape(-1, 3)
    X = (xy[:, 0] - x0) * n - 0.5; Y = (xy[:, 1] - y0) * n - 0.5; Z = xy[:, 2]      # sample (i, j) stands at px x0 + (i + .5) / n
    a, b, c = F[:, 0], F[:, 1], F[:, 2]
    area = (X[b] - X[a]) * (Y[c] - Y[a]) - (Y[b] - Y[a]) * (X[c] - X[a])
    lo_x = np.floor(np.minimum(np.minimum(X[a], X[b]), X[c])); hi_x = np.ceil(np.maximum(np.maximum(X[a], X[b]), X[c]))
    lo_y = np.floor(np.minimum(np.minimum(Y[a], Y[b]), Y[c])); hi_y = np.ceil(np.maximum(np.maximum(Y[a], Y[b]), Y[c]))
    ok = (area != 0) & (hi_x >= 0) & (lo_x < W_) & (hi_y >= 0) & (lo_y < H_)
    if front_only: ok &= area < 0
    for t in np.nonzero(ok)[0]:
        ax, bx = int(max(lo_x[t], 0)), int(min(hi_x[t], W_ - 1)); ay, by = int(max(lo_y[t], 0)), int(min(hi_y[t], H_ - 1))
        gx, gy = np.meshgrid(np.arange(ax, bx + 1), np.arange(ay, by + 1))
        w0 = (X[b[t]] - gx) * (Y[c[t]] - gy) - (Y[b[t]] - gy) * (X[c[t]] - gx); w1 = (X[c[t]] - gx) * (Y[a[t]] - gy) - (Y[c[t]] - gy) * (X[a[t]] - gx); w2 = area[t] - w0 - w1
        s = np.sign(area[t]); ins = (w0 * s >= 0) & (w1 * s >= 0) & (w2 * s >= 0)
        if not ins.any(): continue
        z = (w0 * Z[a[t]] + w1 * Z[b[t]] + w2 * Z[c[t]]) / area[t]
        if bits: z = np.round((z + 1) / 2 * (2 ** bits - 1))
        sub = zb[ay:by + 1, ax:bx + 1]; win = ins & ((z <= sub) if (bits and kind == 3) else (z < sub))
        sub[win] = z[win]; who[ay:by + 1, ax:bx + 1][win] = kind if kind == 3 else (2 if t >= first else 1); row[ay:by + 1, ax:bx + 1][win] = t
    return xy
hx = draw(H, 1, True); draw(S, 3, False)
shell = who == 3; none = who == 0
px_shell = shell.reshape(y1 - y0 + 1, n, x1 - x0 + 1, n).sum((1, 3)); px_none = none.reshape(y1 - y0 + 1, n, x1 - x0 + 1, n).sum((1, 3))
m = green_mask(rgb(still))[y0:y1 + 1, x0:x1 + 1]
from scipy import ndimage
dist = ndimage.distance_transform_edt(px_shell == 0) if (px_shell > 0).any() else np.full(m.shape, np.inf)
gy, gx = np.nonzero(m)
print(json.dumps({'still': still.split('/')[-1], 'box': [x0, y0, x1, y1], 'samplesAPx': n * n, 'depthBits': bits or 'as it is', 'depthKind': 'the trace\'s own third number, least and most over the head: %.5f %.5f' % (hx[:, 2].min(), hx[:, 2].max()),
                  'greenPxOfTheStillInTheBox': int(m.sum()), 'pxWithAShellSampleDrawnAgain': int((px_shell > 0).sum()), 'shellSamples': int(shell.sum()),
                  'samplesWithNoFrontOfTheHeadAndNoShell': int(none.sum()), 'pxWithSuchASample': int((px_none > 0).sum()),
                  'stillGreenPxThatShowTheShellDrawnAgain': int((m & (px_shell > 0)).sum()),
                  'stillGreenPxWithin1PxOfOne': int((dist[gy, gx] <= 1.5).sum()) if len(gy) else 0,
                  'shellSamplesAPxAtTheStillsGreenPx': [int(v) for v in px_shell[gy, gx]]}))
np.save('/tmp/mi/out/shellras_px.npy', px_shell)

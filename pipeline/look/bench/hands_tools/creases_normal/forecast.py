#!/usr/bin/env python3
"""The creases' forecast by sums, no draw (ruling B5302 (3)). Two stills that stand, seed 1987, frame 833, rough tier,
2720 x 1530: the chain's tip 93ed14fd as it stands, and the probe 50558a94 (the same source with creases in the cloth's
normal picture alone: 3 round the sleeve by 4 along one strip, 61 degrees off the arm's axis, 50 mm apart, depth 4.0
beside the weave's 3.4). Their difference in linear light is the page's own answer to that crease on each px. A crease
k times as deep is forecast as the standing still plus k times that difference (true for a small lean of the normal;
a lit side that is already full, or a shaded side already dark, is over-said). Read with fold_way_b.py as a still is.
The same pattern only: another count or another way of the creases cannot be had from these two stills."""
import sys, os, numpy as np
from PIL import Image
sys.path.insert(0, '/tmp/wp/band'); import sim, fold_way_b
B = '/tmp/wp/band/rough3/as_it_stands.png'; P = '/tmp/wp/probe/normal/whole_s1987_f0833_rough_2720x1530.png'; F = '/tmp/wp/band/rough3/colour_picture_out.png'
b = np.asarray(Image.open(B).convert('RGB')).astype(float); p = np.asarray(Image.open(P).convert('RGB')).astype(float); f = np.asarray(Image.open(F).convert('RGB')).astype(float)
d8 = np.abs(p - b).max(axis=2); col, row, has = sim.uvmap()
print('px that differ between the two stills: %d, on the cloth as caught %d, off it %d; greatest %d of 255' % ((d8 > 0).sum(), ((d8 > 0) & has).sum(), ((d8 > 0) & ~has).sum(), d8.max()))
lb, lp, lf = sim.lin(b), sim.lin(p), sim.lin(f); d = lp - lb
def out(name, arr):
    fn = f'/tmp/wp/crease/{name}.png'; Image.fromarray(np.clip(sim.srgb(arr) + 0.5, 0, 255).astype(np.uint8)).save(fn); return fn
print('still | each sleeve: way (deg off the axis), light and shade % rms, share along, narrow share; the band along the arm alone % rms')
print(sim.line('as it stands', B)); print(sim.line('the probe as drawn (k 1)', P))
for k in (2, 3, 4, 6, 8, 12):
    print(sim.line('creases k %d, by sums' % k, out('k%d' % k, lb + k * d)))
print(sim.line('colour picture out, as drawn', F))
rel = np.where(lb > 1e-4, d / np.maximum(lb, 1e-4), 0.0)
for k in (1, 2, 3, 4, 6, 8):
    print(sim.line('colour picture out with creases k %d, by sums (two kinds, not ONE)' % k, out('f%d' % k, lf * (1 + k * rel))))

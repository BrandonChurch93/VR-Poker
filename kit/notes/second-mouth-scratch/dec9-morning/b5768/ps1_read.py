#!/usr/bin/env python3
"""SCRATCH ps1_read.py (B5768): bars B2, B3, B4 of ps1.bars.txt. A print, not a row.
B2/B3: the two hold stills (base, trial), Lum by 0.2126, 0.7152, 0.0722; px that differ by more than Lum 8, by corner (the nearer corner point), in and
outside the pit boxes (hold_pit_lum2.py's boxes), and farther than 60 px from both corner points.
B4: by geometry (hold_pit_lum2.py's raster, the record's pose): in a window of 120 x 80 px about each corner point, the part and the depth at every px
middle on the base's file and on the trial's; depth as head-file mm (the room's depth over the head's scale in the room)."""
import sys, json, numpy as np
from PIL import Image
sys.dont_write_bytecode = True
rec, base_glb, trial_glb, base_png, trial_png = sys.argv[1:6]
SRC = open('/tmp/s110/hold_pit_lum2.py').read().split("\nout = {}")[0]
def load(glb):
    ns = {}; old = sys.argv; sys.argv = ['x', rec, glb]
    try: exec(SRC, ns)
    finally: sys.argv = old
    return ns
Bn, Tn = load(base_glb), load(trial_glb)
Lw = np.array([0.2126, 0.7152, 0.0722]); L = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float) @ Lw
LB, LT = L(base_png), L(trial_png); D = LT - LB; H, W = D.shape
cr = Bn['px'][Bn['b']]; cl = Bn['px'][Bn['a']]
print('corner points px: pictureRight %.1f,%.1f pictureLeft %.1f,%.1f; trial file the same points %.1f,%.1f | %.1f,%.1f' % (*cr, *cl, *Tn['px'][Tn['b']], *Tn['px'][Tn['a']]))
box = {}
for side, c, dx0, dx1 in (('pictureRight', cr, -6, 3), ('pictureLeft', cl, -3, 6)):
    cx, cy = int(round(c[0])), int(round(c[1])); box[side] = (cx + dx0, cy - 1, cx + dx1 + 1, cy + 5)
Y, X = np.mgrid[0:H, 0:W]; dr = np.hypot(X + .5 - cr[0], Y + .5 - cr[1]); dl = np.hypot(X + .5 - cl[0], Y + .5 - cl[1])
for thr in (8, 4, 16):
    ch = np.abs(D) > thr; far = ch & (dr > 60) & (dl > 60)
    print('px differing by more than Lum %d: %d in the whole still; farther than 60 px from both corner points: %d' % (thr, ch.sum(), far.sum()))
    for side, dmine, dother in (('pictureRight', dr, dl), ('pictureLeft', dl, dr)):
        x0, y0, x1, y1 = box[side]; inb = (X >= x0) & (X < x1) & (Y >= y0) & (Y < y1); mine = ch & (dmine <= 60) & (dmine <= dother)
        print('   %s: within 60 px %d; in the box %d (of %d px); outside the box %d; lighter %d, darker %d; largest rise %.1f, largest fall %.1f; farthest such px %.1f px from the corner point' % (
            side, mine.sum(), (mine & inb).sum(), inb.sum(), (mine & ~inb).sum(), (mine & (D > 0)).sum(), (mine & (D < 0)).sum(), D[(dmine <= 60) & (dmine <= dother)].max(), D[(dmine <= 60) & (dmine <= dother)].min(), dmine[mine].max() if mine.any() else 0))
if far.any() or True:
    ch = np.abs(D) > 8; far = ch & (dr > 60) & (dl > 60)
    ys, xs = np.nonzero(far)
    if len(ys): print('   far px (Lum 8): x %d to %d, y %d to %d; first few' % (xs.min(), xs.max(), ys.min(), ys.max()), [(int(x), int(y), round(float(D[y, x]), 1)) for x, y in list(zip(xs, ys))[:8]])
# the map of the change at each corner, 30 x 16 px about the box
for side in ('pictureRight', 'pictureLeft'):
    x0, y0, x1, y1 = box[side]; print('   %s, the trial less the base in Lum, rows y %d to %d, columns x %d to %d ([ ] = in the box)' % (side, y0 - 5, y1 + 4, x0 - 10, x1 + 9))
    for y in range(y0 - 5, y1 + 5): print('    ' + ''.join((('[%3.0f]' if (x0 <= x < x1 and y0 <= y < y1) else ' %3.0f ') % D[y, x]) for x in range(x0 - 10, x1 + 10)))
# B4
W4 = Bn['W4']; s = abs(np.linalg.det(W4[:3, :3])) ** (1 / 3); print('B4: the head stands in the room at scale %.4f' % s)
for side, c in (('pictureRight', cr), ('pictureLeft', cl)):
    cx, cy = int(round(c[0])), int(round(c[1])); win = (cx - 60, cy - 40, cx + 60, cy + 40); res = []
    for ns in (Bn, Tn):
        tri, bw = ns['box_read'](*win); I, PT, z = ns['I'], ns['PT'], ns['z']; hit = tri >= 0
        part = np.where(hit, PT[np.maximum(tri, 0)].max(-1), -1); depth = np.where(hit, (bw * z[I[np.maximum(tri, 0)]]).sum(-1), np.nan); res.append((part, depth, hit))
    (pb, db, hb), (pt, dt, ht) = res; both = hb & ht; dd = np.abs(dt - db)[both] * 1000 / s
    print('   %s window %s: px %d; hit on both %d; part differs at %d px; hit on one alone %d; depth differs by more than 0.01 head-file mm at %d px; largest %.5f mm' % (side, win, hb.size, both.sum(), (pb != pt).sum(), (hb != ht).sum(), (dd > 0.01).sum(), dd.max() if dd.size else 0))

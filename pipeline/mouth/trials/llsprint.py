#!/usr/bin/env python3
"""llsprint.py <paint.png> <fit lit.png> <unfitted lit.png> <fit part-mask.png>: B3677 (3), a print and no row: which px make the greatest 1-column step
of the lower lip's upper edge that tests/scene.sal.lower-lip-step.browser.test.ts reports (film D2.10 f9: 10 on the unfitted pair, 16 on the fitted).
The stills are llsdraw.sh's (the seat's eye, 13.3 degrees, 1,080 px tall; the row's own picture is 480 px tall from the same eye at the same angle, aimed
65 mm under the eyes where these aim at the mouth: the same sight lines, turned). Each lit still is brought to the row's scale (1,080 -> 480, box filter)
and read by the row's own rule: opening = (Lum under 60 and not cigar brown (R > 42 and R - B > 22 and G > 25)) or tooth (G / R over 0.78 and Lum over 100);
the edge in a column = the lowest opening px + 1. The columns are those where the part mask's still shows the piece (the row's are a fixed x0..x1 of its crop:
not the same set, said). At the greatest step the px of the two columns between the two edge heights are printed with what the part mask says stands there."""
import sys, numpy as np
from PIL import Image
import os
paint, ffit, funf, fmask = sys.argv[1:5]; ROW = os.environ.get('LLSROW') == '1'; K = 1 if ROW else 1080 / 480
# LLSROW=1: the stills are the row's own picture (proof_seed.mjs's view rowcam at --size 480: the row's camera, 480 px tall, 480 wide where the row's is 640, so
# the row's column x is this still's x - 80); the columns and rows read are the row's own for D2.10 (crop x 150 + 66..246, y 210 + 55..174) and nothing is resized.
def small(f): im = Image.open(f).convert('RGB'); return np.asarray(im if ROW else im.resize((480, 480), Image.BOX)).astype(float)
M = np.asarray(Image.open(fmask).convert('RGB')).astype(float)
def kind(p):
    r, g, b = p
    if r > 200 and g < 90 and b < 90: return 'upper row'
    if g > 170 and b < 150 and r < 215 and g - r > 30: return 'lower row'
    if r > 200 and g > 200 and b < 140: return 'tongue'
    if r > 200 and b > 200 and g < 140: return 'hollow or gum'
    if r > 225 and g > 225 and b > 225: return 'part 5'
    if g > 180 and b > 180 and r < 120: return 'skin from behind'
    if abs(r - g) < 25 and abs(g - b) < 25: return 'skin'
    return 'other(%d,%d,%d)' % (r, g, b)
def maskat(x, y):  # the 480-scale px (x, y) covers the full still's px x*K..(x+1)*K: the kinds in it, most first
    blk = M[int(y * K):int((y + 1) * K + 0.999), int(x * K):int((x + 1) * K + 0.999)].reshape(-1, 3); c = {}
    if ROW: return kind(blk[0])
    for p in blk: c[kind(p)] = c.get(kind(p), 0) + 1
    return ' + '.join(f"{k} {v}" for k, v in sorted(c.items(), key=lambda t: -t[1]))
piece = np.zeros((480, 480), bool)
Ms = np.asarray(Image.fromarray(M.astype(np.uint8)).resize((480, 480), Image.NEAREST)).astype(float)
for y in range(480):
    for x in range(480): piece[y, x] = kind(Ms[y, x]) in ('upper row', 'lower row', 'tongue', 'hollow or gum', 'part 5')
ys, xs = np.nonzero(piece); X0, X1, Y0, Y1 = xs.min(), xs.max(), ys.min() - 5, ys.max() + 25
if ROW: X0, X1, Y0, Y1 = 150 + 66 - 80, 150 + 246 - 80, 210 + 55, 210 + 175
if os.environ.get('LLSX1'): X1 = int(os.environ['LLSX1'])  # the last column read: the stick's columns are left out, as the row's fixed x1 does
print(f"columns {X0}..{X1} ({X1 - X0 + 1}), rows {Y0}..{Y1}, at the row's scale (480 px tall)")
def edge(a):
    R, G, B = a[..., 0], a[..., 1], a[..., 2]; lum = 0.299 * R + 0.587 * G + 0.114 * B
    brown = (R > 42) & (R - B > 22) & (G > 25); op = ((lum < 60) & ~brown) | ((G / np.maximum(R, 1) > 0.78) & (lum > 100)); e = {}
    for x in range(X0, X1 + 1):
        yy = np.nonzero(op[Y0:Y1, x])[0]
        if len(yy): e[x] = Y0 + yy.max() + 1
    return e, op, lum, brown
out = []
for name, f in (('fitted', ffit), ('unfitted', funf)):
    a = small(f); e, op, lum, brown = edge(a); cols = sorted(e); steps = [(abs(e[x + 1] - e[x]), x) for x in cols if x + 1 in e]; steps.sort(reverse=True)
    print(f"{name}: greatest 1-column steps (px, between columns x and x+1): " + ', '.join(f"{s} at {x}" for s, x in steps[:4]))
    s, x = steps[0]; lo, hi = sorted((e[x], e[x + 1])); hx = x if e[x] < e[x + 1] else x + 1; lx = x + 1 if hx == x else x  # hx: the column whose edge stands higher
    print(f"  the step: column {hx} edge at y {e[hx]}, column {lx} edge at y {e[lx]}. Px of both columns from y {lo - 2} to {hi + 1} (R,G,B; Lum; the row's kind; the part mask's):")
    for cx in (hx - 1, hx, lx, lx + (lx - hx)) if hx < lx else (lx - 1, lx, hx, hx + 1):
        print(f"    column {cx} (edge at y {e.get(cx)}):")
        for y in range(lo - 3, hi + 3):
            R, G, B = a[y, cx]; k = 'OPENING dark' if lum[y, cx] < 60 and not brown[y, cx] else 'OPENING tooth' if op[y, cx] else 'cigar brown' if brown[y, cx] and lum[y, cx] < 60 else 'not opening'
            print(f"      y {y}: {int(R)},{int(G)},{int(B)} Lum {lum[y, cx]:.0f} {k}" + (f"; mask: {maskat(cx, y)}" if name == 'fitted' else ''))
    print(f"  {name} edge by column: " + ' '.join(f"{x}:{e[x]}" for x in cols))
    big = Image.open(f).convert('RGB').crop((int(X0 * K) - 40, int(Y0 * K) - 20, int(X1 * K) + 40, int(Y1 * K) + 20)); px = big.load(); ox, oy = int(X0 * K) - 40, int(Y0 * K) - 20
    for cx in cols:
        for dx in range(1 if ROW else 3):
            u, v = int(cx * K) + dx - ox, int(e[cx] * K) - oy
            if 0 <= u < big.width and 0 <= v < big.height: px[u, v] = (255, 255, 0) if cx not in (hx, lx) else (0, 255, 255)
    out.append(big)
mk = Image.fromarray(M.astype(np.uint8)).crop((int(X0 * K) - 40, int(Y0 * K) - 20, int(X1 * K) + 40, int(Y1 * K) + 20)); out.append(mk)
W = sum(o.width for o in out) + 10 * (len(out) - 1); sheet = Image.new('RGB', (W, out[0].height), (40, 40, 40)); x = 0
for o in out: sheet.paste(o, (x, 0)); x += o.width + 10
sheet = sheet.resize((sheet.width * (4 if ROW else 2), sheet.height * (4 if ROW else 2)), Image.NEAREST); sheet.save(paint); print('painted', paint, sheet.size, '(left to right: fitted with the edge in yellow and the step in cyan, unfitted the same, the fitted pair by part)')

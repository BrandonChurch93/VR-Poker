#!/usr/bin/env python3
# SCRATCH lampband.py <still.png>: the dark over the tooth tops as tests/world.donnie.mouthpage.test.ts counts it (px under Lum 70 right above the first
# px of the tooth at Lum 90 or more, by columns of the teeth_upper mask inside the box x 642-962, y 443-661), reckoned again on a still of
# ring_still_lamps.mjs, and the same px read on the still of each light alone. Beside them the lit lip (3 px right above each dark run) and the
# tooth (3 px from the first lit px down). Reading only. The mask here is the largest piece of the teeth_upper mask hanging together by its sides.
import sys, glob, json, numpy as np
from PIL import Image
base = sys.argv[1]; X0, Y0, X1, Y1 = 642, 443, 962, 661; DARK, LIT = 70, 90
def lum(p): a = np.asarray(Image.open(p).convert('RGB')).astype(float); return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
def rgb(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
lit = lum(base); mask = lum(base.replace('.png', '.mask.png')) > 127; parts = rgb(base.replace('.png', '.parts.png'))
m = np.zeros_like(mask); m[Y0:Y1, X0:X1] = mask[Y0:Y1, X0:X1]
# largest piece hanging together by its sides
lab = np.zeros(m.shape, int); n = 0; best = (0, 0)
for y, x in zip(*np.nonzero(m)):
    if lab[y, x]: continue
    n += 1; st = [(y, x)]; lab[y, x] = n; c = 0
    while st:
        yy, xx = st.pop(); c += 1
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = yy + dy, xx + dx
            if Y0 <= a < Y1 and X0 <= b < X1 and m[a, b] and not lab[a, b]: lab[a, b] = n; st.append((a, b))
    if c > best[0]: best = (c, n)
row = lab == best[1]
NAMES = ["none of his head's draws", "hollow", "gums", "lower teeth", "tongue", "another draw", "upper teeth", "skin"]
dark, lip, tooth = [], [], []; cols = 0; dcols = 0
for x in range(X0, X1):
    ys = np.nonzero(row[:, x])[0]
    if not len(ys): continue
    cols += 1; top, end = ys[0], ys[-1]; frm = end + 1
    for y in range(top, end + 1):
        if lit[y, x] >= LIT: frm = y; break
    k = 0; y = frm - 1
    while y > 0 and lit[y, x] < DARK: dark.append((y, x)); y -= 1; k += 1
    if k:
        dcols += 1
        for j in range(3): lip.append((y - j, x))
        for j in range(3):
            if frm + j <= end: tooth.append((frm + j, x))
def part(y, x): r, g, b = parts[y, x]; return (4 if r > 127 else 0) + (2 if g > 127 else 0) + (1 if b > 127 else 0)
by = {}
for y, x in dark: by[NAMES[part(y, x)]] = by.get(NAMES[part(y, x)], 0) + 1
print(f"{base}: row {int(row.sum())} px in {cols} columns; dark over the tops {len(dark)} px in {dcols} columns; by parts: {by}")
def mean(L, pts): return float(np.mean([L[y, x] for y, x in pts])) if pts else float('nan')
rowpts = list(zip(*np.nonzero(row)))
print(f"{'':34s}{'dark band':>10s}{'lip above':>10s}{'tooth':>10s}{'whole row':>10s}   (mean Lum; px {len(dark)}, {len(lip)}, {len(tooth)}, {len(rowpts)})")
print(f"{'as the page lights it':34s}{mean(lit, dark):10.1f}{mean(lit, lip):10.1f}{mean(lit, tooth):10.1f}{float(lit[row].mean()):10.1f}")
try: seen = json.load(open(base.replace('.png', '.lamps.json')))['seenAtEachStill']
except Exception: seen = {}
bx = base.replace('.png', '.lamp.box.png')
import os
if os.path.exists(bx):
    B = rgb(bx)
    def lin(v): v = v / 255.0; return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    for nm, pts in (('dark band', dark), ('lip above', lip)):
        sk = [(y, x) for y, x in pts if NAMES[part(y, x)] == 'skin']
        ins = sum(1 for y, x in sk if B[y, x][1] > 127); fd = sum(1 for y, x in sk if B[y, x][2] > 127 and B[y, x][1] <= 127)
        print(f"the head shader's mouth box on the {nm}'s skin px ({len(sk)}): inside it (grade and felt light wholly out) {ins}, in its fade {fd}, outside {len(sk) - ins - fd}; mean share left out {np.mean([lin(B[y, x][0]) for y, x in sk]) if sk else float('nan'):.2f}")
for p in sorted(glob.glob(base.replace('.png', '.lamp.*.png'))):
    if p.endswith('.lamp.box.png'): continue
    L = lum(p); nm = p.split('.lamp.')[1][:-4]
    print(f"{nm:34s}{mean(L, dark):10.1f}{mean(L, lip):10.1f}{mean(L, tooth):10.1f}{float(L[row].mean()):10.1f}   dark px left under Lum 70: {sum(1 for y, x in dark if L[y, x] < DARK)}")
if '--seen' in sys.argv: print('seen at each still:', {k.replace('world.light.', ''): v.replace('world.light.', '') for k, v in seen.items()})
# SCRATCH lampband4 (B3716 (2)): the paint alone on the same px (MeshBasicMaterial with the draw's own map, not tone mapped; the px are the map's sRGB values),
# and from it the skin grade's own mask as src/world/lights.ts writes it: smoothstep(0.14, 0.26, Lum of the linear paint) * smoothstep(0.03, 0.09, red - blue), the mouth box left aside.
pp = base.replace('.png', '.lamp.paint.png')
if os.path.exists(pp):
    P = np.asarray(Image.open(pp).convert('RGB')).astype(float) / 255.0; PL = np.where(P <= 0.04045, P / 12.92, ((P + 0.055) / 1.055) ** 2.4)
    def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
    sgL = PL @ np.array([0.2126, 0.7152, 0.0722]); sg = ss(0.14, 0.26, sgL) * ss(0.03, 0.09, PL[..., 0] - PL[..., 2])
    for nm, pts in (('dark band', dark), ('lip above', lip)):
        sk = [(y, x) for y, x in pts if NAMES[part(y, x)] == 'skin']
        if not sk: continue
        ys, xs = zip(*sk); l = sgL[ys, xs]; g = sg[ys, xs]; c = PL[ys, xs].mean(0); c8 = (P[ys, xs].mean(0) * 255)
        print(f"paint alone on the {nm}'s skin px ({len(sk)}): sRGB mean {c8[0]:.0f}, {c8[1]:.0f}, {c8[2]:.0f}; linear Lum mean {l.mean():.3f}, 10th to 90th {np.percentile(l, 10):.3f} to {np.percentile(l, 90):.3f}; red less blue (linear) mean {(PL[ys, xs][:, 0] - PL[ys, xs][:, 2]).mean():.3f}; the grade's mask mean {g.mean():.2f}, 10th to 90th {np.percentile(g, 10):.2f} to {np.percentile(g, 90):.2f}; px with the mask under 0.5: {int((g < 0.5).sum())}, at 0: {int((g <= 0).sum())}")

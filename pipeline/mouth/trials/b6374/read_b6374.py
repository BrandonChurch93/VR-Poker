#!/usr/bin/env python3
"""read_b6374.py <print.json of sheetdraw_b6374.mjs> <out picture.png> (B6374 (6); WORDS_b6374.md pushed first). By file, no draw, no lay.
A px is a part's where that part's painted still passes the count rule (G over R and over B by 40 or more) and the plain still does not.
"The opening" is the largest group of px of parts 1 to 5 that touch (8 neighbours). For each cell: px of each part (and px that differ at all);
px that pass in two parts' stills; px of parts 1 to 5 apart from the opening, by part, group and place; in the plain still, inside the
opening's box grown by 4 px, px of exactly [0, 0, 0] and px under luma 12. What the rule cannot tell: a part's px through the skin that
touches the opening.
The picture: a row a cell: the plain still; the plain still with each part's px in a flat colour (upper teeth yellow, lower teeth green, tongue
magenta, gums cyan, lining red); the plain still with each px apart from the opening ringed in magenta and each px of [0, 0, 0] ringed in white.
Each cut is the opening's box grown by 16 px, scaled by a whole number, nearest; the number is in the row's label."""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
d = json.load(open(sys.argv[1])); OUT = sys.argv[2]
COL = {'1': (255, 230, 0), '2': (0, 255, 0), '3': (255, 0, 255), '4': (0, 255, 255), '5': (255, 0, 0)}
ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(int); gm = lambda M: np.minimum(M[..., 1] - M[..., 0], M[..., 1] - M[..., 2])
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14); b = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: f = b = ImageFont.load_default()
rows = []
for c in d['cells']:
    A = ld(c['plain']); H, W = A.shape[:2]; L = 0.299 * A[..., 0] + 0.587 * A[..., 1] + 0.114 * A[..., 2]; own = np.zeros((H, W), int); hits = np.zeros((H, W), int); line = []
    for k in sorted(c['parts']):
        p = c['parts'][k]
        if not p.get('file'): line.append(f"{p['name']} not painted"); continue
        B = ld(p['file']); df = np.abs(A - B).max(axis=2) > 0; rule = (gm(B) >= 40) & ~(gm(A) >= 40); hits += rule; own[rule & (own == 0)] = int(k)
        line.append(f"{p['name']} {int(rule.sum())} (differ {int(df.sum())})")
    U = own > 0; lab, n = ndimage.label(U, structure=np.ones((3, 3), int))
    print(f"{c['key']} | {c['what']} | {c['metresToTheAim']} m to the aim | px a part: {'; '.join(line)} | px that pass in two parts' stills {int((hits > 1).sum())} | groups {n}")
    if n == 0: print("      no px of parts 1 to 5"); continue
    size = ndimage.sum(U, lab, range(1, n + 1)); big = int(np.argmax(size)) + 1; O = lab == big; ys, xs = np.where(O); x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
    apart = U & ~O; ay, ax = np.where(apart)
    print(f"      the opening: {int(size[big - 1])} px, box x {x0} to {x1}, y {y0} to {y1} | px of parts 1 to 5 apart from it: {int(apart.sum())} in {n - 1} groups; by part {dict((c['parts'][str(k)]['name'], int((apart & (own == k)).sum())) for k in range(1, 6) if (apart & (own == k)).any())}")
    for g in sorted(range(1, n + 1), key=lambda g: -size[g - 1]):
        if g == big: continue
        gy, gx = np.where(lab == g); print(f"         group of {int(size[g - 1])} px, x {int(gx.min())} to {int(gx.max())}, y {int(gy.min())} to {int(gy.max())}, parts {sorted(set(int(v) for v in own[lab == g]))}, px from the opening's box: {int(max(x0 - gx.max(), gx.min() - x1 + 1, y0 - gy.max(), gy.min() - y1 + 1, 0))}; plain colour of its first px {tuple(int(v) for v in A[gy[0], gx[0]])}")
    bx0, bx1, by0, by1 = max(x0 - 4, 0), min(x1 + 4, W), max(y0 - 4, 0), min(y1 + 4, H); box = np.zeros((H, W), bool); box[by0:by1, bx0:bx1] = True
    blk = (A == 0).all(axis=2) & box; dark = (L < 12) & box; ky, kx = np.where(blk)
    print(f"      the plain still inside the opening's box grown by 4 px: px of [0, 0, 0] {int(blk.sum())}; px under luma 12 {int(dark.sum())}; of the px under luma 12, by part: {dict((('no part' if k == 0 else c['parts'][str(k)]['name']), int((dark & (own == k)).sum())) for k in range(0, 6) if (dark & (own == k)).any())}; the px of [0, 0, 0] (up to 20): {[(int(x), int(y), int(own[y, x])) for y, x in list(zip(ky, kx))[:20]]}")
    cx0, cx1, cy0, cy1 = max(x0 - 16, 0), min(x1 + 16, W), max(y0 - 16, 0), min(y1 + 16, H); z = max(1, min(12, 620 // (cx1 - cx0)))
    cut = lambda M: Image.fromarray(M.astype('uint8')).crop((cx0, cy0, cx1, cy1)).resize(((cx1 - cx0) * z, (cy1 - cy0) * z), Image.NEAREST)
    P = A.copy()
    for k, col in COL.items(): P[own == int(k)] = col
    m = cut(A); D = ImageDraw.Draw(m); ring = lambda x, y, col: D.rectangle(((x - cx0) * z - 3, (y - cy0) * z - 3, (x - cx0 + 1) * z + 2, (y - cy0 + 1) * z + 2), outline=col, width=2)
    for y, x in zip(ay, ax):
        if cx0 <= x < cx1 and cy0 <= y < cy1: ring(x, y, (255, 0, 255))
    for y, x in zip(ky, kx): ring(x, y, (255, 255, 255))
    out = int(((ax < cx0) | (ax >= cx1) | (ay < cy0) | (ay >= cy1)).sum())
    rows.append((f"{c['what']}; cut x {cx0} to {cx1}, y {cy0} to {cy1} at {z} times, nearest; apart from the opening {int(apart.sum())} px ({out} outside this cut); [0, 0, 0] {int(blk.sum())} px; under luma 12 {int(dark.sum())} px", cut(A), cut(P), m))
if not rows: print("no cell with a px of parts 1 to 5: no picture"); sys.exit(0)
G = 10; CW = max(r[1].width for r in rows); W = max(1500, G + 3 * (CW + G)); H = 102 + sum(24 + r[1].height + G for r in rows); S = Image.new('RGB', (W, H), (24, 24, 24)); D = ImageDraw.Draw(S)
D.text((G, 8), f"B6374 (6): Vince at the page's own instant ({d['asked']['preset']}, {d['asked']['line']}, frame {d.get('instant', {}).get('f')}), the tip's own rough head {d['asked']['headGiven']['sha256'][:8]}, tip 0743e0b4", fill=(255, 255, 255), font=b)
D.text((G, 38), "each row, left to right: the plain still; each part's px in a flat colour (upper teeth yellow, lower teeth green, tongue magenta, gums cyan, lining red);", fill=(215, 215, 215), font=f)
D.text((G, 56), "the plain still with each px of parts 1 to 5 apart from the opening ringed in magenta and each px of exactly [0, 0, 0] ringed in white.", fill=(215, 215, 215), font=f)
D.text((G, 74), "No weight, action or tick set by hand. Scratch: nothing named, offered or laid.", fill=(215, 215, 215), font=f)
y = 102
for label, *ims in rows:
    D.text((G, y + 3), label, fill=(255, 220, 120), font=f); y += 24
    for j, im in enumerate(ims): S.paste(im, (G + j * (CW + G), y))
    y += ims[0].height + G
S.save(OUT); print(f"the picture: {OUT}, {S.width} x {S.height}")

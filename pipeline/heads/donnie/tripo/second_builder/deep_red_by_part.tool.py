#!/usr/bin/env python3
"""B7255 (2): the deep red px of a box of a still, by part, by file.
The rule is item 276's. Each px goes to the first class that takes it.

usage: deep_red_by_part.tool.py STILL x0,x1,y0,y1 G_BOUND MOUTH_LAST_COL EAR_FIRST_COL ROW0,ROW1 [MARKED.png]
 deep red: R-G of 60 or more and G under G_BOUND.
 MOUTH: under the lowest px of Lum under 60 in its column, where the column
        holds 6 or more such px in rows ROW0..ROW1 and is MOUTH_LAST_COL or
        less; LIPS where R is 190 or more, INSIDE OF THE MOUTH otherwise.
 RIM OF HAIR: within 2 px of a px of Lum under 60.
 EAR: column EAR_FIRST_COL or more.
 SKIN: the rest; its largest joined patch (4 neighbours) with its box.
prints one json line.
"""
import sys, json, hashlib
import numpy as np
from PIL import Image

def main():
    p, box, gb, mlast, efirst, rows = sys.argv[1:7]
    marked = sys.argv[7] if len(sys.argv) > 7 else None
    x0, x1, y0, y1 = [int(v) for v in box.split(',')]; gb = float(gb); mlast = int(mlast); efirst = int(efirst)
    r0, r1 = [int(v) for v in rows.split(',')]
    full = np.asarray(Image.open(p).convert('RGB')).astype(np.float64)
    lumf = full[..., 0] * .299 + full[..., 1] * .587 + full[..., 2] * .114
    darkf = lumf < 60
    a = full[y0:y1 + 1, x0:x1 + 1]
    deep = ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < gb)
    H, W = deep.shape
    # the moustache's lowest dark px by column
    under = np.zeros_like(deep)
    for i in range(W):
        x = x0 + i
        if x > mlast: continue
        col = darkf[r0:r1 + 1, x]
        if col.sum() >= 6:
            low = r0 + int(np.nonzero(col)[0].max())
            for j in range(H):
                if y0 + j > low: under[j, i] = True
    # within 2 px of a dark px (two 8-neighbour steps), on the whole picture
    d = darkf.copy()
    for _ in range(2):
        e = d.copy()
        e[1:, :] |= d[:-1, :]; e[:-1, :] |= d[1:, :]; e[:, 1:] |= d[:, :-1]; e[:, :-1] |= d[:, 1:]
        e[1:, 1:] |= d[:-1, :-1]; e[:-1, :-1] |= d[1:, 1:]; e[1:, :-1] |= d[:-1, 1:]; e[:-1, 1:] |= d[1:, :-1]
        d = e
    near = d[y0:y1 + 1, x0:x1 + 1]
    cols = np.arange(W)[None, :] + x0
    cls = np.zeros(deep.shape, dtype=int)  # 0 none
    lips = deep & under & (a[..., 0] >= 190); cls[lips] = 1
    inside = deep & under & (cls == 0); cls[inside] = 2
    rim = deep & near & (cls == 0); cls[rim] = 3
    ear = deep & (cols >= efirst) & (cls == 0); cls[ear] = 4
    skin = deep & (cls == 0); cls[skin] = 5
    # largest joined patch of skin
    seen = np.zeros_like(skin); best = []
    for j in range(H):
        for i in range(W):
            if skin[j, i] and not seen[j, i]:
                st = [(j, i)]; seen[j, i] = True; comp = []
                while st:
                    y, x = st.pop(); comp.append((y, x))
                    for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                        if 0 <= yy < H and 0 <= xx < W and skin[yy, xx] and not seen[yy, xx]:
                            seen[yy, xx] = True; st.append((yy, xx))
                if len(comp) > len(best): best = comp
    r = {'still': p.split('/')[-1], 'stillSha256_8': hashlib.sha256(open(p, 'rb').read()).hexdigest()[:8],
         'box': [x0, x1, y0, y1], 'gBound': gb, 'deepRedPx': int(deep.sum()),
         'byPart': {'lips': int(lips.sum()), 'insideOfTheMouth': int(inside.sum()), 'rimOfHair': int(rim.sum()),
                    'ear': int(ear.sum()), 'skin': int(skin.sum()), 'cloth': 0, 'noClass': int((deep & (cls == 0)).sum())}}
    if best:
        ys = [c[0] for c in best]; xs = [c[1] for c in best]
        m = np.zeros_like(skin); m[ys, xs] = True
        r['skinsLargestJoinedPatch'] = {'px': len(best), 'boxAbout': [min(xs) + x0, max(xs) + x0, min(ys) + y0, max(ys) + y0],
                                        'meanRGB': [round(float(a[..., k][m].mean()), 1) for k in range(3)]}
    if marked:
        k = 6; o = a.copy()
        for c, col in ((1, (255, 255, 0)), (2, (255, 0, 255)), (3, (0, 255, 0)), (4, (0, 120, 255)), (5, (0, 255, 255))):
            o[cls == c] = col
        Image.fromarray(o.astype(np.uint8)).resize((W * k, H * k), Image.NEAREST).save(marked)
        r['marked'] = {'file': marked, 'times': k, 'colours': 'lips yellow, inside of the mouth magenta, rim of hair green, ear blue, skin cyan'}
    print(json.dumps(r))
main()

#!/usr/bin/env python3
"""dark_over_the_opening.py: a reader (B3297 (4)). It holds no bar and judges nothing.

On a PICTURE ALONE (so the copy of F3 and the page's stills are read by one rule, whatever their scale), inside a box drawn by
hand round each eye (--boxes "left=x0,y0,x1,y1;right=..", the picture's left and right; ends not counted):

  dark px     r under 115 and g under 95 (the light's reader's own rule, as dark_px_of_a_box.py counts it)
  not skin    dark, or r less b under 60 (the white of the eye, the glint and the ring's brown; skin stands at r less b 70
              and over in the copy and in the stills)
  The px that are not skin are thinned of lines: a px stays only if it lies in a 3 x 3 square of px that are all not skin
  (so a lid's dark line or a lit rim under 3 px thick is left out, on every picture alike).
  opening     the thinned px that lie in one piece with the largest piece of the dark px among them, pieces taken as joined
              (4 neighbours) where they stand within 1 px of each other (the one px of mixed colour at the disc's edge does
              not part the white from the disc): what is seen between the lids. The dark px counted are the opening's
              alone; white px are the opening's other px.
  disc's columns  the columns whose dark px are at least half of the tallest dark column's (a lid's line beside the disc is
              not the disc).

Each eye: dark px, white px and px of the opening; the dark over the opening; the opening's width (columns that hold a px of
it), its tallest column, tallest over width; and along the width, the part that lies left of the dark's first column and right
of its last (the white at each end).

    python3 -B dark_over_the_opening.py --picture P.png --boxes "left=..;right=.." [--mask M.png] [--out J.json]

--mask writes the box's px at their own size, one px a px: dark px black, white px of the opening white, all else grey."""
import argparse, hashlib, json, sys
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--picture', required=True); ap.add_argument('--boxes', required=True); ap.add_argument('--mask'); ap.add_argument('--out'); a = ap.parse_args()
A = np.asarray(Image.open(a.picture).convert('RGB')).astype(np.int32); out = dict(tool='pipeline/heads/donnie/tripo/dark_over_the_opening.py', picture=dict(file=a.picture.split('/')[-1], sha256=hashlib.sha256(open(a.picture, 'rb').read()).hexdigest(), px=[int(A.shape[1]), int(A.shape[0])]),
    rules=dict(dark='r under 115 and g under 95', notSkin='dark, or r less b under 60', thinned='a px that is not skin stays only if it lies in a 3 x 3 square of px all not skin', opening="the thinned px in one piece with the largest piece of the dark px among them, pieces within 1 px of each other taken as joined", discsColumns="columns whose dark px are at least half of the tallest dark column's"), eyes={})
def pieces(M):
    lab = -np.ones(M.shape, int); n = 0
    for y, x in zip(*np.nonzero(M)):
        if lab[y, x] >= 0: continue
        st = [(y, x)]; lab[y, x] = n
        while st:
            cy, cx = st.pop()
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < M.shape[0] and 0 <= nx < M.shape[1] and M[ny, nx] and lab[ny, nx] < 0: lab[ny, nx] = n; st.append((ny, nx))
        n += 1
    return lab, n
def squares(M, k=1):
    h, w = M.shape; e = np.zeros_like(M); e[k:h - k, k:w - k] = True
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1): e[k:h - k, k:w - k] &= M[k + dy:h - k + dy, k + dx:w - k + dx]
    o = np.zeros_like(M)
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1): o[k + dy:h - k + dy, k + dx:w - k + dx] |= e[k:h - k, k:w - k]
    return o
masks = []
for kv in a.boxes.split(';'):
    name, b = kv.split('='); x0, y0, x1, y1 = [int(v) for v in b.split(',')]; B = A[y0:y1, x0:x1]; r, g, bl = B[..., 0], B[..., 1], B[..., 2]
    dark = (r < 115) & (g < 95); thin = squares(dark | ((r - bl) < 60)); dark = dark & thin; white = thin & ~dark
    ld, n = pieces(dark)
    if n == 0: out['eyes'][name] = dict(box=[x0, y0, x1, y1], darkPx=0); continue
    big = max(range(n), key=lambda i: int((ld == i).sum())); both = dark | white; wide = np.zeros_like(both)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1): wide[max(dy, 0):both.shape[0] + min(dy, 0), max(dx, 0):both.shape[1] + min(dx, 0)] |= both[max(-dy, 0):both.shape[0] + min(-dy, 0), max(-dx, 0):both.shape[1] + min(-dx, 0)]
    lo, m = pieces(wide); keep = both & (lo == lo[ld == big][0])
    d = dark & keep; w = white & keep; cols = np.nonzero(keep.any(axis=0))[0]; dc = d.sum(axis=0); dcols = np.nonzero(dc * 2 >= dc.max())[0]; width = int(cols[-1] - cols[0] + 1); tall = int(keep.sum(axis=0).max())
    out['eyes'][name] = dict(box=[x0, y0, x1, y1], darkPx=int(d.sum()), whitePx=int(w.sum()), openingPx=int(keep.sum()), darkOverOpening=round(float(d.sum()) / float(keep.sum()), 3),
        openingsWidthPx=width, openingsTallestColumnPx=tall, tallestOverWidth=round(tall / width, 3), openingsColumns=[int(x0 + cols[0]), int(x0 + cols[-1])], discsColumns=[int(x0 + dcols[0]), int(x0 + dcols[-1])],
        darksWidestRowPx=int(d.sum(axis=1).max()), darksTallestColumnPx=int(d.sum(axis=0).max()),
        whiteLeftOfTheDiscOverWidth=round(float(dcols[0] - cols[0]) / width, 3), whiteRightOfTheDiscOverWidth=round(float(cols[-1] - dcols[-1]) / width, 3),
        darkPxOfTheBoxNotJoined=int((dark & ~keep).sum()), boxsEdgeTouched=bool(keep[0].any() or keep[-1].any() or keep[:, 0].any() or keep[:, -1].any()))
    M = np.full(B.shape, 128, np.uint8); M[w] = 255; M[d] = 0; masks.append(M)
if a.mask and masks:
    H = max(m.shape[0] for m in masks); W = sum(m.shape[1] for m in masks) + 4 * (len(masks) - 1); C = np.full((H, W, 3), 128, np.uint8); x = 0
    for m in masks: C[:m.shape[0], x:x + m.shape[1]] = m; x += m.shape[1] + 4
    Image.fromarray(C).save(a.mask)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps({k: [v.get('darkPx'), v.get('openingPx'), v.get('darkOverOpening'), v.get('openingsWidthPx'), v.get('openingsTallestColumnPx'), v.get('whiteLeftOfTheDiscOverWidth'), v.get('whiteRightOfTheDiscOverWidth'), v.get('boxsEdgeTouched')] for k, v in out['eyes'].items()}))

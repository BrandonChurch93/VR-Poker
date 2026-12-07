#!/usr/bin/env python3
"""tplace.py copy | <plain still> <mask still> [name]: B2566 (3), two rows on a front view of the laugh's peak, read the same way on the copy of F2's laughing
mouth (the crop x 1650 to 1940, y 480 to 647 of /tmp/apcopy/F2.png, a copy of the approved sheet; its teeth rows by colour as in f2rows.py, the toothpick's
columns left out) and on a bench still (its teeth rows from the part mask, maskhead.py's colours). A column of the picture at a time where both rows show and
the gap between them (the upper row's bottom px to the lower row's top px) is 8 px or more, on the lum (0.299 r + 0.587 g + 0.114 b) of the gap's px, 2 px
left out at each row (the smoothing's rim), smoothed over 3 px:
  DARK    the 5th centile of the column's gap; TONGUE the median of the gap's lowest 30 percent; a column with TONGUE less DARK under 12 lum has no edge
          ("nothing dark over the tongue") and is counted apart;
  PLACE   the tongue's top place in the gap: walking up from the gap's foot, the last px still at or over DARK + half of (TONGUE less DARK), as a share of
          the gap from the upper row's bottom (0) to the lower row's top (1);
  SOFT    the top edge's step: the share of the gap between the px where the lum falls under DARK + 0.1 of the range (walking on up) and the px where it
          reaches DARK + 0.9 of it (walking down from PLACE): a hard step is near 0;
On a bench still also PLACE BY MASK: the first tongue px (242, 219, 102) under the upper row, the same share. Medians and the 10th to 90th centiles over the
columns. Bars proposed from the copy's reading are printed by the caller."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
W = np.array([.299, .587, .114])
if sys.argv[1] == 'copy':
    c = np.array(Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 647))).astype(float); name = 'the copy of F2'
    lum = c @ W; sat = (c.max(axis=2) - c.min(axis=2)) / np.maximum(c.max(axis=2), 1)
    t = (lum > 95) & (sat < 0.35); box = np.zeros_like(t); box[50:125, 60:235] = True; t &= box
    lab, n = ndimage.label(t); keep = np.zeros_like(t)
    for i in range(1, n + 1):
        if (lab == i).sum() >= 40: keep |= lab == i
    ys = np.nonzero(keep)[0]; rowsum = keep.sum(axis=1); mid = [y for y in range(ys.min(), ys.max()) if rowsum[y] == 0]; cut = mid[len(mid) // 2]
    up, lo = keep.copy(), keep.copy(); up[cut:] = False; lo[:cut] = False; lo[:, 195:] = False; up[:, 170:] = False
    def biggest(a):
        l, k = ndimage.label(a); return l == 1 + int(np.argmax(ndimage.sum(a, l, range(1, k + 1))))
    up, lo = biggest(up), biggest(lo); tg = None
else:
    p = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float); m = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(float); name = sys.argv[3] if len(sys.argv) > 3 else sys.argv[1]
    lum = p @ W
    def part(col): return np.linalg.norm(m - np.array(col, float), axis=2) < 14
    r1, r2, tg = part([255, 15, 19]), part([156, 221, 86]), part([242, 219, 102])
    rows = sorted([r for r in (r1, r2) if r.any()], key=lambda r: np.nonzero(r)[0].mean()); up, lo = rows[0], rows[1]
place, soft, pm, noedge, gaps, rng = [], [], [], 0, [], []
for x in range(lum.shape[1]):
    u, l = np.nonzero(up[:, x])[0], np.nonzero(lo[:, x])[0]
    if not len(u) or not len(l): continue
    yu, yl = u.max(), l[l > u.max()].min() if (l > u.max()).any() else -1
    if yl - yu < 8: continue
    g = float(yl - yu); gaps.append(g)
    if tg is not None:
        t = np.nonzero(tg[yu:yl, x])[0]
        if len(t): pm.append(t.min() / g)
    y0 = yu + 3; pr = np.convolve(lum[y0:yl - 2, x], np.ones(3) / 3, 'same') if yl - 2 - y0 >= 5 else None
    if pr is None: continue
    pr[0], pr[-1] = lum[y0, x], lum[yl - 3, x]; n = len(pr)
    dark = np.percentile(pr, 5); tng = np.median(pr[int(np.floor(n * 0.7)):])
    if tng - dark < 12: noedge += 1; continue
    rng.append(tng - dark); half, lo10, hi90 = dark + 0.5 * (tng - dark), dark + 0.1 * (tng - dark), dark + 0.9 * (tng - dark)
    i = n - 1
    while i > 0 and pr[i - 1] >= half: i -= 1
    j = i
    while j > 0 and pr[j - 1] >= lo10: j -= 1
    k = i
    while k < n - 1 and pr[k] < hi90: k += 1
    place.append((y0 + i - yu) / g); soft.append((k - j) / g)
def q(a): return f"{np.median(a):.2f} ({np.percentile(a, 10):.2f} to {np.percentile(a, 90):.2f})" if len(a) else 'none'
print(f"TPLACE {name}: {len(gaps)} columns with both rows, gap median {np.median(gaps):.0f} px; columns with an edge {len(place)}, with nothing dark over the tongue {noedge}; PLACE {q(place)}; SOFT {q(soft)}; tongue less dark {q(rng)} lum" + (f"; PLACE BY MASK {q(pm)} over {len(pm)} columns" if tg is not None else ''))

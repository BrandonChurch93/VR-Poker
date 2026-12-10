#!/usr/bin/env python3
"""a9c_where.py: where the px of bar A9 (c) of rough_fold_point.bars.txt lie (close view at rest). Reads three stills, writes nothing.
   python3 -B a9c_where.py <placed rough's close_rest still> <the added point's make's> <way (a)'s make's> <rough_fold_swap.px.print.txt>
A px is in a triangle when its middle is. The upper border is the two sides 1767 - 1776 and 1776 - 1689 (on the make 1776's place is point 7439's too)."""
import json, re, sys, numpy as np
from PIL import Image
fp, fm, fw, pxprint = sys.argv[1:5]; lum = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
for l in open(pxprint):
    m = re.match(r"\s+close_rest (\{.*\}) camera", l)
    if m: px = {int(k): np.array(v) for k, v in json.loads(m.group(1)).items()}
def inside(tr, X, Y):
    a, b, c = [px[i] for i in tr]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; return (u >= 0) & (v >= 0) & (u + v <= 1)
def seg(p, a, b): t = np.clip(np.dot(p - a, b - a) / np.dot(b - a, b - a), 0, 1); return float(np.linalg.norm(p - (a + t * (b - a))))
P, M, Wy = [lum(np.asarray(Image.open(f).convert("RGB")).astype(float)) for f in (fp, fm, fw)]; Y, X = np.mgrid[0:720, 0:1280]; X = X + 0.5; Y = Y + 0.5
four = inside([1689, 1776, 1767], X, Y) | inside([1689, 1767, 1870], X, Y) | inside([1776, 1767, 1870], X, Y) | inside([1776, 1870, 1689], X, Y); d = M - P; k = (d < -3.0) & ~four
print("the four points on this still: " + "; ".join("%d (%.2f, %.2f)" % (i, *px[i]) for i in (1767, 1776, 1689, 1870)) + "; 1776 stands %.2f px above the line 1767 - 1689" % seg(px[1776], px[1767], px[1689]))
print("px darker than the placed's by more than 3.0 Lum and in none of the four triangles: %d" % k.sum())
up = lo = 0
for y, x in zip(*np.nonzero(k)):
    c = np.array([x + 0.5, y + 0.5]); du = min(seg(c, px[1767], px[1776]), seg(c, px[1776], px[1689])); dn = min(seg(c, px[1767], px[1870]), seg(c, px[1870], px[1689])); up += du < dn; lo += du >= dn
    print("   px (%d, %d): Lum placed %.1f, the point's make %.1f (%+.1f), way (a)'s make %.1f (%+.1f); its middle %.2f px from the upper border, %.2f px from the two lower sides; the px under it (%d, %d) is %s and reads %+.1f" % (x, y, P[y, x], M[y, x], d[y, x], Wy[y, x], Wy[y, x] - P[y, x], du, dn, x, y + 1, "in the four triangles" if four[y + 1, x] else "not in them", d[y + 1, x]))
print("of them nearer the upper border 1767 - 1776 - 1689 than the two lower sides: %d; nearer the lower sides: %d; within 1.00 px of the upper border: %d" % (up, lo, sum(min(seg(np.array([x + .5, y + .5]), px[1767], px[1776]), seg(np.array([x + .5, y + .5]), px[1776], px[1689])) <= 1.0 for y, x in zip(*np.nonzero(k)))))
allb = (np.abs(d) > 0) & ~four; print("all px that differ at all in Lum beside the four triangles: %d; rows y %d..%d; of them above the upper border's own y at their x (y of the px's middle less the border's): least %+.2f, greatest %+.2f" % (allb.sum(), np.nonzero(allb)[0].min(), np.nonzero(allb)[0].max(), *(lambda v: (min(v), max(v)))([(y + .5) - (np.interp(x + .5, [px[1767][0], px[1776][0], px[1689][0]], [px[1767][1], px[1776][1], px[1689][1]])) for y, x in zip(*np.nonzero(allb))])))
r = four & (np.abs(d) > 3.0); print("in the four triangles, px over 3.0 Lum either way: %d; of them in the px row or the next under the upper border (within 2.00 px of it): %d" % (r.sum(), sum(min(seg(np.array([x + .5, y + .5]), px[1767], px[1776]), seg(np.array([x + .5, y + .5]), px[1776], px[1689])) <= 2.0 for y, x in zip(*np.nonzero(r)))))

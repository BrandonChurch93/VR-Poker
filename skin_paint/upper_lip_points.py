"""upper_lip_points.py <tier> <line's row y>: which points of the placed head show in the px over the lips' line at rest from seat1,
and what COLOR_0 they hold (shade_sum.py's raster on the page's own read at rest; a read, no draw, no file made, nothing placed).
THE RECIPE, written before any of its numbers was read (clock read 2:06:36 PM MT, Dec 9; what I had read before: the unlit
redness of ONE column, x 642, on film; the head mesh's COLOR_0 counts as a whole):
  the px are x 624..651 (the 28 columns free of the stick), rows the line's row - 6 .. the line's row + 1 (the line's row is the
  one lips_rest_outline.py read on the held lit still: film y 366, rough y 365; given as the argument);
  each px is 8 x 8 cells; a cell's triangle is the one nearest the seat's eye (the stick, body, room and light are NOT drawn);
  a cell's unlit colour is its triangle's texel at the triangle's middle times the mean COLOR_0 of its corners (shade_sum.py's col);
  a row's unlit redness q is 100 (R - G) / (R + G + B) of the mean, in linear light written back as sRGB, of its cells' colours;
  for each row: the share of its cells by kind (showing skin own paint, showing skin FLAT paint, skin behind the lips, other),
  the share of its showing-skin cells whose triangle's three corners all hold (255,255,255), all hold (157,52,44), or are mixed,
  and its unlit q;
  for rows -1 .. -3 together: the distinct points that are corners of showing-skin triangles shown there, counted by COLOR_0, and
  how many of them are a line's own point or a point behind the lips (bar U6 lets neither change).
"""
import sys
src = open('/tmp/vh/seam/shade_sum.py').read(); pre = src[src.index('import sys, io, json'):src.index("for nm, SET in ((")]
TIER, LY = sys.argv[1], int(sys.argv[2])
sys.argv = ['x', f'public/assets/men/vince-head.{TIER}.glb', f'/tmp/vh/pw/restb.{TIER}.json', 't', '540,200,760,440', 'cam=0,1.25,0.898,-0.859,1.23,0,70']
exec(pre)
c255 = np.round(C[:, :3] * 255).astype(int); white = (c255 == 255).all(1); fill = (c255 == np.array([157, 52, 44])).all(1)
XA, XB = 624, 651; pts = set()
print(f"{TIER}, rest, seat1, px x {XA}..{XB}; the line's row y {LY}; cells 8 x 8 a px")
for dy in range(-6, 2):
    y = LY + dy; sub = tid[y * S - y0b:(y + 1) * S - y0b, XA * S - x0b:(XB + 1) * S - x0b]; k = shows[y * S - y0b:(y + 1) * S - y0b, XA * S - x0b:(XB + 1) * S - x0b]
    n = sub.size; t = sub[sub >= 0]; hd = t[t < len(T0)]
    sh = {nm: float((np.isin(k, ks) & (sub >= 0)).sum()) / n for nm, ks in (("own", [1]), ("FLAT", [2]), ("behind", [3, 4, 12]))}; sh["other"] = 1 - sum(sh.values())
    sk = sub[np.isin(k, [1, 2])]; tri = T0[sk]; aw = white[tri].all(1).mean() if len(sk) else 0; af = fill[tri].all(1).mean() if len(sk) else 0
    m = enc(lin(col[hd]).mean(0)) if len(hd) else np.zeros(3); q = 100 * (m[0] - m[1]) / max(m.sum(), 1)
    print(f"  row {dy:+d} (y {y}): showing skin own paint {sh['own']:.2f}, FLAT paint {sh['FLAT']:.2f}, behind the lips {sh['behind']:.2f}, other {sh['other']:.2f}; of the showing skin: corners all (255,255,255) {aw:.2f}, all (157,52,44) {af:.2f}, mixed {1 - aw - af if len(sk) else 0:.2f}; unlit ({m[0]:.0f},{m[1]:.0f},{m[2]:.0f}) q {q:.1f}")
    if -3 <= dy <= -1: pts |= set(tri.ravel().tolist())
pts = np.array(sorted(pts)); import collections
ct = collections.Counter(map(tuple, c255[pts].tolist()))
print(f"  rows -1..-3: distinct corner points of showing-skin triangles {len(pts)}; by COLOR_0 {dict(ct)}; a line's own point {int(line[pts].sum())}; behind the lips {int(behind[pts].sum())}; x px {(X[pts].min() + x0b) / S:.1f}..{(X[pts].max() + x0b) / S:.1f}, y px {(Y[pts].min() + y0b) / S:.1f}..{(Y[pts].max() + y0b) / S:.1f}")

"""crest_boxes.py <tier>: lip_crest_lit.json's four boxes moved as one over today's still (game a47f466e; shade_sum.py's raster on the
page's read of the laugh, the camera of lip_crest_lit.json), for the lead to rule on the boxes with numbers (Report 48, item 4). A read.
THE RECIPE (written before its numbers): for each move dx across (-120..+20 by 10) at dy 0, and each dy (-40..+40 by 10) at the dx that
leaves the fewest shaded-skin px outside (the least |dx| at a tie): the px that hold a triangle with a corner lip_shade.py shaded, in
each box and outside the three of lip_shade_row.py; the px that are half or more upper teeth in overTheUpperRow's box and half or more
lower teeth in underTheLowerRow's box. Beside them, STATED by the branch's records on game b09bcdfe5: lip_crest_lit.dd5a00a5.d (upper
row px in its box film 3,389, rough 3,199; lower row px film 1,213, rough 1,309) and lip_shade_row.b978ac38.u (px changed by the
shade: film left 327, right 286, upper 10, outside 0; rough left 30, right 108, upper 108, outside 0). The pairs of those records
are not the placed pair, so no number here is a bar."""
import sys
src = open('/tmp/vh/seam/shade_sum.py').read(); pre = src[src.index('import sys, io, json'):src.index("for nm, SET in ((")]
TIER = sys.argv[1]
sys.argv = ['x', f'public/assets/men/vince-head.{TIER}.glb', f'/tmp/vh/pw/laugh.{TIER}.json', 't', '200,250,1000,700', 'cam=0,1.25,0.898,-0.827,1.26,0,13.3']
exec(pre)
def pxshare(mask):
    full = np.zeros((HP * S, WP * S), bool); hh = min(mask.shape[0], HP * S - y0b); ww = min(mask.shape[1], WP * S - x0b); full[y0b:y0b + hh, x0b:x0b + ww] = mask[:hh, :ww]
    return full.reshape(HP, S, WP, S).mean((1, 3))
shT = np.zeros(len(T), bool); shT[:len(T0)] = shaded[T0].any(1)
SH = pxshare((tid >= 0) & shT[np.clip(tid, 0, None)]) > 0; UP = pxshare(shows == 5) >= 0.5; LO = pxshare(shows == 6) >= 0.5
B = {'theLeftCornersFold': [430, 410, 560, 530], 'theRightCornersFold': [690, 410, 790, 530], 'overTheUpperRow': [560, 410, 690, 530], 'underTheLowerRow': [520, 520, 720, 640]}
ys, xs = np.nonzero(SH); print(f"{TIER}: px that hold shaded skin {int(SH.sum())}, x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; px half or more upper teeth {int(UP.sum())}, x {np.nonzero(UP)[1].min()}..{np.nonzero(UP)[1].max()}, y {np.nonzero(UP)[0].min()}..{np.nonzero(UP)[0].max()}; lower teeth {int(LO.sum())}" + (f", x {np.nonzero(LO)[1].min()}..{np.nonzero(LO)[1].max()}, y {np.nonzero(LO)[0].min()}..{np.nonzero(LO)[0].max()}" if LO.any() else ""))
def read(dx, dy):
    ins = np.zeros(SH.shape, bool); r = {}
    for k, (a, b, c, d_) in B.items():
        r[k] = int(SH[b + dy:d_ + dy, a + dx:c + dx].sum())
        if k != 'underTheLowerRow': ins[b + dy:d_ + dy, a + dx:c + dx] = True
    a, b, c, d_ = B['overTheUpperRow']; u = int(UP[b + dy:d_ + dy, a + dx:c + dx].sum()); a, b, c, d_ = B['underTheLowerRow']; l = int(LO[b + dy:d_ + dy, a + dx:c + dx].sum())
    return r, int((SH & ~ins).sum()), u, l
best = None
for dx in range(-120, 21, 10):
    r, o, u, l = read(dx, 0); print(f"  dx {dx:+4d}, dy 0: shaded px left {r['theLeftCornersFold']:4d}, right {r['theRightCornersFold']:4d}, upper {r['overTheUpperRow']:4d}, under {r['underTheLowerRow']:4d}, OUTSIDE the three {o:4d}; upper teeth px in its box {u:5d}; lower teeth px in its box {l:5d}")
    if best is None or o < best[0] or (o == best[0] and abs(dx) < abs(best[1])): best = (o, dx)
for dy in range(-40, 41, 10):
    r, o, u, l = read(best[1], dy); print(f"  dx {best[1]:+4d}, dy {dy:+3d}: shaded px left {r['theLeftCornersFold']:4d}, right {r['theRightCornersFold']:4d}, upper {r['overTheUpperRow']:4d}, under {r['underTheLowerRow']:4d}, OUTSIDE the three {o:4d}; upper teeth px in its box {u:5d}; lower teeth px in its box {l:5d}")

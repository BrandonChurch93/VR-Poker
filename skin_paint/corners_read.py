"""corners_read.py <tier>: the mouth's own drawn corners on the laugh's still (lip_crest_lit.json's camera), from shade_sum.py's raster of
the placed pair on the page's read. A read, no draw. Written before its numbers:
 the opening = px of which half or more shows something behind the lips' line (skin behind the lips, teeth, gums, tongue, lining);
 its left corner = its least x (and the middle y of that column), its right corner = its greatest x (and that column's middle y);
 also: its least and greatest y, the line's own points' least and greatest x and y as projected (seen or not)."""
import sys
src = open('/tmp/vh/seam/shade_sum.py').read(); pre = src[src.index('import sys, io, json'):src.index("for nm, SET in ((")]
TIER = sys.argv[1]
sys.argv = ['x', f'public/assets/men/vince-head.{TIER}.glb', f'/tmp/vh/pw/laugh.{TIER}.json', 't', '200,250,1000,700', 'cam=0,1.25,0.898,-0.827,1.26,0,13.3']
exec(pre)
def pxshare(mask):
    full = np.zeros((HP * S, WP * S), bool); hh = min(mask.shape[0], HP * S - y0b); ww = min(mask.shape[1], WP * S - x0b); full[y0b:y0b + hh, x0b:x0b + ww] = mask[:hh, :ww]
    return full.reshape(HP, S, WP, S).mean((1, 3))
OP = pxshare(np.isin(shows, (3, 4, 5, 6, 7, 8, 9, 12))) >= 0.5
ys, xs = np.nonzero(OP); xl, xr = xs.min(), xs.max(); yl = ys[xs == xl]; yr = ys[xs == xr]
print(f"{TIER}: the opening {int(OP.sum())} px; left corner x {xl}, y {yl.min()}..{yl.max()} (middle {(yl.min()+yl.max())/2:.1f}); right corner x {xr}, y {yr.min()}..{yr.max()} (middle {(yr.min()+yr.max())/2:.1f}); y {ys.min()}..{ys.max()}; mm a px at the lips {mmpx:.3f}")
for x in range(xl, xr + 1, 20):
    c = ys[xs == x]; print(f"   column {x}: y {c.min()}..{c.max()}" if len(c) else f"   column {x}: none")
lx = (X[:nHead][line] + x0b) / S; ly = (Y[:nHead][line] + y0b) / S
print(f"   the line's own points {int(line.sum())}: x {lx.min():.1f}..{lx.max():.1f}, y {ly.min():.1f}..{ly.max():.1f}; the leftmost at ({lx.min():.1f}, {ly[lx.argmin()]:.1f}), the rightmost at ({lx.max():.1f}, {ly[lx.argmax()]:.1f})")
for k in (3, 4, 12, 5, 6, 7, 8, 9):
    m_ = pxshare(shows == k) >= 0.5
    if m_.any(): yy, xx = np.nonzero(m_); print(f"   {NAMES[k]}: {int(m_.sum())} px, x {xx.min()}..{xx.max()}, y {yy.min()}..{yy.max()}")

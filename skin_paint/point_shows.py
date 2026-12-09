"""point_shows.py <tier> <laugh|rest> <point> [<point> ...]: where a point of the placed head stands on the still and whether its
triangles show from the seat (shade_sum.py's raster on the page's own read; a read, no draw). Written before its numbers: for each
point its px place on the still, the count of its triangles, how many of them show at all, the area that shows in px (samples over
S squared), the px that hold any of it, and its COLOR_0."""
import sys
src = open('/tmp/vh/seam/shade_sum.py').read(); pre = src[src.index('import sys, io, json'):src.index("for nm, SET in ((")]
TIER, FACE = sys.argv[1:3]; PTS = [int(v) for v in sys.argv[3:]]
sys.argv = ['x', f'public/assets/men/vince-head.{TIER}.glb'] + ([f'/tmp/vh/pw/laugh.{TIER}.json', 't', '200,250,1000,700', 'cam=0,1.25,0.898,-0.827,1.26,0,13.3'] if FACE == 'laugh' else [f'/tmp/vh/pw/restb.{TIER}.json', 't', '540,200,760,440', 'cam=0,1.25,0.898,-0.859,1.23,0,70'])
exec(pre)
for p in PTS:
    mine = np.nonzero((T0 == p).any(1))[0]; m = (tid >= 0) & np.isin(tid, mine); ys, xs = np.nonzero(m); shown = sorted(set(tid[m].tolist()))
    px = set(zip(((ys + y0b) // S).tolist(), ((xs + x0b) // S).tolist()))
    print(f"{TIER} {FACE}: point {p} at px ({(X[p] + x0b) / S:.1f}, {(Y[p] + y0b) / S:.1f}); COLOR_0 {np.round(C[p][:3] * (255 if C.max() <= 1 else 1)).astype(int).tolist()}; triangles {len(mine)}, that show at all {len(shown)}; area that shows {m.sum() / S / S:.2f} px on {len(px)} px" + (f", x {min(q[1] for q in px)}..{max(q[1] for q in px)}, y {min(q[0] for q in px)}..{max(q[0] for q in px)}" if px else ""))

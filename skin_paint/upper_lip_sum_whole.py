"""upper_lip_sum_whole.py <tier> <line's row y> <lit still.png> <out folder>: upper_lip_sum.py's SUM WITH NO BUILD made again on
the WHOLE set of upper_lip_whole.py (film 181 points, rough 42), because the first set was cut by the reader's 28 columns and not by
the lip's width (Report 61's caution). No means is open (B5358 (6)); this is a sum's numbers, not a draw's; no bar is MET or NOT MET
by them. No head is built, no page is drawn, no file is made in the tree; its pictures are arithmetic on the held still in /dev/shm,
deleted after they are read.
THE RECIPE, written before any of its numbers was read (clock read 2:19:09 PM MT, Dec 9; what I had read before: Reports 58, 59, 62):
  everything is upper_lip_sum.py's (the values k = 1.00, 0.90, 0.80, 0.70, 0.60; the product in linear light by channel; the check
  that k = 1.00 gives back the held still byte for byte; the two readers as committed), but for two things:
  the set is upper_lip_whole.py's whole set, cut as that tool cuts it (the mouth's columns of x 590..700 where skin behind the lips
  shows within 12 rows of the line's row; in each the px row where the line begins and the two over it);
  px of x 652 and over keep their bytes: the stick stands there in the lit still and the raster does not draw it, so the sum cannot
  say them; the readers' 28 columns free of the stick and 11 middle columns are the numbers read, the 40 columns are not.
"""
import sys, os
TIER, LY, STILL, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
assert "references/approved" not in STILL and OUT.startswith("/dev/shm/")
src = open('/tmp/vh/seam/shade_sum.py').read(); pre = src[src.index('import sys, io, json'):src.index("for nm, SET in ((")]
sys.argv = ['x', f'public/assets/men/vince-head.{TIER}.glb', f'/tmp/vh/pw/restb.{TIER}.json', 't', '540,200,760,440', 'cam=0,1.25,0.898,-0.859,1.23,0,70']
exec(pre)
def cells(x, y): return (slice(y * S - y0b, (y + 1) * S - y0b), slice(x * S - x0b, (x + 1) * S - x0b))
pts = set()
for x in range(590, 701):
    top = None
    for y in range(LY - 12, LY + 13):
        if np.isin(shows[cells(x, y)], [3, 4, 12]).any(): top = y; break
    if top is None: continue
    for y in (top - 2, top - 1, top):
        c = cells(x, y); pts |= set(T0[tid[c][np.isin(shows[c], [1, 2])]].ravel().tolist())
pts = np.array(sorted(pts)); assert not line[pts].any() and not behind[pts].any()
lit = np.asarray(Image.open(STILL).convert("RGB")); texel = img[np.clip((mid[:, 1] * Hh).astype(int), 0, Hh - 1), np.clip((mid[:, 0] * Ww).astype(int), 0, Ww - 1)]
chT = np.isin(T0, pts).any(1); bx0, by0, bx1, by1 = 590, LY - 16, 651, LY + 8
print(f"{TIER}: the set {len(pts)} points; triangles with a corner in it {int(chT.sum())}; the box of the sum x {bx0}..{bx1}, y {by0}..{by1}")
os.makedirs(OUT, exist_ok=True)
for kk in (1.00, 0.90, 0.80, 0.70, 0.60):
    C2 = C.copy(); C2[pts, :3] = np.array([255, round(255 * kk), round(255 * kk)]) / 255.0; col2 = texel * C2[T0][:, :, :3].mean(1); new = lit.copy(); n = 0
    for y in range(by0, by1 + 1):
        for x in range(bx0, bx1 + 1):
            t = tid[y * S - y0b:(y + 1) * S - y0b, x * S - x0b:(x + 1) * S - x0b].ravel(); t = t[(t >= 0) & (t < len(T0))]
            if not len(t) or not chT[t].any(): continue
            a = lin(col[t]).mean(0); b_ = lin(col2[t]).mean(0); r = np.where(a > 0, b_ / np.maximum(a, 1e-12), 1.0)
            new[y, x] = np.clip(np.round(enc(lin(lit[y, x].astype(float)) * r)), 0, 255).astype(np.uint8); n += 1
    df = int((new != lit).any(2).sum()); p = f"{OUT}/{TIER}.k{int(round(kk * 100)):03d}.png"; Image.fromarray(new).save(p)
    print(f"{TIER} k {kk:.2f}: COLOR_0 (255,{round(255 * kk)},{round(255 * kk)}); px that show a changed triangle {n}; px whose bytes differ from the held still {df}; {p}")
    if kk == 1.00: assert df == 0, "the sum's own check: k 1.00 does not give back the still"

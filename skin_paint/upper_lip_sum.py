"""upper_lip_sum.py <tier> <line's row y> <lit still.png> <out folder>: A SUM WITH NO BUILD for means (a) of
scratch/upper_lip_red_rest.bars.txt (a DRAFT, not in force): what the held lit still at rest would read if the showing points in the
three rows over the lips' line took a redder COLOR_0. No head is built, no page is drawn, no file is made in the tree; the pictures
it writes are arithmetic on the held still, in the out folder (in /dev/shm), deleted after they are read.
THE RECIPE, written before any of its numbers was read (clock read 2:08:37 PM MT, Dec 9; what I had read before: Report 57's rows):
  the set: the distinct corner points of showing-skin triangles shown in px x 624..651, rows 1 to 3 over the line's row
  (upper_lip_points.py's set: film 103, rough 31; the tool asserts none is a line's own point or a point behind the lips);
  the values: COLOR_0 = (255, round(255 k), round(255 k)) for k = 1.00, 0.90, 0.80, 0.70, 0.60;
  a px's unlit colour is the mean, in linear light, over its 8 x 8 cells that show the head's mesh, of the texel at the cell's
  triangle's middle times the mean COLOR_0 of its three corners (shade_sum.py's);
  the summed still: each px's lit value in linear light times (its unlit colour with the set changed over its unlit colour as
  placed), by channel, written back as sRGB of 255, rounded, cut to 0..255; px that show no changed triangle keep their bytes;
  THE SUM'S OWN CHECK, before any other k is read: k = 1.00 gives back the held still byte for byte in the box; else nothing is read;
  the readers: lips_rest_outline.py <summed still> <name> 624 363 369 as committed on scratch (no recipe changed); lips_line_rest.py
  is run by hand on the two summed stills of one k afterwards.
WHAT THE SUM CANNOT SAY: the page's light is not a plain product (the grade MEN_SKIN_GRADE, the felt's bounce, the shine); the stick's
shadow; the points' colour is taken flat over a triangle. Its numbers are a sum's, not a draw's; no bar is MET or NOT MET by them.
"""
import sys, os
TIER, LY, STILL, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
assert "references/approved" not in STILL and OUT.startswith("/dev/shm/")
src = open('/tmp/vh/seam/shade_sum.py').read(); pre = src[src.index('import sys, io, json'):src.index("for nm, SET in ((")]
sys.argv = ['x', f'public/assets/men/vince-head.{TIER}.glb', f'/tmp/vh/pw/restb.{TIER}.json', 't', '540,200,760,440', 'cam=0,1.25,0.898,-0.859,1.23,0,70']
exec(pre)
XA, XB = 624, 651; pts = set()
for dy in (-3, -2, -1):
    y = LY + dy; sub = tid[y * S - y0b:(y + 1) * S - y0b, XA * S - x0b:(XB + 1) * S - x0b]; k = shows[y * S - y0b:(y + 1) * S - y0b, XA * S - x0b:(XB + 1) * S - x0b]
    pts |= set(T0[sub[np.isin(k, [1, 2])]].ravel().tolist())
pts = np.array(sorted(pts)); assert not line[pts].any() and not behind[pts].any()
lit = np.asarray(Image.open(STILL).convert("RGB")); texel = img[np.clip((mid[:, 1] * Hh).astype(int), 0, Hh - 1), np.clip((mid[:, 0] * Ww).astype(int), 0, Ww - 1)]
chT = np.isin(T0, pts).any(1); bx0, by0, bx1, by1 = 600, LY - 16, 680, LY + 8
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

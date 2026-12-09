"""lower_row_read.py <tier>: where the lower teeth stand against the lower lip's edge at the laugh's still (C6.21, tick 60; the page's read
of the weights and of the head's place; lip_crest_lit.json's camera). The placed pair, no draw. Written and committed before its numbers:
 A  in the head's own frame, mm, the pose laid: in each 5 mm stretch across (x from -30 to +30) the highest point of the lower teeth,
    the highest point of the head's skin that goes with the jaw (jawOpen's move down by more than 4 mm: the lower lip's crest), the
    difference (teeth minus crest; under 0 = the row's top stands under the crest), and how far the row's highest point stands behind
    the crest's highest point (z, mm).
 B  by the still's eye: the px the lower teeth's triangles cover when drawn alone (in px of the still, from 8 by 8 samples a px), and of
    those samples, by share, what stands in front and shows there (the raster's own names).
 C  the same A with jawOpen alone set to 0.5 and to 0.28, the other weights as the page lays them (the two laughs the branch's files
    name), as a read of what the jaw's weight alone does to A."""
import sys
src = open('/tmp/vh/seam/shade_sum.py').read(); pre = src[src.index('import sys, io, json'):src.index("for nm, SET in ((")]
TIER = sys.argv[1]
sys.argv = ['x', f'public/assets/men/vince-head.{TIER}.glb', f'/tmp/vh/pw/laugh.{TIER}.json', 't', '200,250,1000,700', 'cam=0,1.25,0.898,-0.827,1.26,0,13.3']
exec(pre)
hp = h["part"]; hT = h["T"]; lowT = num["teeth_lower"]; skin = num["skin"]
J = M.posed(g, {"jawOpen": 1.0}) - M.posed(g, {})
def A(wts, tag):
    Q = M.posed(g, wts) * 1000.0; lt = hp == lowT; lip = (hp == skin) & (J[:, 1] < -0.004)
    print(f"  A {tag}: lower teeth points {int(lt.sum())}, x {Q[lt,0].min():.1f}..{Q[lt,0].max():.1f} mm, y {Q[lt,1].min():.1f}..{Q[lt,1].max():.1f}, z {Q[lt,2].min():.1f}..{Q[lt,2].max():.1f}; skin points that go with the jaw {int(lip.sum())}")
    for a in range(-30, 30, 5):
        mt = lt & (Q[:, 0] >= a) & (Q[:, 0] < a + 5); ml = lip & (Q[:, 0] >= a) & (Q[:, 0] < a + 5)
        if not mt.any() or not ml.any(): print(f"     x {a:+3d}..{a+5:+3d}: teeth points {int(mt.sum())}, crest points {int(ml.sum())}: no reading"); continue
        it = np.nonzero(mt)[0][Q[mt, 1].argmax()]; il = np.nonzero(ml)[0][Q[ml, 1].argmax()]
        print(f"     x {a:+3d}..{a+5:+3d}: teeth's top y {Q[it,1]:7.2f}, crest's top y {Q[il,1]:7.2f}, teeth minus crest {Q[it,1]-Q[il,1]:+6.2f} mm; the teeth's top stands {Q[il,2]-Q[it,2]:5.2f} mm behind the crest's top")
print(f"{TIER}: jawOpen as the page lays it {w.get('jawOpen')}")
A(w, "as the page lays the laugh")
# B: the lower teeth's triangles drawn alone
alone = np.zeros(shows.shape, bool); kT = np.nonzero(kind[:len(hT)] == 6)[0]
for ti in kT:
    a, bb, c = T[ti]
    xa = max(int(np.floor(tx[ti].min())), 0); xb = min(int(np.ceil(tx[ti].max())), wd - 1); ya = max(int(np.floor(ty[ti].min())), 0); yb = min(int(np.ceil(ty[ti].max())), ht - 1)
    if xa > xb or ya > yb: continue
    den = (Y[bb] - Y[c]) * (X[a] - X[c]) + (X[c] - X[bb]) * (Y[a] - Y[c])
    if abs(den) < 1e-12: continue
    px, py = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
    la = ((Y[bb] - Y[c]) * (px - X[c]) + (X[c] - X[bb]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
    alone[ya:yb + 1, xa:xb + 1] |= (la >= 0) & (lb >= 0) & (lc >= 0)
ys, xs = np.nonzero(alone); n = int(alone.sum())
print(f"  B the lower teeth drawn alone: {n / (S * S):.0f} px of the still, x {(xs.min()+x0b)//S}..{(xs.max()+x0b)//S}, y {(ys.min()+y0b)//S}..{(ys.max()+y0b)//S}; what shows there, in px of the still:")
for k in np.unique(shows[alone]): print(f"       {NAMES[k]}: {int((shows[alone] == k).sum()) / (S * S):.0f} px ({100.0 * int((shows[alone] == k).sum()) / n:.1f} in 100)")
for jv in (0.5, 0.28):
    w2 = dict(w); w2["jawOpen"] = jv; A(w2, f"jawOpen alone set to {jv}")

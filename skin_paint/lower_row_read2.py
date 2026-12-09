"""lower_row_read2.py <tier> [shape=weight ...]: second recipe, written and committed before its numbers, because lower_row_read.py's A
failed (the skin that goes with the jaw is not the lower lip's crest alone; its A and C claim nothing). The placed pair, no draw; the
page's read of the laugh's still (C6.21, tick 60), lip_crest_lit.json's camera; any shape=weight given is laid over the page's weights.
 A2 by the still's eye, in each 20 px stretch of columns that holds px of the lower teeth drawn alone: the top row of the lower teeth
    drawn alone (8 by 8 samples a px, a px counts from half), the lowest row of the opening (px of which half or more shows something
    behind the lips' line), the difference in px and in mm at the lips (teeth's top minus the opening's lowest row; over 0 = the row's
    top stands under the opening's lower edge), and the px of the stretch that are half or more lower teeth as the still shows them.
 B  as lower_row_read.py's B: the px the lower teeth cover drawn alone and, by share, what shows there.
Run twice a tier: as the page lays the laugh; and with the laugh's weights of before as the joiner STATES them (his mail of 1:33 PM:
jawOpen 0.50, mouthLowerDown 0.50, mouthUpperUp 0.16, no mouthStretch), the head's place as today's."""
import sys
src = open('/tmp/vh/seam/shade_sum.py').read(); pre = src[src.index('import sys, io, json'):src.index("for nm, SET in ((")]
TIER = sys.argv[1]; EXTRA = sys.argv[2:]
sys.argv = ['x', f'public/assets/men/vince-head.{TIER}.glb', f'/tmp/vh/pw/laugh.{TIER}.json', 't', '200,250,1000,700', 'cam=0,1.25,0.898,-0.827,1.26,0,13.3'] + EXTRA
exec(pre)
hT = h["T"]; alone = np.zeros(shows.shape, bool)
for ti in np.nonzero(kind[:len(hT)] == 6)[0]:
    a, bb, c = T[ti]
    xa = max(int(np.floor(tx[ti].min())), 0); xb = min(int(np.ceil(tx[ti].max())), wd - 1); ya = max(int(np.floor(ty[ti].min())), 0); yb = min(int(np.ceil(ty[ti].max())), ht - 1)
    if xa > xb or ya > yb: continue
    den = (Y[bb] - Y[c]) * (X[a] - X[c]) + (X[c] - X[bb]) * (Y[a] - Y[c])
    if abs(den) < 1e-12: continue
    px, py = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
    la = ((Y[bb] - Y[c]) * (px - X[c]) + (X[c] - X[bb]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
    alone[ya:yb + 1, xa:xb + 1] |= (la >= 0) & (lb >= 0) & (lc >= 0)
def pxshare(mask):
    full = np.zeros((HP * S, WP * S), bool); hh = min(mask.shape[0], HP * S - y0b); ww = min(mask.shape[1], WP * S - x0b); full[y0b:y0b + hh, x0b:x0b + ww] = mask[:hh, :ww]
    return full.reshape(HP, S, WP, S).mean((1, 3))
AL = pxshare(alone) >= 0.5; OP = pxshare(np.isin(shows, (3, 4, 5, 6, 7, 8, 9, 12))) >= 0.5; LO = pxshare(shows == 6) >= 0.5
print(f"{TIER} {' '.join(EXTRA) if EXTRA else 'as the page lays the laugh'}: jawOpen {w.get('jawOpen')}, mouthLowerDownLeft {w.get('mouthLowerDownLeft')}, mouthUpperUpLeft {w.get('mouthUpperUpLeft')}, mouthStretchLeft {w.get('mouthStretchLeft')}; mm a px at the lips {mmpx:.3f}")
ya_, xa_ = np.nonzero(AL); yo, xo = np.nonzero(OP); print(f"  the opening {int(OP.sum())} px, x {xo.min()}..{xo.max()}, y {yo.min()}..{yo.max()}; px half or more lower teeth as the still shows them {int(LO.sum())}")
for x in range((xa_.min() // 20) * 20, xa_.max() + 1, 20):
    m1 = AL[:, x:x + 20]; m2 = OP[:, x:x + 20]
    if not m1.any() or not m2.any(): print(f"   A2 x {x}..{x+19}: teeth alone {int(m1.sum())} px, opening {int(m2.sum())} px: no reading"); continue
    t = np.nonzero(m1.any(1))[0].min(); o = np.nonzero(m2.any(1))[0].max()
    print(f"   A2 x {x}..{x+19}: teeth's top row {t}, the opening's lowest row {o}, teeth's top minus it {t - o:+4d} px ({(t - o) * mmpx:+6.2f} mm); lower teeth shown {int(LO[:, x:x + 20].sum())} px")
n = int(alone.sum()); ys, xs = np.nonzero(alone)
print(f"  B the lower teeth drawn alone: {n / (S * S):.0f} px of the still, x {(xs.min()+x0b)//S}..{(xs.max()+x0b)//S}, y {(ys.min()+y0b)//S}..{(ys.max()+y0b)//S}; what shows there:")
for k in np.unique(shows[alone]): print(f"       {NAMES[k]}: {int((shows[alone] == k).sum()) / (S * S):.0f} px ({100.0 * int((shows[alone] == k).sum()) / n:.1f} in 100)")

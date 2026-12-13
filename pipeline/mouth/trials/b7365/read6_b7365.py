#!/usr/bin/env python3
"""read6_b7365.py (B7365 (5), (6); WORDS_b7365.md pushed first; pushed before it runs; run ONCE; no page). (D7) at the seat's own eye on kept stills: px of
exactly 0, 0, 0 on rough's plain, film's control and my COPY of F2; beside it the dark under the upper teeth against the teeth, a column. It names no cause."""
import hashlib, time, numpy as np
from PIL import Image
from scipy import ndimage
t0 = time.time(); sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()[:16]
L9 = lambda M: 0.2126 * M[..., 0] + 0.7152 * M[..., 1] + 0.0722 * M[..., 2]
ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(int)
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
RP = '/dev/shm/mi/b7296/draw/rough_f46_c1_seat.plain.png'; RL = '/dev/shm/mi/b7251/draw/rough_f46_c1_seat.lift5.png'; FP = '/dev/shm/mi/b7325/draw/film_f46_c1_seat.plain.png'; FQ = '/dev/shm/mi/b7325/draw/film_f46_c1_seat.parts.png'; FL = '/dev/shm/mi/b7251/draw/film_f46_c1_seat.lift5.png'; F2 = '/dev/shm/mi/apcopy/F2.png'; B = '/dev/shm/mi/b6803/draw2'
assert (sha(RP), sha(FP), sha(F2), sha(RL), sha(FL)) == ('9da0ca59754e210a', 'cf80c7d9a17622e5', '3fb0dfb9e2d3dc1d', 'd5905d1d7876fc28', '0e37c7b324c90f47'), (sha(RP), sha(FP), sha(F2), sha(RL), sha(FL))
R, RLI, F, Q, FLI = ld(RP), ld(RL), ld(FP), ld(FQ), ld(FL); box = np.zeros(R.shape[:2], bool); box[529:554, 497:580] = True
PN = ['skin', 'upper teeth', 'lower teeth', 'tongue', 'gums', 'lining', 'hair', 'brow', 'unsorted', 'not changed', 'none of parts 1 to 5']
def rule(a): return (a[..., 1] - a[..., 0] >= 40) & (a[..., 1] - a[..., 2] >= 40)
bpl = ld(f'{B}/f46_c1_seat.png'); rl = np.full(R.shape[:2], 10)
for k in range(1, 6): rl[rule(ld(f'{B}/f46_c1_seat.part{k}.png')) & ~rule(bpl) & (rl == 10)] = k
SEEN = np.array([[252, 12, 20], [156, 220, 84], [-9999, -9999, -9999], [252, 36, 220], [244, 220, 100], [164, 220, 220], [236, 220, 220], [252, 148, 36]], float)
df = (Q != F).any(2); dist = np.sqrt(((Q[:, :, None, :].astype(float) - SEEN[None, None, :, :]) ** 2).sum(3)); near = dist.argmin(2); dmin = dist.min(2); fl = np.full(F.shape[:2], 9); fl[df & (dmin > 45)] = 8
for k in range(8): fl[df & (near == k) & (dmin <= 45)] = k
def blacks(name, A, lab, LI):
    z = (A == 0).all(2); m2 = A.max(2) <= 2; zb = z & box; ys, xs = np.where(zb)
    print(f"{name}: px of exactly 0, 0, 0: the whole still {int(z.sum())}, the box {int(zb.sum())}; px whose greatest channel is 2 or under: the whole still {int(m2.sum())}, the box {int((m2 & box).sum())}; 5 or under in the box {int(((A.max(2) <= 5) & box).sum())}")
    parts = {}; left = 0
    for y, x in zip(ys, xs):
        p = PN[lab[y, x]]; parts[p] = parts.get(p, 0) + 1; gone = bool((LI[y, x] != 0).any()); left += gone
    print(f"   by this tier's own mask: {parts}; of them, px that leave 0, 0, 0 in the lift's still: {left} of {len(ys)}; in the lift's still the box holds {int(((LI == 0).all(2) & box).sum())} px of 0, 0, 0")
    print('   places (x, y), part, what the lift\'s still reads there: ' + '; '.join(f"({x}, {y}) {PN[lab[y, x]]} {LI[y, x].tolist()}" for y, x in list(zip(ys, xs))[:14]) + (' ...' if len(ys) > 14 else ''))
    ob = z & ~box; yo, xo = np.where(ob); print(f"   px of 0, 0, 0 outside the box: {int(ob.sum())}" + (f"; x {xo.min()} to {xo.max()}, y {yo.min()} to {yo.max()}; within 40 px of the box: {int(ob[489:594, 457:620].sum())}" if ob.any() else ''))
    return [(int(x), int(y)) for y, x in zip(ys, xs)], parts, left
rz, rp, rleft = blacks("ROUGH's plain at c1", R, rl, RLI); fz, fp, fleft = blacks("FILM's control at c1", F, fl, FLI)
row('E1', sorted(rz) == [(498, 531), (579, 532)] and set(rp) == {'lining'}, "rough: 2 px of 0, 0, 0 in the box, at (498, 531) and (579, 532), both the lining's", f"{rz[:6]}, {rp}")
row('E2', 0 <= len(fz) <= 20, 'film: 3 px of 0, 0, 0 in the box (low 0, high 20)', len(fz))
row('E3', all(k in ('lining', 'unsorted') for k in fp), "film's px of 0, 0, 0 are the lining's or unsorted; 0 on the gums", fp)
lifts = {tuple(p): bool((RLI[p[1], p[0]] != 0).any()) for p in rz}; row('E5', lifts.get((579, 532)) is True and lifts.get((498, 531)) is False and (len(fz) == 0 or fleft * 2 >= len(fz)), "the lift: on rough (579, 532) leaves 0, 0, 0 and (498, 531) does not; on film at least half leave", f"rough {lifts}; film {fleft} of {len(fz)}")
im = Image.open(F2).convert('RGB'); CR = np.asarray(im.crop((1650, 480, 1940, 648))).astype(int); OB = np.asarray(im.crop((1706, 527, 1895, 588))).astype(int)
zc = int((CR == 0).all(2).sum()); i = np.unravel_index(CR.max(2).argmin(), CR.shape[:2]); j = np.unravel_index(OB.max(2).argmin(), OB.shape[:2])
print(f"My COPY of F2, the crop 290 by 168 at its own size: px of exactly 0, 0, 0: {zc}; greatest channel 2 or under: {int((CR.max(2) <= 2).sum())}; 5 or under: {int((CR.max(2) <= 5).sum())}; 10 or under: {int((CR.max(2) <= 10).sum())}; its darkest px {CR[i].tolist()}. The opening's box 189 by 61: 0, 0, 0: {int((OB == 0).all(2).sum())}; 5 or under: {int((OB.max(2) <= 5).sum())}; 10 or under: {int((OB.max(2) <= 10).sum())}; darkest {OB[j].tolist()}; least Lum {L9(OB).min():.1f}")
row('E4', zc <= 5 and (zc > 0 or CR[i].max() >= 3), "the copy: 0 px of 0, 0, 0 in the crop (low 0, high 5); its darkest px's greatest channel 3 or over", f"{zc}; darkest {CR[i].tolist()}")
# ---- beside it: the dark under the upper teeth against the teeth, a column ----
CP = np.asarray(im.crop((1706, 527, 1895, 588)).resize((83, 27), Image.BOX)).astype(float); luma = CP @ np.array([.299, .587, .114]); sat = (CP.max(2) - CP.min(2)) / np.maximum(1, CP.max(2)); m = (luma > 95) & (sat < 0.35); lab, n = ndimage.label(m); TC = lab == (1 + int(np.argmax(ndimage.sum(m, lab, range(1, n + 1)))))
def cols(A, T, name):
    dk = L9(A.astype(float)) < 32; ht, hd = [], []
    for x in range(T.shape[1]):
        ys = np.nonzero(T[:, x])[0]
        if len(ys): ht.append(len(ys)); hd.append(int(dk[ys.max() + 1:, x].sum()))
    ht, hd = np.array(ht), np.array(hd); r = hd.sum() / max(1, ht.sum()); print(f"   {name}: columns with teeth {len(ht)}; teeth px {int(ht.sum())}, middle a column {np.median(ht):.0f}; px under Lum 32 below them {int(hd.sum())}, middle a column {np.median(hd):.0f}; the dark over the teeth, the sums {r:.3f}; the middle of the columns' own ratios {np.median(hd / ht):.3f}; columns with no dark below {int((hd == 0).sum())}"); return r
print("BESIDE IT: the px under Lum 32 below the upper teeth against the teeth's px, a column (the copy in its 27 rows; the stills in rows 529 to 565, columns 497 to 579)")
win = (slice(529, 566), slice(497, 580)); rc = cols(CP, TC, 'the copy at 83 by 27'); rf = cols(F[win], (fl == 1)[win] & box[win], "film's control"); rr = cols(R[win], (rl == 1)[win] & box[win], "rough's plain")
row('E6', 0.9 <= rc <= 1.4 and 0.9 <= rf <= 1.4 and abs(rc - rf) < 0.3, 'the dark over the teeth: the copy 1.1, film 1.1 (low 0.9, high 1.4); they differ by under 0.3', f"the copy {rc:.3f}; film {rf:.3f}; rough {rr:.3f}")
print(f"seconds {time.time() - t0:.1f}")

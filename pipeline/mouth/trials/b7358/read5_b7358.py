#!/usr/bin/env python3
"""read5_b7358.py (B7358 (5); WORDS_b7358.md pushed first; pushed before it runs; run ONCE). By file alone, no page: what lies under the upper teeth in my COPY
of F2's laughing mouth at the seat's size and in film's control still, by ONE rule both sides; then the ONE colour by the words' rule. It names no cause."""
import hashlib, numpy as np
from PIL import Image
from scipy import ndimage
F2 = '/dev/shm/mi/apcopy/F2.png'; D = '/dev/shm/mi/b7325/draw'; LIM = 45
assert hashlib.sha256(open(F2, 'rb').read()).hexdigest()[:16] == '3fb0dfb9e2d3dc1d'
L9 = lambda M: 0.2126 * M[..., 0] + 0.7152 * M[..., 1] + 0.0722 * M[..., 2]
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
b = Image.open(F2).convert('RGB').crop((1706, 527, 1895, 588)); hgt = max(1, round(61 * 83 / 189)); CP = np.asarray(b.resize((83, hgt), Image.BOX)).astype(float)
PF = np.asarray(Image.open(f'{D}/film_f46_c1_seat.plain.png').convert('RGB')).astype(float); QF = np.asarray(Image.open(f'{D}/film_f46_c1_seat.parts.png').convert('RGB')).astype(float)
FI = PF[529:554, 497:580]; QB = QF[529:554, 497:580]
SEEN = np.array([[252, 12, 20], [156, 220, 84], [-9999, -9999, -9999], [252, 36, 220], [244, 220, 100], [164, 220, 220], [236, 220, 220], [252, 148, 36]], float)
df = (QB != FI).any(2); dist = np.sqrt(((QB[:, :, None, :] - SEEN[None, None, :, :]) ** 2).sum(3)); near = dist.argmin(2); dmin = dist.min(2); MT = df & (near == 1) & (dmin <= LIM); MG = df & (near == 4) & (dmin <= LIM)
def teeth(A):
    luma = A @ np.array([.299, .587, .114]); sat = (A.max(2) - A.min(2)) / np.maximum(1, A.max(2)); m = (luma > 95) & (sat < 0.35); lab, n = ndimage.label(m)
    if n == 0: return np.zeros(m.shape, bool), 0, 0
    sz = ndimage.sum(m, lab, range(1, n + 1)); return lab == (1 + int(np.argmax(sz))), int(m.sum()), n
def under(A, T):
    H, W = T.shape; dep = np.zeros((H, W), int)
    for x in range(W):
        ys = np.nonzero(T[:, x])[0]
        if len(ys):
            for y in range(ys.max() + 1, H):
                if not T[y, x]: dep[y, x] = y - ys.max()
    return dep
def say(A, m): 
    if not m.any(): return 'no px'
    l = L9(A[m]); return f"{int(m.sum())} px; mean R, G, B {[round(float(v), 1) for v in A[m].mean(0)]}; Lum mean {l.mean():.1f}, least {l.min():.1f}, quarter {np.percentile(l, 25):.1f}, middle {np.percentile(l, 50):.1f}, three quarters {np.percentile(l, 75):.1f}, greatest {l.max():.1f}; under Lum 32: {int((l < 32).sum())} ({(l < 32).mean():.3f}); under Lum 12: {int((l < 12).sum())} ({(l < 12).mean():.3f})"
def amap(A, T, name):
    l = L9(A); print(f"   map of {name}: T the teeth's piece; else Lum: 0 under 12, 1 12 to 32, 2 32 to 64, 3 64 to 128, 4 128 and over")
    for y in range(A.shape[0]): print('   ' + ''.join('T' if T[y, x] else '01234'[int(np.searchsorted([12, 32, 64, 128], l[y, x], side='right'))] for x in range(A.shape[1])))
print(f"the copy's box brought to {CP.shape[1]} by {CP.shape[0]}: {CP.shape[0] * CP.shape[1]} px; under Lum 32: {int((L9(CP) < 32).sum())}; under Lum 12: {int((L9(CP) < 12).sum())}")
row('C1', CP.shape[:2] == (27, 83) and int((L9(CP) < 32).sum()) == 435, '83 by 27, 2,241 px; 435 under Lum 32', f"{CP.shape[1]} by {CP.shape[0]}; {int((L9(CP) < 32).sum())}")
TC, nc, pc = teeth(CP); cols = int(TC.any(0).sum()); print(f"the copy's teeth by the rule: px by the rule {nc} in {pc} pieces; the largest piece {int(TC.sum())} px, {cols} columns, rows {np.nonzero(TC.any(1))[0].min() if TC.any() else None} to {np.nonzero(TC.any(1))[0].max() if TC.any() else None}")
row('C2', int(TC.sum()) >= 300 and cols >= 50, 'a piece of 300 px or more, 50 columns or more', f"{int(TC.sum())} px, {cols} columns")
TF, nf, pf = teeth(FI); sh = float((TF & MT).sum()) / max(1, int(TF.sum())); print(f"film's teeth by the rule: px by the rule {nf} in {pf} pieces; the largest piece {int(TF.sum())} px, {int(TF.any(0).sum())} columns; of it film's mask's upper teeth {int((TF & MT).sum())} ({sh:.3f}); the mask's upper teeth in the box {int(MT.sum())}")
row('C3', sh >= 0.8, "80 of 100 or more of the piece are film's mask's upper teeth", f"{sh:.3f}")
if sh < 0.8: TF = MT; print("   film's teeth are the MASK's from here (the words' rule)")
amap(CP, TC, 'the copy'); amap(FI, TF, "film's control")
dc, dfm = under(CP, TC), under(FI, TF); BC = (dc >= 2) & (dc <= 5); BF = (dfm >= 2) & (dfm <= 5); BFG = BF & MG
print(f"THE BAND (2 to 5 rows under the teeth), the copy: {say(CP, BC)}"); print(f"THE BAND, film's control: {say(FI, BF)}"); print(f"   of film's band, the px film's mask gives to the gums: {say(FI, BFG)}"); print(f"   film's gums px of the box by the mask: {say(FI, MG)}")
for d in range(1, 11): print(f"   row {d} under the teeth: the copy: {say(CP, dc == d)[:118]} | film: {say(FI, dfm == d)[:118]}")
lc, lf = L9(CP[BC]), L9(FI[BF]); row('C4', lc.mean() >= lf.mean() + 10 and (lc < 32).mean() < (lf < 32).mean(), "the copy's band's mean Lum is over film's by 10 or more; its share under Lum 32 is under film's", f"mean Lum {lc.mean():.1f} against {lf.mean():.1f}; share {(lc < 32).mean():.3f} against {(lf < 32).mean():.3f}")
row('C5', (lf < 32).mean() >= 0.8, "80 of 100 or more of film's band under Lum 32", f"{(lf < 32).mean():.3f}")
lin = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4); srgb = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.clip(l, 0, None) ** (1 / 2.4) - 0.055)
def summed(px, new): gain = np.array(new, float) / np.array([115., 29., 29.]); return np.rint(np.clip(srgb(np.clip(lin(px / 255) * gain, 0, 1)), 0, 1) * 255)
Lc = float(lc.mean()); Lf = float(L9(FI[BFG]).mean()); S = summed(FI[BFG], (168, 88, 88)); Ls = float(L9(S).mean()); low = Lf + 0.380 * (Ls - Lf)
print(f"THE RULE: Lc (the copy's band) {Lc:.1f}; Lf (film's band's gums px) {Lf:.1f}; Ls (the sum at 168, 88, 88) {Ls:.1f}, its mean R, G, B {[round(float(v), 1) for v in S.mean(0)]}, under Lum 32 by the sum {int((L9(S) < 32).sum())} of {len(S)}; the low forecast {low:.1f}")
cm, fm = CP[BC].mean(0), FI[BFG].mean(0); k3 = np.clip(np.rint(np.array([115., 29., 29.]) * lin(cm / 255) / np.maximum(lin(fm / 255), 1e-9)), 0, 255).astype(int).tolist()
S3 = summed(FI[BFG], k3); print(f"   (K3)'s colour, printed whether taken or not: {k3}; by the sum the band's mean R, G, B {[round(float(v), 1) for v in S3.mean(0)]}, mean Lum {L9(S3).mean():.1f}, under Lum 32 {int((L9(S3) < 32).sum())} of {len(S3)}")
if Lc < Lf + 2: out = 'K1'; print("(K1): the copy does not bear a lift out. STOP; no start. THE COLOUR: none")
elif Lc >= low: out = 'K2'; print("(K2): 168, 88, 88 STANDS. THE COLOUR: 168, 88, 88")
else: out = 'K3'; print(f"(K3): THE COLOUR: {', '.join(map(str, k3))}")
row('C6', out == 'K2', '(K2): 168, 88, 88 stands', out)
gall = FI[MG]; col = (168, 88, 88) if out == 'K2' else tuple(k3); SA = summed(gall, col); print(f"   by the SUM at {col}, film's 401 gums px of the box: under Lum 32 {int((L9(SA) < 32).sum())} (now {int((L9(gall) < 32).sum())}); mean R, G, B {[round(float(v), 1) for v in SA.mean(0)]}")

#!/usr/bin/env python3
# laugh_b7244.py (B7244 (3), (4); WORDS_b7244.md and its addition pushed first; pushed before it runs). By file alone: b6338's kept stills of Sal's
# laugh at the seat's own eye (rough, film; the tip's pair), the kept pair of Vince's frame 46, b6374's painted stills, and COPIES of the approved
# F1 and F2 under /dev/shm (never the approved files). Rows (X0) to (X9). Class pictures under /dev/shm/mi/b7244 (unpushed). It names no cause.
import os, json, hashlib, time, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ni
t0 = time.time(); O = '/dev/shm/mi/b7244'; os.makedirs(O, exist_ok=True)
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()[:16]; ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(float)
L9 = lambda M: 0.2126 * M[..., 0] + 0.7152 * M[..., 1] + 0.0722 * M[..., 2]; L6 = lambda M: 0.299 * M[..., 0] + 0.587 * M[..., 1] + 0.114 * M[..., 2]
gm = lambda M: np.minimum(M[..., 1] - M[..., 0], M[..., 1] - M[..., 2]); zc = lambda M: int((M.max(-1) == 0).sum())
def darkrule(c, low=True):
    lum = L9(c); mx, mn = c.max(-1), c.min(-1); sat = (mx - mn) / np.maximum(mx, 1); d = (lum < 60) & (sat > 0.6) & ((c[..., 1] - c[..., 2]) < 0.18 * c[..., 0] + 3)
    return d | (lum < 4) if low else d
toothrule = lambda c: (c[..., 1] > 0.78 * c[..., 0]) & (c[..., 2] > 0.5 * c[..., 0]) & (L9(c) > 70)
u = lambda a, t: int((a < t).sum())
def st(l): return f"{l.size} px, mean Lum {l.mean():.2f}, middle {np.median(l):.2f}, least {l.min():.1f}, greatest {l.max():.1f}; under Lum 12: {u(l, 12)} ({(l < 12).mean():.3f}); under 32: {u(l, 32)}; under 40: {u(l, 40)}"
def boxcounts(c): l = L9(c); return [u(l, 12), u(l, 32), u(l, 40), zc(c), l.size]
def small(img, box, w):
    b = img.crop(box); h = max(1, round(b.size[1] * w / b.size[0])); return np.asarray(b.resize((w, h), Image.BOX)).astype(float)
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
SR, SF, F1, F2, VP, VL = '/dev/shm/mi/b6338/draw/c3_seat.png', '/dev/shm/mi/b6338f/draw/c3_seat.png', '/dev/shm/mi/b7194/F1.png', '/dev/shm/mi/apcopy/F2.png', '/dev/shm/mi/b7118/draw/f46_c1_seat.plain.png', '/dev/shm/mi/b7118/draw/f46_c1_seat.lift5.png'
h = [sha(f) for f in (SR, SF, F1, F2, VP)]; print('hashes: Sal rough, Sal film, F1, F2, Vince plain: ' + ', '.join(h) + f'; Vince lift {sha(VL)}')

# ---- F1 (b7194's own reading, tz4's rule) ----
im1 = ld(F1); x0, y0, x1, y1 = 1640, 470, 1900, 590; c = im1[y0:y1, x0:x1]
def f1dark(low):
    d0 = darkrule(c, low); d0[:, 1850 - x0:] = False; lb, _ = ni.label(d0); return lb == lb[530 - y0, 1760 - x0]
dk1o, dk1 = f1dark(False), f1dark(True); l1 = L9(c)[dk1]
t = toothrule(c); lb2, n2 = ni.label(t); near = ni.binary_dilation(dk1o, iterations=4); ys = np.nonzero(dk1o)[0]; mid = (ys.min() + ys.max()) / 2; up1 = np.zeros_like(dk1); lo1 = np.zeros_like(dk1)
for k in range(1, n2 + 1):
    m = lb2 == k
    if (near & m).any() and 20 <= m.sum() < 6000: (up1 if np.nonzero(m)[0].mean() < mid else lo1)[m] = True
op1 = dk1o | up1 | lo1; F1op = int(op1.sum()); F1box = (1698, 500, 1874, 554)
print(f"==== F1's laugh (b7194's reading): the dark behind by b7194's rule {int(dk1o.sum())} px; with 'Lum under 4 is dark' added {int(dk1.sum())} px: {st(l1)}; exactly 0, 0, 0: {zc(c[dk1])}")
print(f"   the opening {F1op} px, 176 by 54; the upper row {int(up1.sum())} px ({up1.sum() / F1op:.3f} of the opening), greatest column {int(up1.sum(0).max())}; the lower row {int(lo1.sum())} px ({lo1.sum() / F1op:.3f}); the opening's greatest column {int(op1.sum(0).max())}; the upper's greatest over it {up1.sum(0).max() / op1.sum(0).max():.3f}; the dark over the opening {dk1o.sum() / F1op:.3f}; width over height {176 / 54:.2f}")
P1 = Image.open(F1).convert('RGB')

# ---- Sal's stills ----
bx0, by0, bx1, by1, sx, sy, cig = 495, 505, 601, 546, 530, 528, 562; S = {}
for nm, f in (('rough', SR), ('film', SF)):
    A = ld(f); cc = A[by0:by1, bx0:bx1]; d0 = darkrule(cc); d0[:, cig - bx0:] = False; lb, n = ni.label(d0); sd = lb[sy - by0, sx - bx0]
    print(f"==== Sal, {nm}, c3_seat ({A.shape[1]} by {A.shape[0]}): search box x {bx0}..{bx1 - 1}, y {by0}..{by1 - 1}; seed ({sx}, {sy}) colour {A[sy, sx].astype(int).tolist()} Lum {L9(A)[sy, sx]:.1f}; dark pieces in the box {n}; the seed is dark: {bool(sd > 0)}")
    if sd == 0: S[nm] = None; continue
    dk = lb == sd; ys = np.nonzero(dk)[0]; mid = (ys.min() + ys.max()) / 2; t = toothrule(cc); t[:, cig - bx0:] = False; lb2, n2 = ni.label(t); near = ni.binary_dilation(dk, iterations=2); up = np.zeros_like(dk); lo = np.zeros_like(dk); kept = 0
    for k in range(1, n2 + 1):
        m = lb2 == k
        if (near & m).any() and m.sum() >= 3: kept += 1; (up if np.nonzero(m)[0].mean() < mid else lo)[m] = True
    op = dk | up | lo; yy, xx = np.nonzero(op); X0, X1, Y0, Y1 = int(xx.min() + bx0), int(xx.max() + bx0), int(yy.min() + by0), int(yy.max() + by0); W, H = X1 - X0 + 1, Y1 - Y0 + 1; l = L9(cc)[dk]
    otherdark = int(d0.sum() - dk.sum()); dstrict = int((darkrule(cc, False)[dk]).sum())
    print(f"   the dark (the seed's piece, cut at the cigar's x {cig}): {st(l)}; exactly 0, 0, 0: {zc(cc[dk])}; of them dark by b7194's rule without the addition: {dstrict}; other dark px in the box left of the cigar: {otherdark}; its box x {np.nonzero(dk)[1].min() + bx0}..{np.nonzero(dk)[1].max() + bx0}, y {ys.min() + by0}..{ys.max() + by0}; commonest colours {[(list(map(int, k)), int(v)) for k, v in sorted({tuple(p): int((cc[dk] == p).all(-1).sum()) for p in np.unique(cc[dk], axis=0)}.items(), key=lambda kv: -kv[1])[:6]]}")
    print(f"   teeth's pieces kept {kept} of {n2}; the upper row {int(up.sum())} px, columns {int((up.sum(0) > 0).sum())}, greatest column {int(up.sum(0).max()) if up.any() else 0}, mean Lum {L9(cc)[up].mean() if up.any() else 0:.1f}; the lower row {int(lo.sum())} px, columns {int((lo.sum(0) > 0).sum())}")
    print(f"   the opening (the dark and the rows): {int(op.sum())} px; box x {X0}..{X1}, y {Y0}..{Y1} ({W} by {H} px); columns {int((op.sum(0) > 0).sum())}; greatest column {int(op.sum(0).max())}; width over height {W / H:.2f}")
    sb = A[Y0:Y1 + 1, X0:X1 + 1]; f1s = small(P1, F1box, W); a, b = boxcounts(sb), boxcounts(f1s)
    print(f"   the opening's box, {a[4]} px: under Lum 12: {a[0]} ({a[0] / a[4]:.3f}); under 32: {a[1]} ({a[1] / a[4]:.3f}); under 40: {a[2]} ({a[2] / a[4]:.3f}); exactly 0, 0, 0: {a[3]}")
    print(f"   F1's opening's box brought to {W} px of width ({f1s.shape[1]} by {f1s.shape[0]} = {b[4]} px): under Lum 12: {b[0]} ({b[0] / b[4]:.3f}); under 32: {b[1]} ({b[1] / b[4]:.3f}); under 40: {b[2]} ({b[2] / b[4]:.3f}); exactly 0, 0, 0: {b[3]}")
    print(f"   Sal's over F1's, px: under 12: {a[0] / max(b[0], 1):.2f}; under 32: {a[1] / max(b[1], 1):.2f}; under 40: {a[2] / max(b[2], 1):.2f} | by the box's share: {a[0] / a[4] / max(b[0] / b[4], 1e-9):.2f}; {a[1] / a[4] / max(b[1] / b[4], 1e-9):.2f}; {a[2] / a[4] / max(b[2] / b[4], 1e-9):.2f}")
    print(f"   shares, Sal {nm} beside F1: the dark over the opening {dk.sum() / op.sum():.3f} | {dk1o.sum() / F1op:.3f}; the upper row over the opening {up.sum() / op.sum():.3f} | {up1.sum() / F1op:.3f}; the upper's greatest column over the opening's {(up.sum(0).max() if up.any() else 0) / op.sum(0).max():.3f} | {up1.sum(0).max() / op1.sum(0).max():.3f}; the lower row over the opening {lo.sum() / op.sum():.3f} | {lo1.sum() / F1op:.3f}; width over height {W / H:.2f} | {176 / 54:.2f}; the dark's mean Lum {l.mean():.2f} | {l1.mean():.2f}; middle {np.median(l):.2f} | {np.median(l1):.2f}")
    S[nm] = dict(W=W, H=H, dark=int(dk.sum()), dshare=dk.sum() / op.sum(), dmean=l.mean(), dz=zc(cc[dk]), ushare=up.sum() / op.sum(), ug=(up.sum(0).max() if up.any() else 0) / op.sum(0).max(), lo=int(lo.sum()), r12=a[0] / max(b[0], 1), r40=a[2] / max(b[2], 1))
    v = cc.astype(np.uint8); cls = v.copy(); cls[up] = (255, 0, 0); cls[lo] = (0, 255, 0); cls[dk] = (255, 255, 0); k = 8
    P = Image.fromarray(np.concatenate([v, cls], 0)).resize((cc.shape[1] * k, cc.shape[0] * 2 * k), Image.NEAREST); dr = ImageDraw.Draw(P)
    for off in (0, cc.shape[0] * k): dr.rectangle([(X0 - bx0) * k, (Y0 - by0) * k + off, (X1 - bx0 + 1) * k - 1, (Y1 - by0 + 1) * k - 1 + off], outline=(255, 255, 255), width=2); dr.line([(cig - bx0) * k, off, (cig - bx0) * k, off + cc.shape[0] * k], fill=(0, 255, 255))
    P.save(os.path.join(O, f'classes_sal_{nm}.png'))

# ---- Vince beside F2 ----
A, F = ld(VP), ld(VL); d = json.load(open('/dev/shm/mi/b6374/draw/print.json')); c1 = d['cells'][0]; assert c1['key'] == 'c1_seat'; A0 = ld(c1['plain']); P5 = (gm(ld(c1['parts']['5']['file'])) >= 40) & ~(gm(A0) >= 40)
vb = (slice(529, 554), slice(497, 580)); va, vf = boxcounts(A[vb]), boxcounts(F[vb]); a5, f5 = L9(A)[P5], L9(F)[P5]
print(f"==== Vince, frame 46, c1: the lining's {int(P5.sum())} px: the plain mean Lum {a5.mean():.2f}, middle {np.median(a5):.2f}; the lift still mean {f5.mean():.2f}, middle {np.median(f5):.2f}; the box x 497..579, y 529..553 ({va[4]} px) under Lum 12, 32, 40: the plain {va[:3]}, the lift still {vf[:3]}; exactly 0, 0, 0: {va[3]}, {vf[3]}")
im2 = ld(F2); cx0, cy0, cx1, cy1 = 1650, 480, 1940, 648; c2 = im2[cy0:cy1, cx0:cx1]; lu = L6(c2); pale = (c2.min(-1) >= 170) & ((c2.max(-1) - c2.min(-1)) <= 60); om = (lu < 70) | pale
lb, n = ni.label(om, structure=np.ones((3, 3), int)); sz = ni.sum(om, lb, range(1, n + 1)); op2 = lb == int(np.argmax(sz)) + 1; yy, xx = np.nonzero(op2); ox0, ox1, oy0, oy1 = int(xx.min()), int(xx.max()), int(yy.min()), int(yy.max()); W2, H2 = ox1 - ox0 + 1, oy1 - oy0 + 1
print(f"==== F2's laugh (crop x {cx0}..{cx1 - 1}, y {cy0}..{cy1 - 1}): the opening by b6423's rule {int(op2.sum())} px; x {ox0}..{ox1} of the crop ({ox0 + cx0}..{ox1 + cx0}), y {oy0}..{oy1} ({oy0 + cy0}..{oy1 + cy0}): {W2} by {H2} px")
bb = c2[oy0:oy1 + 1, ox0:ox1 + 1]
def f2dark(low):
    d0 = darkrule(bb, low); lbd, nd = ni.label(d0); szd = ni.sum(d0, lbd, range(1, nd + 1)); keep = np.isin(lbd, [i + 1 for i, s in enumerate(szd) if s >= 20]); return keep, nd, int(sum(1 for s in szd if s >= 20))
dk2o, _, _ = f2dark(False); dk2, nd, nk = f2dark(True); l2 = L9(bb)[dk2]; inop = int((dk2 & op2[oy0:oy1 + 1, ox0:ox1 + 1]).sum())
print(f"   F2's dark (b7194's rule and 'Lum under 4', pieces of 20 px or more in the opening's box; {nk} of {nd} pieces kept): {st(l2)}; exactly 0, 0, 0: {zc(bb[dk2])}; by b7194's rule without the addition {int(dk2o.sum())} px; of the dark px inside the opening's own px {inop}; the dark over the opening's px {dk2.sum() / op2.sum():.3f}")
bl = L9(bb); print(f"   F2's opening's box at its own size, {bl.size} px: under Lum 12: {u(bl, 12)} ({(bl < 12).mean():.3f}); under 32: {u(bl, 32)} ({(bl < 32).mean():.3f}); under 40: {u(bl, 40)} ({(bl < 40).mean():.3f}); exactly 0, 0, 0: {zc(bb)}; by luma (0.299, 0.587, 0.114) in the whole crop under 12: {u(lu, 12)} (b6423: 414)")
f2s = small(Image.open(F2).convert('RGB'), (ox0 + cx0, oy0 + cy0, ox1 + cx0 + 1, oy1 + cy0 + 1), 83); b = boxcounts(f2s)
print(f"   F2's opening's box brought to Vince's 83 px of width ({f2s.shape[1]} by {f2s.shape[0]} = {b[4]} px): under Lum 12: {b[0]} ({b[0] / b[4]:.3f}); under 32: {b[1]} ({b[1] / b[4]:.3f}); under 40: {b[2]} ({b[2] / b[4]:.3f}); exactly 0, 0, 0: {b[3]}; least Lum {L9(f2s).min():.1f}")
print(f"   beside Vince's box of {va[4]} px: the plain {va[0]} ({va[0] / va[4]:.3f}), {va[1]} ({va[1] / va[4]:.3f}), {va[2]} ({va[2] / va[4]:.3f}); the lift still {vf[0]}, {vf[1]}, {vf[2]} | the plain's over F2's: under 12: {va[0] / max(b[0], 1):.2f}; under 32: {va[1] / max(b[1], 1):.2f}; under 40: {va[2] / max(b[2], 1):.2f} | the lift still's over F2's: {vf[0] / max(b[0], 1):.2f}; {vf[1] / max(b[1], 1):.2f}; {vf[2] / max(b[2], 1):.2f}")
print(f"   the dark's share of the opening's px: Vince 155 of 941 = 0.165; F2 {int(dk2.sum())} of {int(op2.sum())} = {dk2.sum() / op2.sum():.3f}")
m2, md2 = l2.mean(), np.median(l2); print(f"   F2's dark's mean Lum {m2:.2f}: from the plain's {a5.mean():.2f}: {abs(m2 - a5.mean()):.2f}; from the lift still's {f5.mean():.2f}: {abs(f5.mean() - m2):.2f} | middle {md2:.2f}: from the plain's {np.median(a5):.2f}: {abs(md2 - np.median(a5)):.2f}; from the lift still's {np.median(f5):.2f}: {abs(np.median(f5) - md2):.2f}")
v = bb.astype(np.uint8); cls = v.copy(); cls[dk2] = (255, 255, 0); k = 4; Image.fromarray(np.concatenate([v, cls], 0)).resize((bb.shape[1] * k, bb.shape[0] * 2 * k), Image.NEAREST).save(os.path.join(O, 'classes_f2.png'))
v = c2.astype(np.uint8); cls = v.copy(); cls[op2] = (0, 255, 255); Image.fromarray(np.concatenate([v, cls], 0)).resize((c2.shape[1] * 3, c2.shape[0] * 6), Image.NEAREST).save(os.path.join(O, 'opening_f2.png'))

dt = time.time() - t0; R, Fm = S.get('rough'), S.get('film')
row('X0', dt < 20 and h == ['3af072e0a68d5711', '7ed40e6b2399ce8c', 'bb137d2b8b30864b', '3fb0dfb9e2d3dc1d', '9da0ca59754e210a'], 'exit 0, under 20 s; the five hashes', f"{dt:.1f} s; {h}")
row('X1', int(dk1o.sum()) == 3284 and round(L9(c)[dk1o].mean(), 2) == 9.48 and int(P5.sum()) == 155 and round(a5.mean(), 2) == 7.93 and round(float(np.median(a5)), 2) == 0.85 and va[:3] == [173, 277, 335] and int(op2.sum()) == 3610 and (W2, H2) == (189, 61), "F1's dark 3,284 px, mean Lum 9.48; Vince's lining 155 px, mean 7.93, middle 0.85; Vince's box 173, 277, 335; F2's opening 3,610 px, 189 by 61", f"{int(dk1o.sum())}, {L9(c)[dk1o].mean():.2f} (with the addition {int(dk1.sum())} px); {int(P5.sum())}, {a5.mean():.2f}, {np.median(a5):.2f}; {va[:3]}; {int(op2.sum())}, {W2} by {H2}")
n2d = int(dk2.sum()); s2 = n2d / op2.sum(); u12 = (l2 < 12).mean()
row('X2', 1500 <= n2d <= 2900 and 0.42 <= s2 <= 0.80 and 14 <= m2 <= 26 and 13 <= md2 <= 22 and 0.08 <= u12 <= 0.30 and zc(bb[dk2]) == 0, "F2's dark 1,500 to 2,900 px, 0.42 to 0.80 of the opening's; mean Lum 14 to 26; middle 13 to 22; 0.08 to 0.30 under Lum 12; 0 px of exactly 0, 0, 0", f"{n2d} px, {s2:.3f}; mean {m2:.2f}; middle {md2:.2f}; {u12:.3f}; exactly 0, 0, 0: {zc(bb[dk2])}")
row('X3', 80 <= b[0] <= 170 and 380 <= b[1] <= 540 and 480 <= b[2] <= 620 and b[0] < va[0] and b[1] > va[1] and b[2] > va[2], "F2 at Vince's size under Lum 12: 80 to 170; under 32: 380 to 540; under 40: 480 to 620; fewer under 12 than the plain's 173, more under 32 and 40 (277, 335)", f"{b[0]}, {b[1]}, {b[2]} (box {f2s.shape[1]} by {f2s.shape[0]})")
row('X4', abs(f5.mean() - m2) < abs(m2 - a5.mean()) and abs(np.median(f5) - md2) < abs(md2 - np.median(a5)), "F2's dark's mean Lum stands nearer the lift still's than the plain's; by the middles too", f"mean: {abs(f5.mean() - m2):.2f} from the lift still's, {abs(m2 - a5.mean()):.2f} from the plain's; middle: {abs(np.median(f5) - md2):.2f}, {abs(md2 - np.median(a5)):.2f}")
if R:
    row('X5', 50 <= R['W'] <= 70 and 10 <= R['H'] <= 20, "Sal's opening, rough: 50 to 70 px wide, 10 to 20 px tall", f"{R['W']} by {R['H']}")
    row('X6', 60 <= R['dark'] <= 250 and 0.15 <= R['dshare'] <= 0.45 and 4 <= R['dmean'] <= 20 and R['dz'] <= 5, "Sal's dark, rough: 60 to 250 px; 0.15 to 0.45 of the opening's px; mean Lum 4 to 20; exactly 0, 0, 0: 0 to 5", f"{R['dark']} px; {R['dshare']:.3f}; mean {R['dmean']:.2f}; exactly 0, 0, 0: {R['dz']}")
    row('X7', 0.35 <= R['ushare'] <= 0.65 and 0.5 <= R['ug'] <= 0.9, "Sal's upper row, rough: 0.35 to 0.65 of the opening's px; its greatest column over the opening's 0.5 to 0.9", f"{R['ushare']:.3f}; {R['ug']:.3f}")
    row('X8', 0.2 <= R['r12'] <= 0.7 and 0.3 <= R['r40'] <= 0.9, "Sal's box beside F1's at one size: under Lum 12 0.2 to 0.7 of F1's; under 40 0.3 to 0.9", f"{R['r12']:.2f}; {R['r40']:.2f}")
    if Fm: row('X9', abs(Fm['W'] - R['W']) <= 3 and abs(Fm['dark'] - R['dark']) <= 0.25 * R['dark'], "the film's opening width within 3 px of the rough's; its dark's px within 25 in 100", f"width {Fm['W']} against {R['W']}; dark {Fm['dark']} against {R['dark']}")
    row('X+', R['lo'] == 0 and (Fm is None or Fm['lo'] == 0), "by tz4's rule the lower row at weight 0 has 0 px in both stills", f"rough {R['lo']}; film {Fm['lo'] if Fm else 'not read'}")
else: print("(X5) to (X9): NOT READ: the seed is not dark by the rule in the rough still")
print(f"{time.time() - t0:.1f} s")

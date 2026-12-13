#!/usr/bin/env python3
"""read9_b7390.py (B7390 (5); WORDS_b7390.md pushed first; pushed before it runs; run ONCE; kept stills only; no page). In columns 544 to 549 of the two stills
of the px read: (a) the px read's own rule; (b) rows 543 to 553 by Lum in three classes with mean colours; (c) the part of each px by the tier's own mask, and a
small map. It names no cause."""
import hashlib, os, time, numpy as np
from PIL import Image
t0 = time.time(); sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()[:16]
L9 = lambda M: 0.2126 * M[..., 0] + 0.7152 * M[..., 1] + 0.0722 * M[..., 2]
ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(int)
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
RP = '/dev/shm/mi/b7296/draw/rough_f46_c1_seat.plain.png'; FP = '/dev/shm/mi/b7325/draw/film_f46_c1_seat.plain.png'; FQ = '/dev/shm/mi/b7325/draw/film_f46_c1_seat.parts.png'; B = '/dev/shm/mi/b6803/draw2'
PN = ['skin', 'upper teeth', 'lower teeth', 'tongue', 'gums', 'lining', 'hair', 'brow', 'unsorted', 'not changed', 'none of parts 1 to 5']; LT = 'S12TGLHB?=.'
C0, C1, R0, R1 = 544, 549, 543, 553; FILE = {'film': (1.801, 535.78, 542.23, 553.83, 554.29), 'rough': (1.433, 535.27, 542.87, 553.77, 554.73)}
def rule(a): return (a[..., 1] - a[..., 0] >= 40) & (a[..., 1] - a[..., 2] >= 40)
def masks(t):
    if t == 'rough':
        fs = [RP, f'{B}/f46_c1_seat.png'] + [f'{B}/f46_c1_seat.part{k}.png' for k in range(1, 6)]; gone = [f for f in fs if not os.path.exists(f)]
        if gone: print(f"ROUGH: GONE: {gone}; nothing of rough is read"); return None
        if sha(RP) != '9da0ca59754e210a': print(f"ROUGH: the plain's hash differs ({sha(RP)}); nothing of rough is read"); return None
        A = ld(RP); bpl = ld(fs[1]); print(f"ROUGH: the plain {sha(RP)}; b6803's own plain {sha(fs[1])}; px that differ between the two, the whole still: {int((A != bpl).any(2).sum())}; the part stills: " + ', '.join(sha(f) for f in fs[2:]))
        lab = np.full(A.shape[:2], 10)
        for k in range(1, 6): lab[rule(ld(fs[1 + k])) & ~rule(bpl) & (lab == 10)] = k
        return A, lab
    gone = [f for f in (FP, FQ) if not os.path.exists(f)]
    if gone: print(f"FILM: GONE: {gone}; nothing of film is read"); return None
    if sha(FP) != 'cf80c7d9a17622e5': print(f"FILM: the control's hash differs ({sha(FP)}); nothing of film is read"); return None
    A = ld(FP); Q = ld(FQ); print(f"FILM: the control {sha(FP)}; the parts still {sha(FQ)}")
    SEEN = np.array([[252, 12, 20], [156, 220, 84], [-9999, -9999, -9999], [252, 36, 220], [244, 220, 100], [164, 220, 220], [236, 220, 220], [252, 148, 36]], float)
    df = (Q != A).any(2); dist = np.sqrt(((Q[:, :, None, :].astype(float) - SEEN[None, None, :, :]) ** 2).sum(3)); near = dist.argmin(2); dmin = dist.min(2); lab = np.full(A.shape[:2], 9); lab[df & (dmin > 45)] = 8
    for k in range(8): lab[df & (near == k) & (dmin <= 45)] = k
    return A, lab
out = {}
for t in ('film', 'rough'):
    try:
        m = masks(t)
        if m is None: continue
        A, lab = m; Lm = L9(A.astype(float)); T = (lab == 1); T[:529] = False; T[554:] = False; fr, fu, ftu, fl, ftl = FILE[t]
        # (a) the px read's own rule, columns 544 to 549
        ht, hd, per = [], [], []
        for x in range(C0, C1 + 1):
            ys = np.nonzero(T[529:566, x])[0] + 529
            if len(ys): d = int((Lm[ys.max() + 1:566, x] < 32).sum()); ht.append(len(ys)); hd.append(d); per.append(f"{x}: teeth {len(ys)} (rows {ys.min()} to {ys.max()}), dark {d}")
            else: per.append(f"{x}: no teeth px")
        ra = sum(hd) / max(1, sum(ht)); print(f"   (a) columns {C0} to {C1}, the px read's rule: " + '; '.join(per)); print(f"       teeth px {sum(ht)}; dark px below {sum(hd)}; the dark over the teeth {ra:.3f}; the read by file along the eye {fr:.3f}; apart {ra - fr:+.3f}")
        # (b), (c) rows 543 to 553
        S = A[R0:R1 + 1, C0:C1 + 1].reshape(-1, 3); SL = Lm[R0:R1 + 1, C0:C1 + 1].ravel(); SP = lab[R0:R1 + 1, C0:C1 + 1].ravel(); cls = {'under 32': SL < 32, '32 to 64': (SL >= 32) & (SL <= 64), 'over 64': SL > 64}; cnt = {}
        print(f"   (b), (c) columns {C0} to {C1}, rows {R0} to {R1}: {len(S)} px (by file the upper teeth's lowest at row {ftu}, the lower lip's upper edge at {fl}, the lower teeth's highest at {ftl}, the upper lip's lower edge at {fu})")
        for k, mk in cls.items():
            cnt[k] = int(mk.sum()); pk = {PN[p]: int((SP[mk] == p).sum()) for p in np.unique(SP[mk])} if mk.any() else {}
            print(f"       Lum {k}: {cnt[k]} px; mean colour {S[mk].mean(0).round(1).tolist() if mk.any() else 'none'}; mean Lum {SL[mk].mean() if mk.any() else float('nan'):.1f}; by part: {pk}")
        nd = SL >= 32; pnd = {PN[p]: int((SP[nd] == p).sum()) for p in np.unique(SP[nd])} if nd.any() else {}; pall = {PN[p]: int((SP == p).sum()) for p in np.unique(SP)}
        print(f"       the px NOT dark (Lum 32 or over): {int(nd.sum())}; by part: {pnd}; all {len(S)} px by part: {pall}")
        for p in np.unique(SP): mk = SP == p; print(f"       part {PN[p]}: {int(mk.sum())} px; mean colour {S[mk].mean(0).round(1).tolist()}; mean Lum {SL[mk].mean():.1f}; under 32: {int((SL[mk] < 32).sum())}")
        print(f"   the map, rows 534 to 558, columns {C0} to {C1}: Lum then part a px (S skin, 1 upper teeth, 2 lower teeth, T tongue, G gums, L lining, H hair, B brow, ? unsorted, = not changed, . none of parts 1 to 5)")
        for y in range(534, 559): print(f"       {y}: " + ' '.join(f"{Lm[y, x]:5.1f}{LT[lab[y, x]]}" for x in range(C0, C1 + 1)) + f"   mean {Lm[y, C0:C1 + 1].mean():.1f}")
        out[t] = dict(teeth=sum(ht), dark=sum(hd), ra=ra, cnt=cnt, top=max(pnd, key=pnd.get) if pnd else None, pnd=pnd)
    except Exception as ex: print(f"{t.upper()}: NOT READ: {type(ex).__name__}: {str(ex)[:300]}")
print("==== THE ROWS OF THE FORECAST")
if 'film' in out: F = out['film']; row('J1', 33 <= F['teeth'] <= 45 and 40 <= F['dark'] <= 62 and 1.0 <= F['ra'] <= 1.6, '(a) film: teeth px 39 (33 to 45); dark px 51 (40 to 62); ratio 1.30 (1.00 to 1.60)', f"{F['teeth']}; {F['dark']}; {F['ra']:.3f}")
if 'rough' in out: R = out['rough']; row('J2', 40 <= R['teeth'] <= 52 and 9 <= R['dark'] <= 33 and 0.2 <= R['ra'] <= 0.75, '(a) rough: teeth px 46 (40 to 52); dark px 21 (9 to 33); ratio 0.45 (0.20 to 0.75)', f"{R['teeth']}; {R['dark']}; {R['ra']:.3f}")
if len(out) == 2:
    row('J3', abs(F['ra'] - 1.801) > 0.15 and abs(R['ra'] - 1.433) > 0.15, 'the middle columns alone do NOT bring the px read within 0.15 of the read by file on either tier', f"film {F['ra'] - 1.801:+.3f}; rough {R['ra'] - 1.433:+.3f}")
if 'film' in out: c = F['cnt']; row('J4', 36 <= c['under 32'] <= 58 and 5 <= c['32 to 64'] <= 25 and 0 <= c['over 64'] <= 14, '(b) film of 66 px: under 32: 46 (36 to 58); 32 to 64: 15 (5 to 25); over 64: 5 (0 to 14)', c)
if 'rough' in out: c = R['cnt']; row('J5', 8 <= c['under 32'] <= 32 and 16 <= c['32 to 64'] <= 44 and 4 <= c['over 64'] <= 30, '(b) rough of 66 px: under 32: 20 (8 to 32); 32 to 64: 30 (16 to 44); over 64: 16 (4 to 30)', c)
if len(out) == 2: row('J6', F['top'] == 'gums' and R['top'] == 'gums', '(c) on both tiers the part that holds the most of the px NOT dark is the gums', f"film {F['top']} {F['pnd']}; rough {R['top']} {R['pnd']}")
print(f"seconds {time.time() - t0:.1f}")

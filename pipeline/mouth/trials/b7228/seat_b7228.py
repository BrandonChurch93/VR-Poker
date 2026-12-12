#!/usr/bin/env python3
# seat_b7228.py (B7228, the pick; WORDS_b7228.md pushed first; pushed before it runs). By file alone: the kept pair of frame 46, c1 (the plain and
# the lift still), b6374's painted stills of c1 (whose a px is), and the COPY of the approved F1 under /dev/shm/mi/b7194 (never the approved file).
# It prints rows (V0) to (V8). It makes no still, changes nothing, names no cause.
import json, hashlib, time, numpy as np
from PIL import Image
from scipy import ndimage as ni
t0 = time.time(); sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()[:16]; ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(float)
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
PL, LF, F1 = '/dev/shm/mi/b7118/draw/f46_c1_seat.plain.png', '/dev/shm/mi/b7118/draw/f46_c1_seat.lift5.png', '/dev/shm/mi/b7194/F1.png'
WAYS = {'Rec. 709': lambda M: 0.2126 * M[..., 0] + 0.7152 * M[..., 1] + 0.0722 * M[..., 2], '0.299, 0.587, 0.114': lambda M: 0.299 * M[..., 0] + 0.587 * M[..., 1] + 0.114 * M[..., 2],
        'the mean of three': lambda M: M.mean(-1), 'the greatest channel': lambda M: M.max(-1)}
L9, L6 = WAYS['Rec. 709'], WAYS['0.299, 0.587, 0.114']; gm = lambda M: np.minimum(M[..., 1] - M[..., 0], M[..., 1] - M[..., 2])
h = (sha(PL), sha(LF), sha(F1)); print(f"the plain {h[0]}; the lift still {h[1]}; the copy of F1 {h[2]}")
A, F = ld(PL), ld(LF); d = json.load(open('/dev/shm/mi/b6374/draw/print.json')); c = d['cells'][0]; assert c['key'] == 'c1_seat', c['key']; A0 = ld(c['plain'])
print(f"b6374's c1 plain {sha(c['plain'])}; its px are the pair's plain's: {bool((A0 == A).all())}")
P = {int(k): (gm(ld(c['parts'][k]['file'])) >= 40) & ~(gm(A0) >= 40) for k in sorted(c['parts'])}; U = np.zeros(A.shape[:2], bool)
for k in P: U |= P[k]
lab, n = ni.label(U, structure=np.ones((3, 3), int)); size = ni.sum(U, lab, range(1, n + 1)); O = lab == int(np.argmax(size)) + 1; ys, xs = np.where(O)
P5 = P[5]; D = np.abs(A - F).max(-1) > 0
print(f"the opening (largest group of touching px of parts 1 to 5): {int(O.sum())} px, x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; the lining's px (the 155 way, its own still): {int(P5.sum())}")
# (V1)
u12 = int((L6(A)[P5] < 12).sum()); nd = int(D.sum())
# (V2) the lead's box
bx = (slice(529, 554), slice(497, 580)); nbox = A[bx].shape[0] * A[bx].shape[1]; want = [173, 49, 277, 272, 335, 332]; hit = []
print(f"==== (V2) the lead's box x 497..579, y 529..553: {A[bx].shape[1]} by {A[bx].shape[0]} = {nbox} px; px that differ in it {int(D[bx].sum())} (in the whole still {nd})")
for nm, fn in WAYS.items():
    a, f = fn(A)[bx], fn(F)[bx]; got = [int((a < 12).sum()), int((f < 12).sum()), int((a < 32).sum()), int((f < 32).sum()), int((a < 40).sum()), int((f < 40).sum())]
    got2 = [int((a <= 12).sum()), int((f <= 12).sum()), int((a <= 32).sum()), int((f <= 32).sum()), int((a <= 40).sum()), int((f <= 40).sum())]
    print(f"   {nm}: under 12 plain {got[0]}, lifted {got[1]}; under 32: {got[2]}, {got[3]}; under 40: {got[4]}, {got[5]} | {'ALL SIX the lead\'s' if got == want else str(sum(g == w for g, w in zip(got, want))) + ' of 6'} || at or under: {got2} {'ALL SIX' if got2 == want else ''}")
    if got == want: hit.append(nm)
# (V3) the lining's 155 px
a5, f5 = L9(A)[P5], L9(F)[P5]; pm, pmd, lm, lmd = a5.mean(), np.median(a5), f5.mean(), np.median(f5)
print(f"==== (V3) the lining's {int(P5.sum())} px, Lum by Rec. 709: the plain mean {pm:.2f}, middle {pmd:.2f}, under 12: {int((a5 < 12).sum())}; the lift still mean {lm:.2f}, middle {lmd:.2f}, under 12: {int((f5 < 12).sum())}")
print(f"   by luma (0.299, 0.587, 0.114): the plain mean {L6(A)[P5].mean():.2f}, middle {np.median(L6(A)[P5]):.2f}; the lift still mean {L6(F)[P5].mean():.2f}, middle {np.median(L6(F)[P5]):.2f}")
z = lambda M: int((M.max(-1) == 0).sum())
print(f"   px of exactly 0, 0, 0: in the lead's box, the plain {z(A[bx])}, the lift still {z(F[bx])}; of the lining's 155: the plain {int((A.max(-1)[P5] == 0).sum())}, the lift still {int((F.max(-1)[P5] == 0).sum())}")
# (V4) F1's dark behind at its own size: b7194's rule
im = ld(F1); x0, y0, x1, y1 = 1640, 470, 1900, 590; cc = im[y0:y1, x0:x1]; lum = L9(cc); mx, mn = cc.max(2), cc.min(2); sat = (mx - mn) / np.maximum(mx, 1)
dark0 = (lum < 60) & (sat > 0.6) & ((cc[..., 1] - cc[..., 2]) < 0.18 * cc[..., 0] + 3); dark0[:, 1850 - x0:] = False; lb, _ = ni.label(dark0); dark = lb == lb[530 - y0, 1760 - x0]
dl = lum[dark]; dz = int((cc.max(2)[dark] == 0).sum()); dmean, dmed, d12 = dl.mean(), np.median(dl), (dl < 12).mean()
print(f"==== (V4) F1's dark behind at its own size (b7194's rule): {int(dark.sum())} px; mean Lum {dmean:.2f}, middle {dmed:.2f}, least {dl.min():.1f}, greatest {dl.max():.1f}; under Lum 12: {int((dl < 12).sum())} ({d12:.3f}); under 32: {int((dl < 32).sum())}; under 40: {int((dl < 40).sum())}; px of exactly 0, 0, 0: {dz}")
# (V5) F1's laugh at the seat's size: its opening's box 176 by 54 px to 83 by 25 px, a mean over blocks (PIL's BOX), on the 8-bit numbers
ob = Image.open(F1).convert('RGB').crop((1698, 500, 1874, 554)); assert ob.size == (176, 54); fo = L9(np.asarray(ob).astype(float))
sm = np.asarray(ob.resize((83, 25), Image.BOX)).astype(float); fs = L9(sm); s12, s32, s40 = int((fs < 12).sum()), int((fs < 32).sum()), int((fs < 40).sum()); sz = int((sm.max(-1) == 0).sum())
pa = L9(A)[bx]; pf = L9(F)[bx]
print(f"==== (V5) F1's opening's box at its own size, {fo.size} px: under Lum 12: {int((fo < 12).sum())} ({(fo < 12).mean():.3f}); under 32: {int((fo < 32).sum())} ({(fo < 32).mean():.3f}); under 40: {int((fo < 40).sum())} ({(fo < 40).mean():.3f}); exactly 0, 0, 0: {int((np.asarray(ob).max(-1) == 0).sum())}")
print(f"   brought to the seat's size, 83 by 25 = {fs.size} px: under Lum 12: {s12} ({s12 / fs.size:.3f}); under 32: {s32} ({s32 / fs.size:.3f}); under 40: {s40} ({s40 / fs.size:.3f}); exactly 0, 0, 0: {sz}; least Lum {fs.min():.1f}")
print(f"   beside, Vince's box of {nbox} px, Lum by Rec. 709: the plain under 12: {int((pa < 12).sum())} ({(pa < 12).mean():.3f}); under 32: {int((pa < 32).sum())} ({(pa < 32).mean():.3f}); under 40: {int((pa < 40).sum())} ({(pa < 40).mean():.3f}) | the lift still: {int((pf < 12).sum())}, {int((pf < 32).sum())}, {int((pf < 40).sum())}")
r12 = s12 / max(int((pa < 12).sum()), 1); print(f"   F1's at the seat's size over the plain's: under 12: {r12:.2f} times; under 32: {s32 / max(int((pa < 32).sum()), 1):.2f}; under 40: {s40 / max(int((pa < 40).sum()), 1):.2f}")
# (V6) what moves with the colour lifted
dv = np.abs(L9(F) - L9(A))[D]; m8, m16, mm = int((dv >= 8).sum()), int((dv >= 16).sum()), dv.mean()
print(f"==== (V6) of the {nd} px that differ: Lum (Rec. 709) moves by 8 or more in {m8}; by 16 or more in {m16}; by 32 or more in {int((dv >= 32).sum())}; mean move {mm:.2f}, middle {np.median(dv):.2f}, greatest {dv.max():.1f}; rose {int(((L9(F) - L9(A))[D] > 0).sum())}, fell {int(((L9(F) - L9(A))[D] < 0).sum())}")
# (V8) on file, printed again
print(f"==== (V8) the dark's share of the opening's px: Vince, the plain: the lining's {int(P5.sum())} of {int(O.sum())} = {P5.sum() / O.sum():.3f}; F1: {int(dark.sum())} of 4717 (b7194 read_3's opening) = {dark.sum() / 4717:.3f}")
dt = time.time() - t0
row('V0', h == ('9da0ca59754e210a', 'd5905d1d7876fc28', 'bb137d2b8b30864b') and dt < 15, 'exit 0, under 15 s; the three hashes 9da0ca59754e210a, d5905d1d7876fc28, bb137d2b8b30864b', f"{h}; {dt:.1f} s")
row('V1', int(P5.sum()) == 155 and u12 == 131 and nd == 198, "the lining's px 155; 131 under luma 12 in the plain; 198 px differ", f"{int(P5.sum())}; {u12}; {nd}")
row('V2', 'Rec. 709' in hit, "one of the four ways gives all six of the lead's counts; I name Rec. 709", f"ways that give all six: {hit if hit else 'none'}")
row('V3', 3 <= pm <= 9 and 0.5 <= pmd <= 2 and 17 <= lm <= 26 and 15 <= lmd <= 20, 'the plain mean 3 to 9, middle 0.5 to 2; the lift still mean 17 to 26, middle 15 to 20', f"the plain {pm:.2f}, {pmd:.2f}; the lift still {lm:.2f}, {lmd:.2f}")
row('V4', int(dark.sum()) == 3284 and round(dmean, 1) == 9.5 and 6 <= dmed <= 10 and 0.60 <= d12 <= 0.85 and dz <= 20, '3,284 px, mean Lum 9.5; middle 6 to 10; 0.60 to 0.85 under Lum 12; exactly 0, 0, 0: 0 to 20', f"{int(dark.sum())} px, mean {dmean:.2f}, middle {dmed:.2f}, {d12:.3f} under 12, exactly 0, 0, 0: {dz}")
row('V5', 330 <= s12 <= 560 and 620 <= s32 <= 900 and 650 <= s40 <= 950 and sz == 0 and 1.9 <= s12 / 173 <= 3.2, 'at the seat\'s size under Lum 12: 330 to 560; under 32: 620 to 900; under 40: 650 to 950; exactly 0, 0, 0: none; 1.9 to 3.2 times 173', f"{s12}, {s32}, {s40}; exactly 0, 0, 0: {sz}; {s12 / 173:.2f} times 173")
row('V6', 140 <= m8 <= 165 and 70 <= m16 <= 120 and 12 <= mm <= 18, 'of the 198: 140 to 165 move by Lum 8 or more; 70 to 120 by 16 or more; the mean move 12 to 18', f"{m8}; {m16}; {mm:.2f}")
row('V7', abs(dmean - pm) < abs(lm - dmean), "F1's mean Lum stands nearer the plain's lining's mean than the lift still's", f"F1's {dmean:.2f}; from the plain's {pm:.2f}: {abs(dmean - pm):.2f}; from the lift still's {lm:.2f}: {abs(lm - dmean):.2f} | by the middles: F1's {dmed:.2f}, the plain's {pmd:.2f}, the lift still's {lmd:.2f}")
print(f"{time.time() - t0:.1f} s")

#!/usr/bin/env python3
"""read99.py (BARS_f99.md beside this file, pushed before this tool): (T0), (T1), (T2), (T2s), (T8) by the stills' bytes and the lay (bar4s.py's, close, 16 cells
a px). Rules (P3) and (P7) are b5605/finds12/finds12.py's own functions, run as they stand.
  python3 read99.py before                 (T0): today (film VT96f fa3640d3, B5577's still lmB_f13) must fail (T1) and (T2); exit 9 if either passes today
  python3 read99.py after <picture.png>    the trial's file and its ONE draw (v99B_f13); (T8) against today's still; the picture (scale and filter printed)"""
import sys, os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
D = os.path.dirname(os.path.abspath(__file__)); keep = sys.argv; src = open(f"{D}/../../b5605/finds12/finds12.py").read(); exec(src[:src.index('print("finds12.py:')]); sys.argv = keep
x0, y0 = box[0], box[1]; ROWS = [24209, 24210, 24257, 24258, 24259, 24436, 24437, 24438, 24449]; BASE = FILES["film"]; NEW = "/dev/shm/mi/vt99/VT99f/vince-head.film.glb"
def lay2(glb, pose):
    ns = {}; k = sys.argv; sys.argv = ["bar4s.py", "x", glb, f"{VH}/page_weights.{'laugh' if pose == 'laugh' else 'rest'}.film.placed.json", f"{LIT}/shares_cull/{pose}.film.fitted.npz"] + (["asthestill"] if pose == "laugh" else [])
    exec(HEAD, ns); sys.argv = k; K, tid = ns["draw"](13.3, S, box)[:2]; sh = np.stack([(K == q).reshape(K.shape[0] // S, S, K.shape[1] // S, S).sum((1, 3)) for q in range(8)], 2); return K, tid, sh, ns["T"], ns["KN"]
def still(l): return np.asarray(Image.open(f"{LIT}/{l}/vince_film_cam_aaWidest.png").convert("RGB")).astype(float)
def lum(F): return F[box[1]:box[3] + 1, box[0]:box[2] + 1] @ np.array([0.2126, 0.7152, 0.0722])
nb = np.zeros((box[3] - y0 + 1, box[2] - x0 + 1), bool); nb[502 - y0:507 - y0, 650 - x0:652 - x0] = True; nbc = np.repeat(np.repeat(nb, S, 0), S, 1)
def p7mask(sh):  # (P7)'s px, by the rule's own words (finds12.py's p7 gives the count; the px are found here the same way for (T2s))
    tg = sh[:, :, 5] >= 8; ln = sh[:, :, 6] >= 8; mark = np.zeros(tg.shape, bool)
    for y in range(tg.shape[0]):
        x = 1
        while x < tg.shape[1] - 1:
            if ln[y, x] and tg[y, x - 1]:
                e = x
                while e + 1 < tg.shape[1] and ln[y, e + 1]: e += 1
                if e - x + 1 <= 3 and e + 1 < tg.shape[1] and tg[y, e + 1]: mark[y, x:e + 1] = True
                x = e + 1
            else: x += 1
    return mark
def judge(tag, K, sh, L, px8):
    g, s3 = p3(sh, L); n7, s7 = p7(sh, L); cells = int((nbc & (K == 6)).sum()); t1 = g < 30; t2 = cells == 0 and n7 == 0
    print(f"-- {tag}\n   (T1) (P3): {s3}: the greatest group {g} px (under 30 asked): {'MET' if t1 else 'NOT MET'}")
    print(f"   (T2) the nick's box x 650..651, y 502..506: cells of the lining {cells} of {int(nbc.sum())} ({cells / 16:.1f} px in area); (P7): {s7}: {'MET' if t2 else 'NOT MET'}")
    near = ndi.binary_dilation(nb, structure=E8, iterations=3) & (sh[:, :, 5] == 16) & ~px8; a, b = L[near].min(), L[near].max(); outp = int(((L[px8] < a) | (L[px8] > b)).sum())
    print(f"   (T2s) the {int(px8.sum())} px of today's (P7) run on this still: luminance {L[px8].min():.1f}..{L[px8].max():.1f} (mean {L[px8].mean():.1f}) against the all-tongue px within 3 px of the box ({int(near.sum())} px) {a:.1f}..{b:.1f}: px outside {outp}")
    return t1, t2, outp
mode = sys.argv[1]; K0, tid0, sh0, T, KN = lay2(BASE, "wide"); F0 = still("lmB_f13"); L0 = lum(F0); px8 = p7mask(sh0)
print(f"read99.py {mode}: close 13.3 degrees, px x {box[0]}..{box[2]}, y {box[1]}..{box[3]}; today's (P7) px by my copy of the rule: {int(px8.sum())} at {where(px8) if px8.any() else 'none'}")
a1, a2, o0_ = judge("TODAY: film VT96f fa3640d3, the lay of that file, B5577's still lmB_f13", K0, sh0, L0, px8)
if mode == "before":
    print(f"(T0) today must fail (T1) and (T2): (T1) {'fails' if not a1 else 'PASSES'}, (T2) {'fails' if not a2 else 'PASSES'}: {'MET' if not a1 and not a2 else 'NOT MET: STOP before the build'}; (T2s)'s guard: today {'fails it (' + str(o0_) + ' px outside): the rule judges' if o0_ else 'PASSES it: the rule tells nothing; printed beside, (T2) alone judges'}")
    sys.exit(0 if not a1 and not a2 else 9)
K1, tid1, sh1, T1_, _ = lay2(NEW, "wide"); F1 = still("v99B_f13"); L1 = lum(F1)
b1, b2, o1 = judge("THE TRIAL: film VT99f, the lay of that file, its ONE draw v99B_f13", K1, sh1, L1, px8)
print(f"(T1) {'MET' if b1 else 'NOT MET'}; (T2) {'MET' if b2 else 'NOT MET'}; (T2s): " + (f"today fails it ({o0_} px outside), the trial {o1} px outside: {'MET' if o1 == 0 else 'NOT MET'}" if o0_ else f"today passes it (0 px outside): no bar by its guard; the trial {o1} px outside, printed beside"))
hold = np.isin(T, ROWS).any(1); hid = np.where(hold)[0]; c0 = np.isin(tid0, hid); c1 = np.isin(tid1, hid); pxm = (c0 | c1).reshape(K0.shape[0] // S, S, K0.shape[1] // S, S).any((1, 3)); allow = np.zeros(F0.shape[:2], bool); allow[box[1]:box[3] + 1, box[0]:box[2] + 1] = ndi.binary_dilation(pxm, structure=E8, iterations=3)
dif = np.abs(F1 - F0).max(2); dm = dif > 2; el = dm & ~allow
print(f"(T8) triangles that hold one of the 9 rows: {int(hold.sum())}; nearest on a cell today {len(np.unique(tid0[c0]))}, with the trial {len(np.unique(tid1[c1]))}; px with such a cell {int(pxm.sum())}; px that differ by over 2 of 255 in any byte: {int(dm.sum())} (greatest {dif.max():.0f}); within 3 px of such a cell {int((dm & allow).sum())}; ELSEWHERE {int(el.sum())}" + (f" (x {np.where(el)[1].min()}..{np.where(el)[1].max()}, y {np.where(el)[0].min()}..{np.where(el)[0].max()}; greatest {dif[el].max():.0f})" if el.any() else "") + f"; px that differ at all in the whole still {int((dif > 0).sum())}: {'MET' if not el.any() else 'NOT MET'}")
g = sh1.argmax(2); db = dm[box[1]:box[3] + 1, box[0]:box[2] + 1]; has = sh1.sum(2) > 0
print("beside, no bar: px that differ by over 2, by the px's greatest kind (the trial's lay): " + ", ".join(f"{KN[k]} {int((db & (g == k) & has).sum())}" for k in range(8) if (db & (g == k) & has).any()) + f"; no cell of the head {int((db & ~has).sum())}; cells whose nearest kind differs between the two lays {int((K0 != K1).sum())} ({(K0 != K1).sum() / 16:.1f} px in area)")
pm = np.zeros(nb.shape, bool); pm[429 - y0:453 - y0, 737 - x0:753 - x0] = True; Fb0 = F0[box[1]:box[3] + 1, box[0]:box[2] + 1]; Fb1 = F1[box[1]:box[3] + 1, box[0]:box[2] + 1]
print(f"beside: the pale patch's box x 737..752, y 429..452, mean colour today [{', '.join(f'{v:.0f}' for v in Fb0[pm].mean(0))}], the trial [{', '.join(f'{v:.0f}' for v in Fb1[pm].mean(0))}]; the nick's 8 px today [{', '.join(f'{v:.0f}' for v in Fb0[px8].mean(0))}], the trial [{', '.join(f'{v:.0f}' for v in Fb1[px8].mean(0))}]")
Kl, tidl, shl, _, _ = lay2(NEW, "laugh"); n7l, s7l = p7(shl, np.zeros(shl.shape[:2])); print(f"beside, no bar, THE LAUGH'S PEAK by the lay of the trial's file (no still drawn; luminance not read): (P7): {s7l.split('; [')[0]}")
def crop(F, xa, ya, w, h, s): return Image.fromarray(F[ya:ya + h, xa:xa + w].astype("u1")).resize((w * s, h * s), Image.NEAREST)
W = 1220; Hh = 20 + 120 * 3 + 30 + 32 * 8 + 10; im = Image.new("RGB", (W, Hh), (40, 40, 40)); d = ImageDraw.Draw(im)
d.text((10, 4), "today (film VT96f fa3640d3), x 600..779, y 410..529, 3x nearest", fill=(255, 255, 255)); d.text((180 * 3 + 20, 4), "the trial (VT99f), the same box, 3x nearest", fill=(255, 255, 255))
im.paste(crop(F0, 600, 410, 180, 120, 3), (10, 20)); im.paste(crop(F1, 600, 410, 180, 120, 3), (180 * 3 + 20, 20)); y = 20 + 360 + 20; x = 10
for nm, (xa, ya, w, h) in (("pale patch", (725, 425, 40, 32)), ("nick", (636, 490, 30, 28))):
    for tg_, F in (("today", F0), ("trial", F1)):
        d.text((x, y - 14), f"{nm} {tg_}: x {xa}..{xa + w - 1}, y {ya}..{ya + h - 1}, 8x", fill=(255, 255, 255)); im.paste(crop(F, xa, ya, w, h, 8), (x, y)); x += w * 8 + 16
im.save(sys.argv[2]); print(f"the picture {sys.argv[2]}: {im.size[0]} x {im.size[1]}; row 1 at 3x, row 2 at 8x, nearest neighbour both")

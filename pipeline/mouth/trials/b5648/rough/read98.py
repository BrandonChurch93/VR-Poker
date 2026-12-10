#!/usr/bin/env python3
"""read98.py (BARS_r98.md beside this file, pushed before this tool): (R0)/(R1)/(R7) by the stills' bytes and the lay (bar4s.py's, the close view, 16 cells a px).
  python3 read98.py before                 (R0): today's still (B5577's lmB_r13, VT95r) by (R1)'s rule; exit 9 if today's still PASSES (the rule is no rule)
  python3 read98.py after <picture.png>    (R1) on the trial's ONE draw (v98B_r13), (R7) against today's still, and the picture (scale and filter printed)"""
import sys, math, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
LIT = "/dev/shm/mi/lit"; VH = "/dev/shm/mi/vh2"; box = (300, 330, 980, 719); S = 4; E8 = np.ones((3, 3)); x0, y0 = box[0], box[1]; ROWS = [5970, 5971, 5972, 5973, 6046, 6047, 6048, 6049, 6050]
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]; ns = {}
sys_argv = sys.argv; sys.argv = ["bar4s.py", "x", "/dev/shm/mi/vt95/VT95r/vince-head.rough.glb", f"{VH}/page_weights.rest.rough.placed.json", f"{LIT}/shares_cull/wide.rough.fitted.npz"]; exec(HEAD, ns); sys.argv = sys_argv
K, tid = ns["draw"](13.3, S, box)[:2]; T = ns["T"]; sh3 = (K == 3).reshape(K.shape[0] // S, S, K.shape[1] // S, S).sum((1, 3))
low = sh3 >= 1; lab, n = ndi.label(low, structure=E8); sz = np.bincount(lab.ravel())[1:]; main = 1 + int(sz.argmax()); patches = [lab == q for q in np.argsort(-sz) + 1 if q != main]
def still(l): return np.asarray(Image.open(f"{LIT}/{l}/vince_rough_cam_aaWidest.png").convert("RGB")).astype(float)
def where(m): ys, xs = np.where(m); return f"x {xs.min() + x0}..{xs.max() + x0}, y {ys.min() + y0}..{ys.max() + y0}"
def r1(F, tag):
    Fb = F[box[1]:box[3] + 1, box[0]:box[2] + 1]; L = Fb @ np.array([0.2126, 0.7152, 0.0722]); Q = Fb[:, :, 0] / np.maximum(Fb[:, :, 1], 1.0); allok = True
    print(f"-- (R1)'s rule on {tag}: the lower teeth's px with a cell {int(low.sum())} in {n} groups; the main row {int(sz.max())} px; patches {len(patches)}")
    for pi, m in enumerate(patches):
        core = m & (sh3 >= 8); ring = ndi.binary_dilation(m, structure=E8, iterations=3) & ~m & (sh3 == 0); nr = int(ring.sum())
        if nr < 60 or core.sum() == 0: print(f"patch {pi + 1}: {int(m.sum())} px at {where(m)}; core {int(core.sum())} px; ring {nr} px: not judged: NOT MET"); allok = False; continue
        lo_l, hi_l = np.percentile(L[ring], [10, 90]); lo_q, hi_q = np.percentile(Q[ring], [10, 90]); ml = np.median(L[core]); mq = np.median(Q[core])
        outp = ((L[core] < L[ring].min()) | (L[core] > L[ring].max()) | (Q[core] < Q[ring].min()) | (Q[core] > Q[ring].max())); fo = outp.mean()
        a = lo_l <= ml <= hi_l; b = lo_q <= mq <= hi_q; c = fo <= 0.1; allok &= bool(a and b and c)
        print(f"patch {pi + 1}: {int(m.sum())} px at {where(m)}; core {int(core.sum())} px, mean colour [{', '.join(f'{v:.0f}' for v in Fb[core].mean(0))}]; ring {nr} px, mean colour [{', '.join(f'{v:.0f}' for v in Fb[ring].mean(0))}]")
        print(f"   (a) the core's middle luminance {ml:.1f} against the ring's 10th..90th {lo_l:.1f}..{hi_l:.1f} (least..greatest {L[ring].min():.1f}..{L[ring].max():.1f}): {'inside' if a else 'OUTSIDE'}")
        print(f"   (b) the core's middle red over green {mq:.3f} against the ring's 10th..90th {lo_q:.3f}..{hi_q:.3f} (least..greatest {Q[ring].min():.3f}..{Q[ring].max():.3f}): {'inside' if b else 'OUTSIDE'}")
        print(f"   (c) the core's px outside the ring's least..greatest in either number: {int(outp.sum())} of {int(core.sum())} ({fo:.3f}; 0.1 at most): {'inside' if c else 'OUTSIDE'}")
    print(f"   (R1) on {tag}: {'MET' if allok else 'NOT MET'}"); return allok
mode = sys.argv[1]; F0 = still("lmB_r13"); print(f"read98.py {mode}: the lay on VT95r's shape (the trial moves no point), close 13.3 degrees, px x {box[0]}..{box[2]}, y {box[1]}..{box[3]}")
ok0 = r1(F0, "today's still (lmB_r13, VT95r 27ea6640)")
if mode == "before":
    print(f"(R0) today's still must fail (R1): {'MET (it fails)' if not ok0 else 'NOT MET: today passes; the rule is no rule; STOP before the build'}"); sys.exit(9 if ok0 else 0)
F1 = still("v98B_r13"); ok1 = r1(F1, "the trial's ONE draw (v98B_r13, VT98r)")
hold = np.isin(T, ROWS).any(1); cells = np.isin(tid, np.where(hold)[0]); pxm = cells.reshape(K.shape[0] // S, S, K.shape[1] // S, S).any((1, 3)); allow = np.zeros(F0.shape[:2], bool); allow[box[1]:box[3] + 1, box[0]:box[2] + 1] = ndi.binary_dilation(pxm, structure=E8, iterations=3)
dif = np.abs(F1 - F0).max(2); dm = dif > 2; el = dm & ~allow
print(f"(R7) triangles that hold one of the 9 rows: {int(hold.sum())}, of them nearest on a cell at this view: {len(np.unique(tid[cells]))}: {np.unique(tid[cells]).tolist()}; px with such a cell {int(pxm.sum())}; px that differ by over 2 of 255 in any byte: {int(dm.sum())} (greatest {dif.max():.0f}); within 3 px of such a cell {int((dm & allow).sum())}; ELSEWHERE {int(el.sum())}" + (f" (x {np.where(el)[1].min()}..{np.where(el)[1].max()}, y {np.where(el)[0].min()}..{np.where(el)[0].max()}; greatest {dif[el].max():.0f}; px that differ at all in the whole still {int((dif > 0).sum())})" if el.any() else f" (px that differ at all in the whole still {int((dif > 0).sum())})") + f": {'MET' if not el.any() else 'NOT MET'}")
sh = np.stack([(K == k).reshape(K.shape[0] // S, S, K.shape[1] // S, S).sum((1, 3)) for k in range(8)], 2); KN = ns["KN"]; g = sh.argmax(2); db = dm[box[1]:box[3] + 1, box[0]:box[2] + 1]
print("beside, no bar: px that differ by over 2, by the px's greatest kind: " + ", ".join(f"{KN[k]} {int((db & (g == k) & (sh.sum(2) > 0)).sum())}" for k in range(8) if (db & (g == k) & (sh.sum(2) > 0)).any()) + f"; no cell of the head {int((db & (sh.sum(2) == 0)).sum())}")
# the picture: row 1 the mouth x 540..770, y 470..580 at 3x, nearest neighbour (today | the trial); row 2 each patch's box (40 x 28 px) at 8x, nearest neighbour (today | the trial)
def crop(F, xa, ya, w, h, s): return Image.fromarray(F[ya:ya + h, xa:xa + w].astype("u1")).resize((w * s, h * s), Image.NEAREST)
W = 230 * 3 * 2 + 30; Hh = 20 + 110 * 3 + 30 + 28 * 8 + 10; im = Image.new("RGB", (W, Hh), (40, 40, 40)); d = ImageDraw.Draw(im)
d.text((10, 4), "today (VT95r 27ea6640), x 540..769, y 470..579, 3x nearest", fill=(255, 255, 255)); d.text((230 * 3 + 30, 4), "the trial (VT98r), the same box, 3x nearest", fill=(255, 255, 255))
im.paste(crop(F0, 540, 470, 230, 110, 3), (10, 20)); im.paste(crop(F1, 540, 470, 230, 110, 3), (230 * 3 + 20, 20)); y = 20 + 330 + 20; x = 10
for nm, (xa, ya) in (("patch 1", (710, 534)), ("patch 2", (557, 535))):
    for tg, F in (("today", F0), ("trial", F1)):
        d.text((x, y - 14), f"{nm} {tg}: x {xa}..{xa + 39}, y {ya}..{ya + 27}, 8x nearest", fill=(255, 255, 255)); im.paste(crop(F, xa, ya, 40, 28, 8), (x, y)); x += 40 * 8 + 20
im.save(sys.argv[2]); print(f"the picture {sys.argv[2]}: {im.size[0]} x {im.size[1]}; row 1 at 3x, row 2 at 8x, nearest neighbour both; (R1) on the trial: {'MET' if ok1 else 'NOT MET'}")

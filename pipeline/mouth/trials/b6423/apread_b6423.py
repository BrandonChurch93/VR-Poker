#!/usr/bin/env python3
"""apread_b6423.py (WORDS_b6423.md beside it, written first; shared memory, by B6423 (2) not on root). By file: one lay (the wedge read's), no draw.
(4) the lead's sum against the stills: the luma of the px whose 64 cells are all lining, their commonest colours, the stored colours of part 5.
(5) a copy of the approved laughing mouth (R4 F2, crop x 1650..1939, y 480..647) against my wedges: px under luma 12 and where they lie."""
import sys, os, math, numpy as np
from PIL import Image, ImageDraw, ImageFont
from collections import Counter
T0 = "/home/user/workspace/VR-Poker/pipeline/mouth/trials"; src = open(f"{T0}/b5632/cause12.py").read(); exec(src[:src.index('print("cause12.py')])
GLB = "/dev/shm/mi/b6338k/vince_tip.rough.glb"; S8 = 8; WLm = np.array([0.299, 0.587, 0.114]); OUT = "/dev/shm/mi/b6423/b6423_approved.png"
ns = {}; sys.argv = ["bar4s.py", "x", GLB, f"{VH}/page_weights.laugh.rough.placed.json", f"{LIT}/shares_cull/laugh.rough.fitted.npz", "asthestill"]; exec(HEAD, ns)
part = ns["part"]; C, _ = colours(GLB)
def tenths(xs, xl, xr):
    u = (xs - xl) / (xr - xl + 1); h = np.bincount(np.clip((u * 10).astype(int), 0, 9)[(u >= 0) & (u < 1)], minlength=10); return f"{h.tolist()} (outside the corners: {int(((u < 0) | (u >= 1)).sum())})"
print("==== (4) the lead's sum against the stills")
print(f"   a colour [10, 2, 2] has luma {float(np.array([10, 2, 2]) @ WLm):.2f} (0.299, 0.587, 0.114); 12 over that is {12 / float(np.array([10, 2, 2]) @ WLm):.2f}")
def s2l(c): c = np.asarray(c, float) / 255; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def l2s(c): c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055) * 255
a = np.array([10, 2, 2]) / 255.0; print(f"   if the page takes the stored numbers as LINEAR light (glTF's rule for COLOR_0; NOT read in src): at a light of 1 the screen colour is {rgb(l2s(a))}, luma {float(l2s(a) @ WLm):.1f}; it reads luma 12 at a light of " + next(f"{k:.3f}" for k in np.arange(0.001, 5, 0.001) if float(l2s(a * k) @ WLm) >= 12) + "; with no tone curve counted")
u5, n5 = np.unique(np.round(C[part == 5]).astype(int), axis=0, return_counts=True); print(f"   the stored colours of the {int((part == 5).sum())} rows of part 5 (lining): " + ", ".join(f"{u.tolist()} x {int(n)}" for u, n in sorted(zip(u5, n5), key=lambda q: -q[1])[:8]) + f" ({len(u5)} colours)")
mine = {}
for ang, lab in ((70, "r70"), (13.3, "r133")):
    A = np.asarray(Image.open(f"{LIT}/b6338k_{lab}/vince_rough_cam_laugh.png").convert("RGB")).astype(int)
    ppm = 360 / math.tan(math.radians(ang / 2)) / 1.243; x0, x1, y0, y1 = [int(round(q)) for q in (640 - 0.11 * ppm, 640 + 0.07 * ppm, 360 - 0.04 * ppm, 360 + 0.06 * ppm)]; Hb, Wb = y1 - y0, x1 - x0
    B = A[y0:y1, x0:x1]; L = B @ WLm; K = ns["draw"](ang, S8, (x0, y0, x1 - 1, y1 - 1))[0]; Kc = K.reshape(Hb, S8, Wb, S8).transpose(0, 2, 1, 3).reshape(Hb, Wb, 64)
    cnt = np.stack([(Kc == k).sum(2) for k in range(-1, 8)], 2); maj = cnt.argmax(2) - 1; al = cnt[:, :, 7] == 64; ll = L[al]; cc = Counter(map(tuple, B[al].tolist())).most_common(6)
    print(f"   {ang} degrees: px whose 64 cells are all lining {int(al.sum())}: luma least {ll.min():.1f}, middle {np.median(ll):.1f}, 95 in 100 under {np.percentile(ll, 95):.1f}, greatest {ll.max():.1f}; under 12: {int((ll < 12).sum())} ({float((ll < 12).mean()):.3f}); exactly [0, 0, 0]: {int((B[al] == 0).all(1).sum())}; the commonest colours: " + ", ".join(f"{list(c)} x {n}" for c, n in cc))
    op = (maj >= 2) & (maj <= 6); ys, xs = np.where(op); xl, xr, yt, yb = xs.min(), xs.max(), ys.min(), ys.max(); d = L < 12
    print(f"      the mouth's parts by the lay (teeth, gums, tongue, lining): {int(op.sum())} px, corners x {xl + x0} and {xr + x0} ({xr - xl + 1} px wide), y {yt + y0}..{yb + y0}; in the box px under luma 12: {int(d.sum())}, under 24: {int((L < 24).sum())}, under 40: {int((L < 40).sum())}; of the parts' px, under 12: {float(d[op].mean()):.3f}; the px under 12 by tenths of the width, left to right: {tenths(np.where(d)[1], xl, xr)}")
    mine[lab] = dict(B=B, L=L, xl=xl, xr=xr, yt=yt, yb=yb, w=xr - xl + 1)
c4 = np.asarray(Image.open("/dev/shm/mi/b6374/draw/c4_draws_seat.png").convert("RGB")).astype(int)[525:561, 493:585]; L4 = c4 @ WLm
print(f"   the drawer's c4 (page's own instant, draws' eye, 1080 x 1080), the opening's box x 497..580, y 529..556 grown 4 px: px under luma 12: {int((L4 < 12).sum())}, under 24: {int((L4 < 24).sum())}, under 40: {int((L4 < 40).sum())}; the px under 12 by tenths of the width: {tenths(np.where(L4 < 12)[1] + 493, 497, 580)}")
print("==== (5) the copy of the approved laughing mouth (R4 F2; /dev/shm/mi/apcopy/F2.png; crop x 1650..1939, y 480..647, 290 x 168)")
from scipy import ndimage as ndi
im = Image.open("/dev/shm/mi/apcopy/F2.png").convert("RGB").crop((1650, 480, 1940, 648)); P = np.asarray(im).astype(int); Lp = P @ WLm
m = (Lp < 70) | ((P.min(2) >= 170) & (P.max(2) - P.min(2) <= 60)); lab_, n_ = ndi.label(m, structure=np.ones((3, 3))); sz = ndi.sum(m, lab_, range(1, n_ + 1)); g = lab_ == (int(np.argmax(sz)) + 1); ys, xs = np.where(g); axl, axr, ayt, ayb = xs.min(), xs.max(), ys.min(), ys.max(); aw = axr - axl + 1
print(f"   at its own size: px under luma 12: {int((Lp < 12).sum())}; under 24: {int((Lp < 24).sum())}; under 40: {int((Lp < 40).sum())}; exactly [0, 0, 0]: {int((P == 0).all(2).sum())}; the least luma {Lp.min():.1f} at {tuple(int(q) for q in np.unravel_index(int(Lp.argmin()), Lp.shape))[::-1]} of the crop, colour {P[np.unravel_index(int(Lp.argmin()), Lp.shape)].tolist()}")
print(f"   the opening by the rule: {int(g.sum())} px, corners x {axl} and {axr} of the crop ({aw} px wide), y {ayt}..{ayb}; of its px under luma 12: {float((Lp[g] < 12).mean()):.3f}, under 24: {float((Lp[g] < 24).mean()):.3f}, under 40: {float((Lp[g] < 40).mean()):.3f}; its darkest tenth of px: luma under {np.percentile(Lp[g], 10):.1f}")
for t in (12, 24, 40): print(f"   the px under luma {t} by tenths of the width, left to right: {tenths(np.where(Lp < t)[1], axl, axr)}")
dk = Lp < 40; half = (axl + axr) / 2
for nm, sm in (("left half", dk & (np.arange(290)[None, :] < half)), ("right half", dk & (np.arange(290)[None, :] >= half))):
    if sm.any(): print(f"   px under luma 40 in the {nm}: {int(sm.sum())}; their luma least {Lp[sm].min():.1f}, middle {np.median(Lp[sm]):.1f}; mean colour {rgb(P[sm].mean(0))}")
res = {}
for nm, w in (("read K at 70 degrees", mine["r70"]["w"]), ("the drawer's c4", 84), ("read K at 13.3 degrees", mine["r133"]["w"])):
    s = w / aw; r = im.resize((max(1, round(290 * s)), max(1, round(168 * s))), Image.LANCZOS); R = np.asarray(r).astype(int); Lr = R @ WLm; res[nm] = (s, r, Lr)
    print(f"   brought to the size of {nm} (mouth {w} px wide): {s:.3f} times, Lanczos, {r.width} x {r.height}: px under luma 12: {int((Lr < 12).sum())}; under 24: {int((Lr < 24).sum())}; under 40: {int((Lr < 40).sum())}; [0, 0, 0]: {int((R == 0).all(2).sum())}; the least luma {Lr.min():.1f}")
# the picture: the copy at read K's 13.3-degree size beside read K's 13.3-degree still, plain and marked, each then at 2 times, nearest
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14); b = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 19)
except Exception: f = b = ImageFont.load_default()
def marked(R, L):
    M = R.copy().astype(np.uint8); M[L < 40] = (0, 110, 255); M[L < 24] = (255, 150, 0); M[L < 12] = (255, 0, 255); M[(R == 0).all(2)] = (255, 255, 0); return Image.fromarray(M)
def x2(i): return i.resize((i.width * 2, i.height * 2), Image.NEAREST)
s, r, Lr = res["read K at 13.3 degrees"]; Rr = np.asarray(r).astype(np.uint8); k = mine["r133"]; mg = 40; ya, yb_, xa, xb = max(k["yt"] - mg, 0), min(k["yb"] + mg, k["B"].shape[0]), max(k["xl"] - mg, 0), min(k["xr"] + mg, k["B"].shape[1]); KB = k["B"][ya:yb_, xa:xb].astype(np.uint8); KL = k["L"][ya:yb_, xa:xb]
rows = [(f"a COPY of the approved laughing mouth (R4 F2, crop x 1650..1939, y 480..647) at {s:.3f} times, Lanczos, then 2 times, nearest; plain, and marked", x2(Image.fromarray(Rr)), x2(marked(Rr, Lr))),
        (f"read K's still at 13.3 degrees (the tip's own Vince rough head cf2fda54), the mouth by the lay with 40 px around, at 2 times, nearest; plain, and marked", x2(Image.fromarray(KB)), x2(marked(KB.astype(int), KL)))]
G = 10; Wd = G * 3 + 2 * max(r_[1].width for r_ in rows); Ht = 84 + sum(24 + r_[1].height + G for r_ in rows); S = Image.new('RGB', (Wd, Ht), (24, 24, 24)); D = ImageDraw.Draw(S)
D.text((G, 8), "B6423 (5): px under luma 12, a copy of the approved laughing mouth against read K's wedges, the mouths at one width", fill=(255, 255, 255), font=b)
D.text((G, 38), "marks: luma under 12 magenta, under 24 orange, under 40 blue, exactly [0, 0, 0] yellow. Another eye and another light in each row.", fill=(215, 215, 215), font=f)
D.text((G, 56), "Scratch: nothing named, offered, laid or mended. The approved file was not opened: the copy in /dev/shm was.", fill=(215, 215, 215), font=f)
y = 84
for t, p1, p2 in rows: D.text((G, y + 3), t, fill=(255, 220, 120), font=f); y += 24; S.paste(p1, (G, y)); S.paste(p2, (G * 2 + max(r_[1].width for r_ in rows), y)); y += p1.height + G
S.save(OUT); print(f"the picture: {OUT}, {S.width} x {S.height}, {os.path.getsize(OUT):,} B")

#!/usr/bin/env python3
"""pic_rough7.py (WORDS_rough7.md; written after rough7.out, pushed before its run): the picture of the read, and two side prints about px (654, 362), which
rough7.out leaves unnamed: (i) the same px on the other seat stills in hand; (ii) the bright all-lining px of the rough close still near the same place.
No draw, no build, no bar. Scales: every panel is the stills' own px drawn whole times their size, nearest, no smoothing."""
import sys, os, math, numpy as np
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)); src = open(f"{D}/../b5632/cause12.py").read(); exec(src[:src.index('print("cause12.py')])
WL = np.array([0.2126, 0.7152, 0.0722]); KZ = math.tan(math.radians(13.3 / 2)) / math.tan(math.radians(35.0)); OUT = "/dev/shm/mi/vt99/b5675_rough7.png"
def still(d, tier, pose="laugh"): return np.asarray(Image.open(f"{LIT}/{d}/vince_{tier}_cam_{'laugh' if pose == 'laugh' else 'aaWidest'}.png").convert("RGB"))
print("pic_rough7.py: (i) px (654, 362) at the laugh's peak from the seat on the stills in hand (the px, then the greatest luminance of its 8 neighbours):")
for d, tier, nm in (("lmB_r70", "rough", "rough VT95r, base tree b581e6db"), ("lmA_r70", "rough", "rough VT95r, the light's tree 2b6474c1"), ("lmB_f70", "film", "film VT96f, base tree"), ("lmA_f70", "film", "film VT96f, the light's tree"), ("v99B_f70", "film", "film VT99f, base tree")):
    p = os.path.join(LIT, d, f"vince_{tier}_cam_laugh.png")
    if not os.path.exists(p): print(f"   {nm} ({d}): no laugh still in hand"); continue
    F = still(d, tier).astype(float); L = F @ WL; nb = L[361:364, 653:656].copy(); nb[1, 1] = -1; ys, xs = np.where(L[355:370, 648:662] >= 60)
    print(f"   {nm} ({d}): {rgb(F[362, 654])}, luminance {L[362, 654]:.1f}; neighbours' greatest {nb.max():.1f}")
c = Lay("rough", "laugh"); linm = c.sh[:, :, 6] == 16; m = boxmask(linm.shape, 700, 760, 350, 400) & linm; ref = np.median(c.L[m]); br = m & (c.L >= 1.5 * ref) & (c.L - ref >= 6)
print(f"(ii) the rough close still, all-lining px in x 700..760, y 350..400: {int(m.sum())}, luminance middle {ref:.1f}, greatest {c.L[m].max():.1f}; of them 1.5 times the middle or more: {int(br.sum())}" + (f" at {where(br)}" if br.any() else "") + f"; the block of px (654, 362) at close is x 724..729, y 372..377")
def crop(F, xa, ya, xb, yb, k, marks=(), lab=""):
    im = Image.fromarray(F[ya:yb + 1, xa:xb + 1]).resize(((xb - xa + 1) * k, (yb - ya + 1) * k), Image.NEAREST); dr = ImageDraw.Draw(im)
    for (x, y, w, h) in marks: dr.rectangle([(x - xa) * k - 1, (y - ya) * k - 1, (x - xa + w) * k, (y - ya + h) * k], outline=(0, 255, 255))
    return im, lab
pale = [(654, 362), (644, 372), (645, 372), (646, 372), (647, 372), (645, 373), (646, 373)]; R70 = still("lmB_r70", "rough"); R13 = still("lmB_r13", "rough"); F13 = still("lmB_f13", "film")
blocks = [(int(math.ceil(640 + (x - 640) / KZ - 0.5)), int(math.ceil(360 + (y - 360) / KZ - 0.5)), 6, 6) for x, y in pale]
P = [crop(R70, 630, 352, 669, 385, 10, [], "rough, the seat (70 degrees), x 630..669, y 352..385, each px 10 times its size, nearest; bare"),
     crop(R70, 630, 352, 669, 385, 10, [(x, y, 1, 1) for x, y in pale], "the same, the rule's 7 pale px boxed"),
     crop(R13, 640, 350, 829, 519, 2, blocks, "rough, close (13.3 degrees), x 640..829, y 350..519, each px 2 times its size, nearest; boxed: the 7 px's places at close"),
     crop(F13, 640, 350, 829, 519, 2, [], "film (today VT96f), close, the same box and scale; bare")]
W = max(P[0][0].width + P[1][0].width, P[2][0].width + P[3][0].width) + 36; H = P[0][0].height + P[2][0].height + 72; out = Image.new("RGB", (W, H), (22, 22, 28)); dr = ImageDraw.Draw(out)
pos = [(12, 24), (24 + P[0][0].width, 24), (12, 48 + P[0][0].height), (24 + P[2][0].width, 48 + P[0][0].height)]
for (im, lab), (x, y) in zip(P, pos): out.paste(im, (x, y)); dr.text((x, y - 14), lab[:int(im.width / 5.6)], fill=(235, 235, 235))
out.save(OUT); print(f"the picture {OUT}: {out.width} x {out.height} px, {os.path.getsize(OUT)} B; top: the rough seat still's box at 10 times (nearest), bare and with the 7 px boxed; bottom: the rough and the film close stills' box x 640..829, y 350..519 at 2 times (nearest), the 7 px's places boxed on the rough one")

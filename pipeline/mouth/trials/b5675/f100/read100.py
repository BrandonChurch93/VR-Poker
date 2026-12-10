#!/usr/bin/env python3
"""read100.py (BARS_f100.md beside this file, pushed before this tool): (L0), (L1), (L2), (L4), (L5) by the stills' bytes and the lay (close, 16 cells a px).
The rule, the lay, the stick's run and the dark px are ../facts100.py's and ../fore100.py's own functions, run as they stand.
  python3 read100.py before                 (L0): VT99f as drawn (v99B_f13, the laugh) must fail (L1); exit 9 if it passes
  python3 read100.py after <picture.png>    the trial's file and its ONE draw (v100B_f13); the picture (scale and filter printed)"""
import sys, os, json, numpy as np
MODE = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else None
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); __file__ = os.path.abspath(os.path.join(HERE, "..", "facts100.py"))  # the heads run below find their files beside facts100.py
FSRC = open(__file__).read(); exec(FSRC[:FSRC.index('b = open(NEW, "rb")')]); D = HERE; exec(FSRC[FSRC.index("def p3out("):FSRC.index('print("3. the forecast')])
GSRC = open(f"{HERE}/../fore100.py").read(); exec(GSRC[GSRC.index("def dark("):GSRC.index("lays = {")])
BASE = NEW; TRIAL = "/dev/shm/mi/vt100/VT100f/vince-head.film.glb"; ROWS = json.load(open(f"{D}/vince.VT100f.json"))["rows"]; STICK = np.array([171, 126, 94.0])
def lay_of(glb, folder):
    FILES["film"] = glb; a = Lay("film", "laugh"); W = np.asarray(Image.open(f"{LIT}/{folder}/vince_film_cam_laugh.png").convert("RGB")).astype(float); a.W = W; a.F = W[box[1]:box[3] + 1, box[0]:box[2] + 1]; a.L = a.F @ WL; return a
def judge(tag, a):
    mark = p3mark(a.sh, a.L); run, G = stick(a, mark); isst = G is not None and bool((np.abs(a.F[G].mean(0) - STICK) <= 30).all()); rd = ndi.binary_dilation(run, structure=E8) if isst else np.zeros(mark.shape, bool)
    n, g, big, at = p3out(a, a.F, rd); dk = dark(a, a.F)
    print(f"-- {tag}\n   (P3): pale px {int(mark.sum())}; the greatest group {int(G.sum()) if G is not None else 0} px, mean {rgb(a.F[G].mean(0)) if G is not None else 'none'}: {'the stick (within 30 of [171, 126, 94]); its run ' + str(int(run.sum())) + ' px and the px beside are left out' if isst else 'NOT the stick: nothing is left out'}")
    print(f"   (L1) pale px left {n} in {g} groups; the greatest {big} px at {at} (under 30 asked): {'MET' if big < 30 else 'NOT MET'}\n   (L2) dark px {dk} (0 asked): {'MET' if dk == 0 else 'NOT MET'}")
    return big < 30, dk == 0, mark & ~rd
a0 = lay_of(BASE, "v99B_f13"); print(f"read100.py {MODE}: the laugh's peak, close 13.3 degrees, px x {box[0]}..{box[2]}, y {box[1]}..{box[3]}"); b1, b2, m0 = judge("THE BASE: film VT99f 8d1974f4, the lay of that file, its still v99B_f13", a0)
if MODE == "before":
    print(f"(L0) the base must fail (L1): {'fails: MET' if not b1 else 'PASSES: NOT MET: STOP before the build'}"); sys.exit(0 if not b1 else 9)
a1 = lay_of(TRIAL, "v100B_f13"); t1, t2, m1 = judge("THE TRIAL: film VT100f, the lay of that file, its ONE draw v100B_f13", a1); print(f"(L1) {'MET' if t1 else 'NOT MET'}; (L2) {'MET' if t2 else 'NOT MET'}")
hold = np.isin(a0.T, ROWS).any(1); hid = np.where(hold)[0]; c0 = np.isin(a0.tid, hid); c1 = np.isin(a1.tid, hid); pxm = (c0 | c1).reshape(a0.K.shape[0] // S, S, a0.K.shape[1] // S, S).any((1, 3)); allow = np.zeros(a0.W.shape[:2], bool); allow[box[1]:box[3] + 1, box[0]:box[2] + 1] = ndi.binary_dilation(pxm, structure=E8, iterations=3)
dif = np.abs(a1.W - a0.W).max(2); dm = dif > 2; el = dm & ~allow
print(f"(L4) triangles that hold one of the {len(ROWS)} rows: {int(hold.sum())}; px with a cell of one {int(pxm.sum())}; px that differ by over 2 of 255 in any byte: {int(dm.sum())} (greatest {dif.max():.0f}); within 3 px of such a cell {int((dm & allow).sum())}; ELSEWHERE {int(el.sum())}" + (f" (x {np.where(el)[1].min()}..{np.where(el)[1].max()}, y {np.where(el)[0].min()}..{np.where(el)[0].max()}; greatest {dif[el].max():.0f})" if el.any() else "") + f"; px that differ at all in the whole still {int((dif > 0).sum())}; cells whose nearest part differs between the two lays {int((a0.K != a1.K).sum())}: {'MET' if not el.any() else 'NOT MET'}")
dl = (a1.W @ WL) - (a0.W @ WL); nl = int((dl > 2).sum()); print(f"(L5) px of the trial's draw whose luminance stands over the base's by more than 2 levels: {nl}" + (f" (greatest {dl.max():.1f})" if nl else "") + f" (0 asked): {'MET' if nl == 0 else 'NOT MET'}")
lab, n = ndi.label(m0, structure=E8); sz = np.bincount(lab.ravel())[1:]; print("beside, no bar: the base's pale groups of 5 px or more (the stick left out), the same px on the trial:")
for k in np.argsort(-sz) + 1:
    m = lab == k
    if m.sum() >= 5: print(f"   {int(m.sum())} px at {where(m)}: the base's mean {rgb(a0.F[m].mean(0))}, luminance middle {np.median(a0.L[m]):.1f}; the trial's mean {rgb(a1.F[m].mean(0))}, luminance middle {np.median(a1.L[m]):.1f}; of them pale on the trial {int((m & m1).sum())}")
def crop(Wf, xa, ya, w, h, s): return Image.fromarray(Wf[ya:ya + h, xa:xa + w].astype("u1")).resize((w * s, h * s), Image.NEAREST)
P = Image.new("RGB", (12 * 3 + 800, 16 + 2 * (300 + 28)), (24, 24, 28)); dr = ImageDraw.Draw(P)
for r, (nm, xa, ya) in enumerate((("the corner at the picture's left, x 410..489, y 355..414", 410, 355), ("the corner at the picture's right, x 690..769, y 345..404", 690, 345))):
    y = 8 + r * 328; dr.text((14, y), f"{nm}; each px 5 times its size, nearest. LEFT the base VT99f, RIGHT the trial VT100f", fill=(220, 220, 220)); P.paste(crop(a0.W, xa, ya, 80, 60, 5), (12, y + 16)); P.paste(crop(a1.W, xa, ya, 80, 60, 5), (424, y + 16))
P.save(OUT); print(f"the picture {OUT}: {P.size[0]} x {P.size[1]} px, {os.path.getsize(OUT)} B; the laugh's peak close stills' px, two boxes of 80 x 60 px, each px drawn 5 times its size (nearest, no smoothing); left the base VT99f, right the trial VT100f")

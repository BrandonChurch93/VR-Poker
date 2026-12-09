"""litopen.py: the lead's B5266 (4). The opening between the rows of teeth in a lit still: px under luma 70, under 35, and its middle luma.
THE RECIPE, written 12:44 PM MT, Dec 9 (clock read after the writing), before any lit px of these stills was read:
  luma = 0.2126 R + 0.7152 G + 0.0722 B on the picture's 8 bit values (the head's builder's lit_line.py's).
  READ A (a still of the page; needs the files-alone read of the same head file at the same camera and the page's own weights, lip_mid_read.py's shares,
    8 x 8 sub-px a px): the opening = the px of the box of which half or more is the lining or the tongue (kinds 9 and 8) nearest the eye. Printed beside:
    the px half or more upper teeth, lower teeth, gums. The read draws no stick, body or light: a px of the opening may in the page stand behind the stick.
  READ B (any picture, by the picture alone; the one read a copy of F2 can have): in a box round the mouth a tooth px is lowertop.py's copy rule (luma 110
    or more, (max - min) / max under 0.32, R - G under 45). In each column the tooth px make runs; a column with two runs or more has an opening: the px
    between the bottom of its topmost run and the top of its lowest run. Columns with fewer than two runs have none.
  For each read: px, px under luma 70, under 35, their shares, the middle (median) luma, the least and the greatest, the box.
usage: litopen.py A <label> <still.png> <shares.npz>   |   litopen.py B <label> <picture.png> <x0,y0,x1,y1>   (x1, y1 inside)"""
import sys, json, numpy as np
from PIL import Image
mode, lab, pic = sys.argv[1:4]
assert "references/approved" not in pic
A = np.asarray(Image.open(pic).convert("RGB")).astype(float); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
def say(nm, m):
    n = int(m.sum())
    if not n: print(f"{lab} | {nm}: 0 px"); return {"px": 0}
    v = L[m]; ys, xs = np.nonzero(m)
    r = {"px": n, "under70": int((v < 70).sum()), "under35": int((v < 35).sum()), "middle": round(float(np.median(v)), 1), "least": round(float(v.min()), 1), "greatest": round(float(v.max()), 1), "box": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]}
    print(f"{lab} | {nm}: {n} px; under luma 70: {r['under70']} ({r['under70'] / n:.2f}); under 35: {r['under35']} ({r['under35'] / n:.2f}); middle luma {r['middle']}, least {r['least']}, greatest {r['greatest']}; x {r['box'][0]}..{r['box'][2]}, y {r['box'][1]}..{r['box'][3]}")
    return r
def readB(x0, y0, x1, y1):
    R, G, B = A[:, :, 0], A[:, :, 1], A[:, :, 2]; mx = A.max(2); S = (mx - A.min(2)) / np.maximum(mx, 1); tooth = (L >= 110) & (S < 0.32) & (R - G < 45)
    m = np.zeros(L.shape, bool); cols = 0
    for x in range(x0, x1 + 1):
        t = tooth[y0:y1 + 1, x]; ys = np.nonzero(t)[0]
        if len(ys) < 2: continue
        br = np.nonzero(np.diff(ys) > 1)[0]
        if not len(br): continue
        a = ys[br[0]]; b = ys[br[-1] + 1]; m[y0 + a + 1:y0 + b, x] = True; cols += 1
    tb = np.zeros(L.shape, bool); tb[y0:y1 + 1, x0:x1 + 1] = tooth[y0:y1 + 1, x0:x1 + 1]
    print(f"{lab} | READ B in the box x {x0}..{x1}, y {y0}..{y1}: tooth px {int(tb.sum())}; columns with two runs {cols} of {x1 - x0 + 1}")
    return say("READ B, the opening between the runs", m)
out = {"label": lab, "picture": pic}
if mode == "A":
    z = np.load(sys.argv[4]); sh = z["share"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]
    def full(k): m = np.zeros(L.shape, bool); m[y0:y1 + 1, x0:x1 + 1] = k; return m
    op = full(sh[:, :, 8] + sh[:, :, 9] >= 32); out["A"] = say("READ A, the opening (half or more lining or tongue)", op)
    out["A_lining"] = say("   of it, half or more the lining alone", full(sh[:, :, 9] >= 32)); out["A_tongue"] = say("   of it, half or more the tongue alone", full(sh[:, :, 8] >= 32))
    for nm, k in (("upper teeth", 5), ("lower teeth", 6), ("gums", 7)): out[nm] = say(f"   beside: half or more {nm}", full(sh[:, :, k] >= 32))
    mouth = full((sh[:, :, 5] + sh[:, :, 6] + sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9]) >= 32); ys, xs = np.nonzero(mouth)
    if len(xs): out["B"] = readB(int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))
else:
    out["B"] = readB(*[int(v) for v in sys.argv[4].split(",")])
print(json.dumps(out))

#!/usr/bin/env python3
"""read101.py (BARS_f101.md beside this file, pushed before this tool): (G0), (G1), (G3), (G4) by the stills' bytes and the lay (close, 16 cells a px).
The lay, the patch, its core and the ring are ../fore101.py's own lines, run as they stand (film VT99f's lay at the widest speech; the trial changes colour
bytes alone, and the trial's own lay is laid beside and its cells counted against it). Rule (G1) is BARS_r98.md's (R1) with BOTH the core and the ring read
from the still that is judged (fore101.py's forecast had the ring from VT99f's still, since a forecast does not move the ring).
  python3 read101.py before                 (G0): VT99f's still v99B_f13 must fail (G1); exit 9 if it passes
  python3 read101.py after <picture.png>    the trial's ONE draw v101B_f13; the picture (scale and filter printed)"""
import sys, os, json, numpy as np
MODE = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else None; HERE = os.path.dirname(os.path.abspath(__file__))
from PIL import Image, ImageDraw
__file__ = os.path.abspath(os.path.join(HERE, "..", "fore101.py")); FSRC = open(__file__).read(); exec(FSRC[FSRC.index("import sys, os, numpy"):FSRC.index("def r1(")])
TRIAL = "/dev/shm/mi/vt101/VT101f/vince-head.film.glb"; R8 = np.array([24232, 24233, 24255, 24256, 24280, 24281, 24282, 24304])
def g1(F, nm):
    L = F @ WL; q = rg(F); la, lb = np.percentile(L[ring], [10, 90]); qa, qb = np.percentile(q[ring], [10, 90]); cl, cq = np.median(L[core]), np.median(q[core])
    out = int(((L[core] < L[ring].min()) | (L[core] > L[ring].max()) | (q[core] < q[ring].min()) | (q[core] > q[ring].max())).sum()); A, B, C_ = bool(la <= cl <= lb), bool(qa <= cq <= qb), out <= core.sum() / 10; J = int(ring.sum()) >= 60
    print(f"   {nm}: the patch {int(patch.sum())} px, its core {int(core.sum())} px, the ring {int(ring.sum())} px ({'judged' if J else 'under 60: NOT judged'}); the core's mean {rgb(F[core].mean(0))}, the ring's mean {rgb(F[ring].mean(0))}")
    print(f"      (a) the core's middle luminance {cl:.1f} against the ring's {la:.1f}..{lb:.1f}: {'inside' if A else 'OUTSIDE'}; (b) the core's middle red over green {cq:.3f} against the ring's {qa:.3f}..{qb:.3f}: {'inside' if B else 'OUTSIDE'}; (c) core px outside the ring's least..greatest {out} of {int(core.sum())} ({int(core.sum()) // 10} at most): {'inside' if C_ else 'OUTSIDE'}")
    return J and A and B and C_
print(f"read101.py {MODE}: film, the widest speech, close 13.3 degrees; the lay's box x {box[0]}..{box[2]}, y {box[1]}..{box[3]}")
b = g1(a.F, "THE BASE'S STILL: film VT99f 8d1974f4, v99B_f13")
if MODE == "before":
    print(f"(G0) VT99f's still must fail (G1): {'fails: MET' if not b else 'PASSES: NOT MET: STOP before the build'}"); sys.exit(0 if not b else 9)
W0 = np.asarray(Image.open(f"{LIT}/v99B_f13/vince_film_cam_aaWidest.png").convert("RGB")).astype(float); W1 = np.asarray(Image.open(f"{LIT}/v101B_f13/vince_film_cam_aaWidest.png").convert("RGB")).astype(float); F1 = W1[box[1]:box[3] + 1, box[0]:box[2] + 1]
t = g1(F1, "THE TRIAL'S ONE DRAW: film VT101f, v101B_f13"); print(f"(G1) {'MET' if t else 'NOT MET'}")
FILES["film"] = TRIAL; a1 = Lay("film", "wide"); print(f"the trial's own lay: cells whose nearest part differs from VT99f's lay {int((a.K != a1.K).sum())}; cells whose triangle differs {int((a.tid != a1.tid).sum())}; the 5 rows' stored colour in the trial's file: " + "; ".join(rgb(a1.C[i]) for i in ROWS))
def near(rows):
    hid = np.where(np.isin(a.T, rows).any(1))[0]; c = np.isin(a.tid, hid) | np.isin(a1.tid, hid); pxm = c.reshape(a.K.shape[0] // S, S, a.K.shape[1] // S, S).any((1, 3)); al = np.zeros(W0.shape[:2], bool); al[box[1]:box[3] + 1, box[0]:box[2] + 1] = ndi.binary_dilation(pxm, structure=E8, iterations=3); return al, len(hid), int(pxm.sum())
al5, h5, p5 = near(ROWS); al8, h8, p8 = near(R8); dif = np.abs(W1 - W0).max(2); dm = dif > 2; el = dm & ~al5 & ~al8; g4 = dm & al8 & ~al5
def at(m): return f" (x {np.where(m)[1].min()}..{np.where(m)[1].max()}, y {np.where(m)[0].min()}..{np.where(m)[0].max()}; greatest {dif[m].max():.0f})" if m.any() else ""
print(f"(G3) triangles that hold one of the 5 rows: {h5}; px with a cell of one {p5}; px of the 1280 x 720 still that differ from VT99f's still by over 2 of 255 in any byte: {int(dm.sum())} (greatest {dif.max():.0f}){at(dm)}; within 3 px of such a cell {int((dm & al5).sum())}; under (G4) {int(g4.sum())}; ELSEWHERE {int(el.sum())}{at(el)}; px that differ at all in the whole still {int((dif > 0).sum())}: {'MET' if not el.any() else 'NOT MET'}")
print(f"(G4) VT100f's share at the widest speech: triangles that hold one of its 8 rows: {h8}; px with a cell of one {p8}; px that differ by over 2 of 255 within 3 px of such a cell and not within 3 px of the 5 rows' triangles: {int(g4.sum())}{at(g4)} (0 asked): {'MET' if not g4.any() else 'NOT MET'}")
low1 = a1.sh[:, :, 3] >= 1; print(f"beside, no bar: rule (P6)'s count by the trial's lay: px with a cell of the lower teeth apart from the main row {int((low1 & ~(lab == main)).sum())} (38 by VT99f's lay; teeth do not bend: (P6) stays NOT MET by name); px of the main row that differ by over 2: {int((dm[box[1]:box[3] + 1, box[0]:box[2] + 1] & (lab == main) & ~ndi.binary_dilation(patch, structure=E8, iterations=3)).sum())}")
k = 10; xa, ya = 564, 546
def pan(Wf, mark):
    im = Image.fromarray(Wf[ya:ya + 30, xa:xa + 40].astype("u1")).resize((40 * k, 30 * k), Image.NEAREST); dr = ImageDraw.Draw(im)
    if mark:
        ys, xs = np.where(patch); dr.rectangle([(xs.min() + box[0] - xa) * k - 2, (ys.min() + box[1] - ya) * k - 2, (xs.max() + 1 + box[0] - xa) * k + 1, (ys.max() + 1 + box[1] - ya) * k + 1], outline=(0, 255, 255))
    return im
P = Image.new("RGB", (3 * 400 + 48, 300 + 40), (22, 22, 28)); dr = ImageDraw.Draw(P)
for i, (im, nm) in enumerate(((pan(W0, False), "the base's still VT99f (v99B_f13)"), (pan(W1, False), "the trial's ONE draw VT101f (v101B_f13)"), (pan(W1, True), "the same, the patch's own box drawn"))): P.paste(im, (12 + i * 412, 28)); dr.text((12 + i * 412, 10), nm, fill=(235, 235, 235))
P.save(OUT); print(f"the picture {OUT}: {P.size[0]} x {P.size[1]} px, {os.path.getsize(OUT)} B; the widest speech close stills' px, x 564..603, y 546..575 (40 x 30 px), each px drawn 10 times its size (nearest, no smoothing); left the base's still VT99f, middle the trial VT101f, right the trial with the patch's box")

# B5839 (3) scratch: the px that differ between two stills of one view, the box they fill, and where they lie against
# the boxes of the boxes file (the head's drawn points; the points the named shapes move). A px differs when any of
# its four channels differs.
import sys, json, hashlib
import numpy as np
from PIL import Image
a, b = sys.argv[1], sys.argv[2]
boxes = json.load(open(sys.argv[3])) if len(sys.argv) > 3 and sys.argv[3] != "-" else None
ia = np.asarray(Image.open(a).convert("RGBA")).astype(np.int16); ib = np.asarray(Image.open(b).convert("RGBA")).astype(np.int16)
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()[:12]
print(f"A {a} sha256 {sha(a)}\nB {b} sha256 {sha(b)}")
if ia.shape != ib.shape:
    print("sizes differ", ia.shape, ib.shape); sys.exit(1)
H, W = ia.shape[:2]
d = np.abs(ia - ib).max(axis=2)
m = d > 0
px = int(m.sum())
print(f"px that differ {px} of {W*H}; greatest channel step {int(d.max())}")
if px == 0: sys.exit(0)
ys, xs = np.nonzero(m)
x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
print(f"box they fill: x {x0}..{x1}, y {y0}..{y1} ({x1-x0} by {y1-y0} px, {(x1-x0)*(y1-y0)} px; {100*px/((x1-x0)*(y1-y0)):.1f} % of the box differs)")
for step in (1, 2, 4, 8, 16, 32, 64):
    print(f"  px with a channel step of {step} or more: {int((d >= step).sum())}")
def inside(bx, pad=0):
    X0, Y0, X1, Y1 = [int(round(v)) for v in bx]
    X0 = max(0, X0 - pad); Y0 = max(0, Y0 - pad); X1 = min(W, X1 + 1 + pad); Y1 = min(H, Y1 + 1 + pad)
    return int(m[Y0:Y1, X0:X1].sum()), (X0, Y0, X1, Y1)
if boxes:
    B = boxes["boxes"]
    n, bx = inside(B["head"])
    print(f"the head's drawn points (all shapes under the head mount, {len(B['meshes'])} shapes; posed {B['posed']}): box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]} ({bx[2]-bx[0]} by {bx[3]-bx[1]} px): {n} of the {px} px lie inside ({100*n/px:.1f} %), {px-n} outside")
    for g, G in B["groups"].items():
        for key, words in (("anyStep", "every point the shapes move at all"), ("tenthOfGreatest", "points moved a tenth of the shape's greatest step or more")):
            if G[key] is None: print(f"  {g}: {words}: no point found"); continue
            n, bx = inside(G[key])
            print(f"  {g} ({words}): box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]} ({bx[2]-bx[0]} by {bx[3]-bx[1]} px): {n} of the {px} px inside ({100*n/px:.1f} %), {px-n} outside")
        print(f"    shapes found: {len(G['shapesFound'])}; points moved at all {G['points']}")
    for me in B["meshes"]:
        n, bx = inside(me["box"])
        print(f"  shape {me['name']}: {me['points']} points, {me['shapes']} face shapes, box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]}: {n} px inside")
# where they lie by rows and columns of the box, in eighths
print("the px by eighths of their own box (rows top to bottom, columns left to right):")
for r in range(8):
    ya, yb = y0 + (y1 - y0) * r // 8, y0 + (y1 - y0) * (r + 1) // 8
    print("  " + " ".join(f"{int(m[ya:yb, x0 + (x1-x0)*c//8 : x0 + (x1-x0)*(c+1)//8].sum()):6d}" for c in range(8)))

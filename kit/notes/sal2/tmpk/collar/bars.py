# The four bars of B2022 (3) on a close cell at his cards, read off the unlit pass (each px says which mesh it is).
#   python3 bars.py <trial dir> <reference dir (aa358037)> <tier>
# HOW EACH BAR IS COUNTED (so the next reader counts the same), on the 640x480 close cell at his cards
# (performance("sal.action.look-at-his-cards.2", 20), lookAt(0, 0.74, -0.30), fov 26.3, bench page still=1 grade=aces):
#   The cell is drawn a second time unlit, each mesh in one flat colour (head red, the head's other parts yellow, shirt green,
#   tie blue, vest magenta, jacket cyan, all else white; on rough by the vertex colours). A px that is not exactly one of
#   those colours (blended at an edge) is left out of every count.
#   Bar 1: px that are shirt in the trial and head in aa358037's cell. 0.
#   Bar 2, both ways, both printed: (a) on each row y360..469, vest px that have shirt px to their left and to their right on
#          the same side of the tie, within x235..401 (the open notch between a point and the shirt front counts here);
#          (b) vest px in pieces (4-neighbour) that do not touch the rim of the box x235..401, y360..469 (slits and holes).
#   Bar 3: px that are shirt in the trial and vest or jacket in aa358037's cell. At least 1,000.
#   Bar 4: for each column x250..390 the lowest head px at y >= 300 (none: -1); a step is a pair of neighbouring columns
#          whose lowest px differ by 2 px or more. The trial's count is held against aa358037's by this same reader
#          (11 on film, 12 on rough), not against another reader's 8.
import sys, os, numpy as np
CELL = os.environ.get("CELL", "cards")
from PIL import Image
trial, ref, tier = sys.argv[1], sys.argv[2], sys.argv[3]
NAMES = ["bg", "head", "headOther", "shirt", "tie", "vest", "jacket", "other"]
PAL = np.array([[0,0,0],[255,0,0],[255,255,0],[0,255,0],[0,0,255],[255,0,255],[0,255,255],[255,255,255]], dtype=np.int32)
def classes(path):
    a = np.asarray(Image.open(path).convert("RGB"), dtype=np.int32)
    d = ((a[:, :, None, :] - PAL[None, None, :, :]) ** 2).sum(-1)
    c = d.argmin(-1); c[d.min(-1) > 0] = -1  # a px blended of two kinds at an edge is no kind: not counted
    return c, (d.min(-1) > 0).sum()
T, tmix = classes(f"{trial}/{tier}.{CELL}.close.id.png")
R, rmix = classes(f"{ref}/{tier}.{CELL}.close.id.png")
H, W = T.shape
HEAD, SHIRT, TIE, VEST, JACKET = 1, 3, 4, 5, 6
box = lambda m: "none" if not m.any() else f"x{np.where(m.any(0))[0].min()}-{np.where(m.any(0))[0].max()},y{np.where(m.any(1))[0].min()}-{np.where(m.any(1))[0].max()}"
# 1: cloth over skin at the jaw: shirt in the trial where the reference shows the head.
over = (T == SHIRT) & (R == HEAD)
# 2: vest colour inside the collar: on a row, vest px with shirt px to their left AND to their right on the same side of the tie.
inside = np.zeros_like(T, dtype=bool)
X0, X1, Y0, Y1 = 235, 402, 360, 470  # the readers' box of the collar: x235-401, y360-469
for y in range(Y0, Y1):
    row = T[y]
    tie = np.where(row[X0:X1] == TIE)[0] + X0
    cuts = [(X0, tie.min()), (tie.max() + 1, X1)] if tie.size else [(X0, W // 2), (W // 2, X1)]
    for a, b in cuts:
        s = np.where(row[a:b] == SHIRT)[0]
        if s.size < 2: continue
        seg = row[a + s.min(): a + s.max() + 1]
        inside[y, a + s.min(): a + s.max() + 1] = seg == VEST
# 2b: vest px in the box in pieces that do not reach the box's rim (shut in by cloth, skin or tie): slits and holes.
from scipy import ndimage
lab, n = ndimage.label(T[Y0:Y1, X0:X1] == VEST)
rim = set(lab[0, :]) | set(lab[-1, :]) | set(lab[:, 0]) | set(lab[:, -1])
shut = np.zeros_like(T, dtype=bool)
shut[Y0:Y1, X0:X1] = (lab > 0) & ~np.isin(lab, list(rim))
rowwise = int(inside.sum()); inside = inside | shut
# 3: collar cloth outside the plain V: shirt in the trial where the reference shows vest or jacket.
outside = (T == SHIRT) & ((R == VEST) | (R == JACKET))
# 4: the skin's lower edge: the lowest head px of each column x 250..390; steps of 2 px or more between neighbours.
def edge(C):
    ys = []
    for x in range(250, 391):
        col = np.where(C[300:, x] == HEAD)[0]
        ys.append(300 + col.max() if col.size else -1)
    ys = np.array(ys)
    d = np.abs(np.diff(ys))
    return ys, int((d >= 2).sum()), int((d >= 4).sum())
ty, t2, t4 = edge(T); ry, r2, r4 = edge(R)
shirt_box = lambda C: int((C[360:470, 235:402] == SHIRT).sum())
print(f"{tier}: trial {trial} against reference {ref}; blended edge px left out of every count: {tmix} and {rmix}")
print(f" bar 1, cloth over skin (0): {int(over.sum())} px, {box(over)}")
print(f" bar 2, vest inside the collar (0): {int(inside.sum())} px, {box(inside)}; of them between cloth and cloth on a row (the open notch counts here): {rowwise}; shut in on all sides (slits, holes): {int(shut.sum())}, {box(shut)}")
print(f" bar 3, collar cloth outside the plain V (>= 1000): {int(outside.sum())} px, {box(outside)}")
print(f" bar 4, steps of 2 px or more in the skin's lower edge, x250..390 (no more than the reference by this reader): trial {t2} (of 4 px: {t4}); reference {r2} (of 4 px: {r4})")
print(f" edge y at x250,260..390: trial {list(map(int, ty[::10]))}; reference {list(map(int, ry[::10]))}")
print(f" shirt px in x235-401,y360-469: trial {shirt_box(T)}, reference {shirt_box(R)}; head px that differ: {int(((T == HEAD) != (R == HEAD)).sum())}")
ok = over.sum() == 0 and inside.sum() == 0 and outside.sum() >= 1000 and t2 <= r2
print(f" ROW {'PASSES' if ok else 'FAILS'}")

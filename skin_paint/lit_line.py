"""lit_line.py <picture.png> <name> <x0> <yLo> <yHi> [box=l,t,r,b]: how many levels the lips' line stands under the lips beside it.

Lead's B5247 (4). THE RECIPE, written before any lit px was read (Report 37, 12:17:20 PM MT, Dec 9):
  the picture's px are its 8 bit values, Rec. 709 luma (0.2126 R + 0.7152 G + 0.0722 B);
  the 40 columns are x0 .. x0+39; the 11 middle columns are x0+13 .. x0+23;
  the row of the lips' line is the row of yLo .. yHi whose mean luma over the 11 middle columns is least;
  in each column the line's px is the px of least luma within 2 rows of that row (the upper one at a tie);
  "the lips beside it" are the px 2 rows over and 2 rows under the line's px;
  the column's number is their mean less the line's luma.
Printed: the luma table (the line's row - 5 .. + 6), each column's number, and the middle value, the least and the
greatest over the 40 columns and over the 11 middle ones.
With box=l,t,r,b (px of the picture, fractions allowed) the box is first brought to 40 by 12 px by the mean of the px
each new px covers (PIL's BOX, on the 8 bit values), and x0 = 0, yLo..yHi are rows of that 40 by 12: for a copy of a
picture brought to the same px across the mouth. No picture inside references/approved/ is ever named to this tool.
"""
import sys, numpy as np
from PIL import Image
path, name, x0, yLo, yHi = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
assert "references/approved" not in path
im = Image.open(path).convert("RGB")
box = [a for a in sys.argv[6:] if a.startswith("box=")]
if box:
    b = tuple(float(v) for v in box[0][4:].split(",")); im = im.resize((40, 12), Image.BOX, box=b); print(f"{name}: the box {b} of {path} ({(b[2] - b[0]) / 40:.3f} px of it to a px across, {(b[3] - b[1]) / 12:.3f} down)")
A = np.asarray(im).astype(float); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
mid = list(range(x0 + 13, x0 + 24)); rows = list(range(yLo, yHi + 1)); row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]
print(f"{name}: {path}, {im.size[0]} x {im.size[1]} px; columns {x0}..{x0 + 39}, the 11 middle {mid[0]}..{mid[-1]}; the line's row is y {row} (mean luma over the 11 middle columns {L[row, mid].mean():.1f}; rows {yLo}..{yHi} read: " + ", ".join(f"{L[y, mid].mean():.0f}" for y in rows) + ")")
ya, yb = max(row - 5, 0), min(row + 6, L.shape[0] - 1)
print("      x " + " ".join(f"{x:3d}" for x in range(x0, x0 + 40)))
for y in range(ya, yb + 1): print(f"  y {y:3d} " + " ".join(f"{L[y, x]:3.0f}" for x in range(x0, x0 + 40)))
num = []; ln = []; ov = []; un = []; yy = []
for x in range(x0, x0 + 40):
    c = [y for y in range(row - 2, row + 3) if 0 <= y < L.shape[0]]; y1 = c[int(np.argmin([L[y, x] for y in c]))]
    o = L[max(y1 - 2, 0), x]; u = L[min(y1 + 2, L.shape[0] - 1), x]; num.append((o + u) / 2 - L[y1, x]); ln.append(L[y1, x]); ov.append(o); un.append(u); yy.append(y1)
num = np.array(num)
print("  line y " + " ".join(f"{v:3d}" for v in yy)); print("  line   " + " ".join(f"{v:3.0f}" for v in ln)); print("  over   " + " ".join(f"{v:3.0f}" for v in ov)); print("  under  " + " ".join(f"{v:3.0f}" for v in un)); print("  number " + " ".join(f"{v:3.0f}" for v in num))
m = num[13:24]
print(f"  LEVELS THE LINE STANDS UNDER THE LIPS BESIDE IT: over the 40 columns middle {np.median(num):.1f}, least {num.min():.1f}, greatest {num.max():.1f}; over the 11 middle columns middle {np.median(m):.1f}, least {m.min():.1f}, greatest {m.max():.1f}; the line's own luma: 40 columns middle {np.median(ln):.0f}, 11 middle {np.median(ln[13:24]):.0f}; the lips beside (mean of over and under): 40 columns middle {np.median((np.array(ov) + np.array(un)) / 2):.0f}, 11 middle {np.median(((np.array(ov) + np.array(un)) / 2)[13:24]):.0f}")

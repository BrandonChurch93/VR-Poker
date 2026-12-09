"""lips_rest_outline.py <picture.png> <name> <x0> <yLo> <yHi> [box=l,t,r,b]: how many px high each lip stands over and under the lips' line at rest, by its redness.

A read, no bar. THE RECIPE, written before any px of this read was read (after Report 46; the tool's first commit b1a8672d said 1:09 PM here, a time I had not read, struck; the clock read at this line's writing: 1:06:53 PM MT, Dec 9; what I had read
before: the luma of 12 rows about the line, Report 38; no redness, and nothing farther than 6 rows from the line):
  the picture's px are its 8 bit values; luma is Rec. 709; the redness q of a px is 100 * (R - G) / (R + G + B) (0 where the sum is 0);
  the 40 columns are x0 .. x0+39, the 11 middle ones x0+13 .. x0+23, the 28 rows are the line's row - 14 .. + 13;
  the row of the lips' line is the row of yLo .. yHi whose mean luma over the 11 middle columns is least (lit_line.py's);
  in each column the line's px is the px of least luma within 2 rows of that row (the upper one at a tie) (lit_line.py's);
  the skin's redness over the lips in a column is the mean q of the 3 top rows of the 28; under the lips, of the 3 bottom rows;
  a side's peak is the greatest q of the px 2 .. 8 rows from the line's px on that side;
  a side's threshold is the skin's redness there plus half of (the peak less the skin's redness);
  where the peak stands less than 2.0 over the skin's redness the column has no lip read on that side (height 0, said);
  the lip's height on a side is the count of px, going out from the px 2 rows from the line's px, up to the first px whose q
  is under the threshold, plus the 1 px beside the line (so a lip whose 2nd px is already under reads 1... and is said as 1).
Printed: the q table of the 28 rows, each column's two heights, and their middle value, least and greatest over the 40 columns,
over the 28 columns free of the stick (x0 .. x0+27) and over the 11 middle ones; and the upper lip's top row and the lower
lip's bottom row, by column, as rows from the line's row (the outline).
With box=l,t,r,b the box is first brought to 40 by 28 px by the mean of the px each new px covers (PIL's BOX), x0 = 0 and
yLo..yHi are rows of that 40 by 28. No picture inside references/approved/ is ever named to this tool.
"""
import sys, numpy as np
from PIL import Image
path, name, x0, yLo, yHi = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
assert "references/approved" not in path
im = Image.open(path).convert("RGB")
box = [a for a in sys.argv[6:] if a.startswith("box=")]
if box:
    b = tuple(float(v) for v in box[0][4:].split(",")); im = im.resize((40, 28), Image.BOX, box=b); print(f"{name}: the box {b} of {path} ({(b[2] - b[0]) / 40:.3f} px of it to a px across, {(b[3] - b[1]) / 28:.3f} down)")
A = np.asarray(im).astype(float); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
S = A.sum(2); Q = np.where(S > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S, 1), 0)
mid = list(range(x0 + 13, x0 + 24)); rows = list(range(yLo, yHi + 1)); row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]
ya, yb = row - 14, row + 13
assert ya >= 0 and yb < L.shape[0], (ya, yb, L.shape)
print(f"{name}: {path}, {im.size[0]} x {im.size[1]} px; columns {x0}..{x0 + 39}; the line's row is y {row}; the 28 rows y {ya}..{yb}")
print("  q = 100 (R - G) / (R + G + B):")
print("      x " + " ".join(f"{x:3d}" for x in range(x0, x0 + 40)))
for y in range(ya, yb + 1): print(f"  y {y:3d} " + " ".join(f"{Q[y, x]:3.0f}" for x in range(x0, x0 + 40)) + ("   <- the line's row" if y == row else ""))
up = []; lo = []; top = []; bot = []; sk_u = []; sk_l = []; pk_u = []; pk_l = []
for x in range(x0, x0 + 40):
    c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]
    for side, sgn, skinrows in (("u", -1, range(ya, ya + 3)), ("l", 1, range(yb - 2, yb + 1))):
        skin = float(np.mean([Q[y, x] for y in skinrows])); ys = [y1 + sgn * k for k in range(2, 9) if ya <= y1 + sgn * k <= yb]
        peak = max(Q[y, x] for y in ys); thr = skin + (peak - skin) / 2; h = 0
        if peak - skin >= 2.0:
            h = 1; k = 2
            while ya <= y1 + sgn * k <= yb and Q[y1 + sgn * k, x] >= thr: h += 1; k += 1
        if side == "u": up.append(h); top.append(y1 - h - row if h else 0); sk_u.append(skin); pk_u.append(peak)
        else: lo.append(h); bot.append(y1 + h - row if h else 0); sk_l.append(skin); pk_l.append(peak)
up = np.array(up); lo = np.array(lo)
for nm, v, f in (("skin q over", sk_u, "3.0f"), ("peak q over", pk_u, "3.0f"), ("UPPER LIP px", up, "3d"), ("its top row ", top, "3d"), ("skin q under", sk_l, "3.0f"), ("peak q under", pk_l, "3.0f"), ("LOWER LIP px", lo, "3d"), ("its bottom  ", bot, "3d")):
    print(f"  {nm} " + " ".join(format(a, f) for a in v))
def st(v): return f"middle {np.median(v):.1f}, least {v.min()}, greatest {v.max()}, columns with none {(v == 0).sum()}"
for nm, sl in (("the 40 columns", slice(0, 40)), ("the 28 columns free of the stick", slice(0, 28)), ("the 11 middle columns", slice(13, 24))):
    print(f"  {name}, {nm}: upper lip px high: {st(up[sl])}; lower lip px high: {st(lo[sl])}; both with the line: middle {np.median(up[sl] + lo[sl] + 1):.1f}; lower over upper (of the middles): {np.median(lo[sl]) / max(np.median(up[sl]), 1e-9):.2f}")

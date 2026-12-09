"""upper_lip_whole.py <tier> <line's row y at rest>: the showing points next over the lips' line at rest ACROSS THE WHOLE MOUTH, by
the raster alone (the stick is NOT drawn, so the part behind it is read too). shade_sum.py's raster on the page's own read at rest
from seat1; a read, no draw, no file made, nothing placed.
THE RECIPE, written before any of its numbers was read (clock read 2:17:40 PM MT, Dec 9; why: Report 61's caution, the first set
was cut by the reader's 28 columns, not by the lip's width):
  the mouth's columns are the px columns of x 590..700 in which a cell of the rows y (line's row - 12) .. (line's row + 12) shows,
  nearest the eye, skin behind the lips (kinds 3, 4, 12);
  in each such column the line's top is the topmost px row with such a cell; the three rows of the column are that row and the two
  over it (in x 624..651 on film the first set's rows were y 363..365 and the line's top row is expected at y 365; the tool prints
  how the rows fall so that this is read, not taken);
  the whole set: the distinct corner points of showing-skin triangles (kinds 1, 2) shown in those cells;
  printed: the mouth's columns (first, last, count), the line's top row by column, the whole set's count, its COLOR_0 counts, how
  many are a line's own point, how many behind the lips, how many hold (157,52,44); the first set (x 624..651, rows 1 to 3 over
  the line's row) found again, how many of it are in the whole set and how many of the whole set lie outside it; the triangles
  with a corner in the whole set; the whole set's rest places in the head's frame (least and greatest x, y, z, in mm).
CORRECTED after the first print, a word alone, no number: the places are in the file's thousandths (place_views.py's unit), which I
had written as mm without reading that the file's unit is a metre of his head; the print now says the file's thousandths.
"""
import sys, collections
src = open('/tmp/vh/seam/shade_sum.py').read(); pre = src[src.index('import sys, io, json'):src.index("for nm, SET in ((")]
TIER, LY = sys.argv[1], int(sys.argv[2])
sys.argv = ['x', f'public/assets/men/vince-head.{TIER}.glb', f'/tmp/vh/pw/restb.{TIER}.json', 't', '540,200,760,440', 'cam=0,1.25,0.898,-0.859,1.23,0,70']
exec(pre)
def cells(x, y): return (slice(y * S - y0b, (y + 1) * S - y0b), slice(x * S - x0b, (x + 1) * S - x0b))
cols = []; tops = {}; whole = set()
for x in range(590, 701):
    top = None
    for y in range(LY - 12, LY + 13):
        if np.isin(shows[cells(x, y)], [3, 4, 12]).any(): top = y; break
    if top is None: continue
    cols.append(x); tops[x] = top
    for y in (top - 2, top - 1, top):
        c = cells(x, y); whole |= set(T0[tid[c][np.isin(shows[c], [1, 2])]].ravel().tolist())
first = set()
for dy in (-3, -2, -1):
    for x in range(624, 652):
        c = cells(x, LY + dy); first |= set(T0[tid[c][np.isin(shows[c], [1, 2])]].ravel().tolist())
w = np.array(sorted(whole)); c255 = np.round(C[:, :3] * 255).astype(int)
runs = []; 
for x in cols:
    if runs and runs[-1][2] == tops[x] and runs[-1][1] == x - 1: runs[-1][1] = x
    else: runs.append([x, x, tops[x]])
print(f"{TIER}, rest, seat1, the stick not drawn: the mouth's columns x {cols[0]}..{cols[-1]}, {len(cols)} columns" + ("" if len(cols) == cols[-1] - cols[0] + 1 else " (NOT one run)"))
print("  the line's top row by column: " + "; ".join(f"x {a}..{b} y {t}" for a, b, t in runs))
print(f"  the whole set: {len(w)} points; by COLOR_0 {dict(collections.Counter(map(tuple, c255[w].tolist())))}; a line's own point {int(line[w].sum())}; behind the lips {int(behind[w].sum())}")
print(f"  the first set (x 624..651, rows 1 to 3 over y {LY}): {len(first)} points; of them in the whole set {len(first & whole)}; of the whole set outside the first {len(whole - first)}")
print(f"  triangles with a corner in the whole set: {int(np.isin(T0, w).any(1).sum())}")
P0 = h['P'][w] * 1000
print(f"  the whole set's rest places in the head's frame, in the file's thousandths: x {P0[:, 0].min():.1f}..{P0[:, 0].max():.1f}, y {P0[:, 1].min():.1f}..{P0[:, 1].max():.1f}, z {P0[:, 2].min():.1f}..{P0[:, 2].max():.1f}; left of the middle (x < 0) {int((P0[:, 0] < 0).sum())}, right {int((P0[:, 0] >= 0).sum())}")

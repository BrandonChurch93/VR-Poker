#!/usr/bin/env python3
"""mn1_vi.py <base spoken close> <trial spoken close>   (B5745; a find on mn1_bars.py of 9b6bd17a)
THE FIND: at the spoken frame mn1_bars.py's read() takes the LARGEST teeth-coloured piece as the upper row. At that frame the largest piece is the LOWER
row (rows y 138 to 149 of the cut); the upper row is the smaller piece above it (y 109 to 115). So bar (vi) was read on the lower teeth, on the base and
on the trial, and so was the spoken half of mn1_cols.py. The laugh's bars are not touched by this: there the largest piece is the upper row.
THIS READ: the same colours as mn1_bars.py (its lines are run as they stand); of the two largest teeth-coloured pieces the one whose mean row is the
higher in the picture is the upper row. show(c) = the count of its px in column c. BAR (vi) as worded on 9b6bd17a: no column that shows 3 px or more on
the base shows under 3 px on the trial. Every column is printed."""
import sys, os
A = sys.argv[1:]; src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mn1_bars.py')).read(); exec(src[:src.index("A = sys.argv[1:]")])
def upper(f):
    X0, Y0, X1, Y1 = CLOSE; a = np.asarray(Image.open(f).convert('RGB')).astype(float)[Y0:Y1, X0:X1]; R, G, B = a[..., 0], a[..., 1], a[..., 2]; H, Wd = R.shape
    lum = 0.299 * R + 0.587 * G + 0.114 * B; mx = a.max(2); mn = a.min(2); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    d = np.maximum(mx - mn, 1e-9); hue = np.where(mx == R, ((G - B) / d) % 6, np.where(mx == G, (B - R) / d + 2, (R - G) / d + 4)) * 60
    teeth = (hue >= 17) & (hue <= 45) & (sat < 0.47) & (lum >= 90); l, n = ndi.label(teeth); objs = ndi.find_objects(l)
    ok = [i for i, sl in enumerate(objs, 1) if sl[0].start > 0 and sl[1].start > 0 and sl[0].stop < H and sl[1].stop < Wd and sl[0].stop - sl[0].start < 0.3 * H]
    two = sorted(ok, key=lambda i: -int((l == i).sum()))[:2]; said = [(int((l == i).sum()), objs[i - 1][0].start, objs[i - 1][0].stop - 1, objs[i - 1][1].start, objs[i - 1][1].stop - 1) for i in two]
    up = min(two, key=lambda i: np.nonzero(l == i)[0].mean()); U = l == up
    return U, said, read(f, CLOSE)
Ub, sb, rb = upper(A[0]); Ut, st, rt = upper(A[1])
for nm, s, r, U in (('base', sb, rb, Ub), ('trial', st, rt, Ut)):
    ys, xs = np.nonzero(U); print(f"{nm}: the two largest teeth-coloured pieces (px, rows y, columns x): {s}; mn1_bars.py read the piece of {r['px']} px; the upper row here: {int(U.sum())} px, y {ys.min()}-{ys.max()}, x {xs.min()}-{xs.max()}")
cb = Ub.sum(0); ct = Ut.sum(0); cs = [c for c in range(Ub.shape[1]) if cb[c] or ct[c]]; line = []
print("x: base show / trial show, every column of the upper row")
for c in cs:
    line.append(f"{c}: {int(cb[c])}/{int(ct[c])}")
    if len(line) == 12: print("  " + "  ".join(line)); line = []
if line: print("  " + "  ".join(line))
new = [c for c in cs if cb[c] >= 3 and ct[c] < 3]; ub = [c for c in cs if 0 < cb[c] < 3]; ut = [c for c in cs if 0 < ct[c] < 3]
print(f"columns under 3 px: base {len(ub)} {ub}; trial {len(ut)} {ut}")
print(f"(vi) columns of 3 px or more on the base that show under 3 px on the trial: {len(new)} {new}: {'HOLDS' if not new else 'MISSED'}")
print(f"changed columns: {[(c, int(cb[c]), int(ct[c])) for c in cs if cb[c] != ct[c]]}")

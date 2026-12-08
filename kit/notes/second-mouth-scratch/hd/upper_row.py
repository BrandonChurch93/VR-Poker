# upper_row.py <still> <all parts painted> <upper teeth painted> <gums painted> <box> <name>: B2730 (2)'s three numbers on one still.
# Opening = px the paint of parts 1 to 5 changed by over 40; teeth = px the paint of part 1 changed by over 40 (the same of part 4: gums).
# The teeth's line = the px row where the upper teeth are widest. Reach = the teeth's span on that row over the opening's span on the
# widest row of the opening; side gaps = px from the opening's two ends (widest row) to the teeth's two ends (their line).
# Under the lip: in each px column of the teeth, px from the opening's top to the teeth's top; told: median, greatest, columns over 1 px,
# and how many of those px are gum.
import sys, numpy as np
from PIL import Image
x0, y0, x1, y1 = map(int, sys.argv[5].split(','))
cut = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]
a = cut(sys.argv[1]); d = lambda p: np.abs(cut(p) - a).max(2) > 40
op, te, gu = d(sys.argv[2]), d(sys.argv[3]), d(sys.argv[4])
span = lambda m: [(y, xs.min(), xs.max()) for y in range(m.shape[0]) for xs in [np.nonzero(m[y])[0]] if len(xs)]
so = max(span(op), key=lambda r: r[2] - r[1]); st = max(span(te), key=lambda r: r[2] - r[1])
ow, tw = so[2] - so[1] + 1, st[2] - st[1] + 1
gaps = []; gum = 0; tall = []
for x in range(st[1], st[2] + 1):
    oy = np.nonzero(op[:, x])[0]; ty = np.nonzero(te[:, x])[0]
    if len(oy) and len(ty):
        gaps.append(int(ty.min() - oy.min())); gum += int(gu[oy.min():ty.min(), x].sum()); tall.append(len(ty))
g = np.array(gaps); oh = op.any(1).sum()
print(f"{sys.argv[6]}: opening {ow} px wide (row {so[0]}, x {so[1]}-{so[2]}), {oh} px tall; upper teeth {tw} px wide (row {st[0]}, x {st[1]}-{st[2]}); "
      f"reach {tw / ow:.2f}; side gaps left {st[1] - so[1]} px, right {so[2] - st[2]} px; under the lip: median {int(np.median(g))}, greatest {g.max()}, "
      f"columns over 1 px {int((g > 1).sum())} of {len(g)}, of those px {gum} are gum of {int(g[g > 0].sum())}; teeth tall median {int(np.median(tall))}, greatest {max(tall)}")

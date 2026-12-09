"""B5136 (3), bar (N2): outside the box of the tooth and its gum 0 px differ from the refit. The boxes are those set before VT88 in ../b5112/BARS_f.md
(20 px round the tooth's and the gums' px on the refit's stills): 13.3 degrees x 546..605, y 657..709; 26.3 degrees x 533..580, y 589..632. Counted: px
that differ AT ALL (any channel, any step), on the lit still and on the parts' still. usage: outside.py <refit's stills dir> <trial's stills dir>"""
import sys, numpy as np
from PIL import Image
A, B = sys.argv[1:3]
for s, box in (('vince_film_seat6_laugh', (546, 657, 605, 709)), ('vince_film_seat_laugh', (533, 589, 580, 632))):
    for kind in ('', '.parts'):
        a = np.array(Image.open(f"{A}/{s}{kind}.png").convert('RGB')).astype(int); b = np.array(Image.open(f"{B}/{s}{kind}.png").convert('RGB')).astype(int)
        d = np.abs(a - b).max(2); m = d > 0; ins = np.zeros_like(m); ins[box[1]:box[3] + 1, box[0]:box[2] + 1] = True
        ys, xs = np.nonzero(m); bx = f"x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}, greatest step {int(d.max())}" if len(ys) else "none"
        print(f"{s}{kind}: px differing at all {int(m.sum())} ({bx}); inside the box x {box[0]}..{box[2]}, y {box[1]}..{box[3]}: {int((m & ins).sum())}; (N2) outside: {int((m & ~ins).sum())}")
        if (m & ~ins).any():
            ys, xs = np.nonzero(m & ~ins); print(f"   outside: x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; greatest step {int(d[m & ~ins].max())}")

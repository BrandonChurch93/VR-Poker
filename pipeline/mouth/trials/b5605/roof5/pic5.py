#!/usr/bin/env python3
"""pic5.py: one picture of sum5.py's check (no draw): the base still's box (ad91a0d7 DRAWN, vt95w_was) beside the two SUMMED stills (VT93r, VT92r),
the laugh's peak above and the widest speech below; each cell the mask's own box at x 6, nearest. A summed cell is the sum's, not the page's."""
import sys, os, numpy as np
from PIL import Image, ImageDraw
OUT = sys.argv[1] if len(sys.argv) > 1 else "/dev/shm/mi/tmp/b5605_sum5.png"; sys.argv = ["sum5.py"]; 
HERE = os.path.dirname(os.path.abspath(__file__)); SRC5 = open(os.path.join(HERE, "sum5.py")).read(); g = {"__file__": os.path.join(HERE, "sum5.py")}; exec(SRC5[:SRC5.index("# the drawn reads")], g)  # sum5.py's own head: its functions, no check run
POSE, summed, glbcol = g["POSE"], g["summed"], g["glbcol"]; S = 6
cols = [("ad91a0d7 DRAWN (the base still)", None), ("VT93r SUMMED (drawn middle luma 40.15; summed 40.01)", "/dev/shm/mi/vt93/VT93r/vince-head.rough.glb"), ("VT92r SUMMED (drawn 42.08; summed 42.08)", "/dev/shm/mi/vt92/VT92r/vince-head.rough.glb")]
cells = {}
for p in ("laugh", "wide"):
    for i, (nm, path) in enumerate(cols):
        A = POSE[p]["A"] if path is None else summed(p, glbcol(path)[0]); im = Image.fromarray(A.astype(np.uint8)); cells[(p, i)] = im.resize((im.width * S, im.height * S), Image.NEAREST)
w = max(c.width for c in cells.values()); hl = cells[("laugh", 0)].height; hw = cells[("wide", 0)].height; pad = 8; top = 46
out = Image.new("RGB", (3 * w + 4 * pad, top + hl + hw + 3 * pad + 20), (24, 24, 24)); d = ImageDraw.Draw(out)
d.text((pad, 4), "b5605/roof5: sum5.py's check, rough, from seat1 (70 degrees), the mask's box, x 6 nearest. No draw: the two right columns are SUMS, not the page's stills.", fill=(230, 230, 230))
for i, (nm, _) in enumerate(cols):
    x = pad + i * (w + pad); d.text((x, 24), nm, fill=(230, 230, 230)); out.paste(cells[("laugh", i)], (x, top)); out.paste(cells[("wide", i)], (x, top + hl + pad))
d.text((pad, top + hl + hw + 2 * pad), "above: the laugh's peak; below: the widest speech. (S2) NOT MET: VT93r (h3) +1 px, D -0.0136 against 0.01.", fill=(230, 230, 230))
out.save(OUT); print(out.size)

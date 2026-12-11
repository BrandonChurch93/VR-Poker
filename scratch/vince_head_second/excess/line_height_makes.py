"""line_height_makes.py -- Vince's head: line_height.py's read (its functions heights() and say(), their text as it stands) on the held seat rest stills
of the EARLIER makes of line paint on rough, at the join's rest (C) and the bare rest where I hold them: folders linepaint (the first), linepaint2,
linepaint3, linepaint4 (the fourth, all seven rests), and linepaint5 (the fifth) again beside them. A READ BY FILES; it rules nothing, HAS NO BAR;
no make is opened again by it. Usage: line_height_makes.py (from the clone, under ulimit -v 3000000, python3 -B). No line is cut."""
import sys, os, glob, hashlib
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
SRC = open("/tmp/vh/u1/line_height.py").read(); exec(SRC[SRC.index("def heights("):SRC.index("print(\"line_height.py:")])
res = []
for d in ("linepaint", "linepaint2", "linepaint3", "linepaint4", "linepaint5"):
    print("===== /tmp/vh/%s" % d)
    for f in sorted(glob.glob("/tmp/vh/%s/*_rough/vince_rough_seat_rest.png" % d)):
        assert "references/approved" not in f; r = heights(np.asarray(Image.open(f).convert("RGB")).astype(float), 624, 363, 369); res.append((f, r))
        say("%s | sha256 %s" % (f, hashlib.sha256(open(f, "rb").read()).hexdigest()[:12]), r)
print("===== SIDE BY SIDE (no bar): the middle of the 28 heights by MARK H | by MARK S ; the middle of L at the line's px as a share of the skin's")
for f, (row, H, S, sh) in res: print("   %-62s | %.1f | %.1f ; %.2f" % (f[8:].replace("/vince_rough_seat_rest.png", ""), np.median(H), np.median(S), np.median(sh)))

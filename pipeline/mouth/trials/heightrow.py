#!/usr/bin/env python3
"""heightrow.py <name> <tree and light> <plain still> <part mask's still>: B3214 (5)(b)'s row, red first: "the upper teeth's height over the mouth's width (0.11 to
0.12 against the copy's 0.06, mo2)". The upper strip's height is vlow.py's (the upper row's px in a column, the median over the columns where both rows show);
the mouth's width is the opening's (the mask's five parts in the box x 420-800, y 400-620 at 13.3 degrees). The copy F2 by the same reading: strip 14 px over an
opening 170 px wide: 0.082 (the reader mo2 counts 0.06 his own way). GREEN when ours is within 0.015 of 0.082; RED otherwise (the width is this builder's own)."""
import sys, re, subprocess, numpy as np
from PIL import Image
name, tree, plain, mask = sys.argv[1:5]
hu = float(re.search(r"upper strip (\d+) px", subprocess.run([sys.executable, '/tmp/mi/vlow.py', plain, mask, name], capture_output=True, text=True).stdout).group(1))
M = np.array(Image.open(mask).convert('RGB')).astype(int); op = np.zeros(M.shape[:2], bool)
for c in ((255, 15, 19), (156, 221, 86), (242, 219, 102), (246, 31, 228), (239, 219, 219)): op |= np.abs(M - np.array(c)).sum(-1) < 40
bx = np.zeros(op.shape, bool); bx[400:620, 420:800] = True; op &= bx; xs = np.nonzero(op.any(0))[0]; W = xs[-1] - xs[0] + 1; r = hu / W; ok = abs(r - 0.082) <= 0.015
print(f"HEIGHTROW {name}, read under {tree}: upper strip {hu:.0f} px over an opening {W} px wide = {r:.3f} (copy 14 / 170 = 0.082, within 0.015): {'GREEN' if ok else 'RED'}")
sys.exit(0 if ok else 1)

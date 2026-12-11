#!/usr/bin/env python3
"""specks_b6326.py <print.json of sheetdraw_b6320.mjs> (B6326 (5); WORDS_b6326_specks.md pushed first). A read by file, no draw: the darker px
under the lip in the plain stills from the seat, against their 8 neighbours, at the three weights, and the matching 13 x 13 window of the close still."""
import json, sys
import numpy as np
from PIL import Image
d = json.load(open(sys.argv[1])); PX = {'rough_tip': [(539, 545), (539, 547)], 'rough_make': [(539, 545), (539, 547)], 'film_tip': [(524, 542), (528, 543), (552, 547)]}
ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(float); lu = lambda M: 0.299 * M[..., 0] + 0.587 * M[..., 1] + 0.114 * M[..., 2]
green = 0
for key, pts in PX.items():
    cell = lambda v, w: [c for c in d['pages'][key]['cells'] if c['view'] == v and c['weight'] == w][0]
    S = {w: ld(cell('seat', w)['plain']) for w in (0, 0.5, 1)}; C = ld(cell('close', 0)['plain'])
    for M in list(S.values()) + [C]: green += int(((M[..., 1] - M[..., 0] >= 40) & (M[..., 1] - M[..., 2] >= 40)).sum())
    for x, y in pts:
        L = lu(S[0]); nb = [L[y + dy, x + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dx, dy) != (0, 0)]
        print(f"{key} | seat ({x}, {y}) | plain at weight 0 {tuple(int(v) for v in S[0][y, x])} luma {L[y, x]:.1f} | the 8 neighbours' luma {[round(float(v), 1) for v in nb]} median {float(np.median(nb)):.1f} | under the median by {float(np.median(nb)) - L[y, x]:.1f} | at weight 0.5 {tuple(int(v) for v in S[0.5][y, x])} | at weight 1 {tuple(int(v) for v in S[1][y, x])} | greatest change of a channel over the weights {int(max(np.abs(S[0.5][y, x] - S[0][y, x]).max(), np.abs(S[1][y, x] - S[0][y, x]).max()))}")
        cx, cy = 540 + 6 * (x - 540), 540 + 6 * (y - 540); Wn = lu(C)[cy - 6:cy + 7, cx - 6:cx + 7]; med = float(np.median(Wn))
        print(f"    the close still's matching place ({cx}, {cy}), 13 x 13: least luma {float(Wn.min()):.1f}, median {med:.1f}, px under the median by 20 or more: {int((Wn <= med - 20).sum())}; the middle px {tuple(int(v) for v in C[cy, cx])}")
print(f"px of these plain stills that pass the green rule: {green}")

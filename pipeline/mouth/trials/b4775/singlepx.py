#!/usr/bin/env python3
"""singlepx.py <label=dir> ...: B4775 (1), since which fit. For each rough seat draw (vince_rough_seat_laugh.png and its .parts.png in the dir)
lists the px of the parts picture in x 380..640, y 480..560 that are not the skin's grey (208,191,191 within 6) while the px left and right of
them are (within 2): single px in the skin that lean to another part's paint, with the lit still's px beside each."""
import sys, numpy as np
from PIL import Image
skin = np.array([208, 191, 191])
for a in sys.argv[1:]:
    l, d = a.split('=')
    M = np.asarray(Image.open(f'{d}/vince_rough_seat_laugh.png').convert('RGB')).astype(int)
    Q = np.asarray(Image.open(f'{d}/vince_rough_seat_laugh.parts.png').convert('RGB')).astype(int)
    out = [(x, y, Q[y, x].tolist(), M[y, x].tolist()) for y in range(480, 560) for x in range(380, 640)
           if abs(Q[y, x] - skin).max() > 6 and abs(Q[y, x - 1] - skin).max() <= 2 and abs(Q[y, x + 1] - skin).max() <= 2]
    print(f"{l}: {len(out)} single px; column x 512, y 551..555 in the parts picture: {[Q[y, 512].tolist() for y in range(551, 556)]}")
    for x, y, q, m in out: print(f"   px ({x}, {y}): parts {q}, lit {m}")

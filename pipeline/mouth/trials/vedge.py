#!/usr/bin/env python3
"""vedge.py <kind> <tier> [room|seat]: B2964 (i), B3003 (1): the upper row's lower edge at the laugh's peak in the game's room (the seat's eye, 13.3 degrees
upright, 1280 x 720; or 26.3 degrees with `seat`, where the plain still's pale px are read as no mask is drawn there), in the readers' cell px (the sheet's crop
at its scale, 760 x 440). Room: the row's px are the part mask's red, the largest island alone, in columns where 20 px or more of it stand. The edge is the
lowest row px of each column after a 5 px median. Printed as the readers read the bow: the edge's y at the picture's left end and right end (the median over
the first and last tenth of the row's columns) and at its lowest in the middle four tenths; the bow = the middle less each end. The hang = the farthest the
edge stands under the median of the edge 9 to 30 px to either side of it (a tooth under its neighbours), with its x. The slits = the columns inside the row's
width where fewer than 20 px of the row stand (dark between two teeth), counted in runs with their x."""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import median_filter, label
k, t = sys.argv[1:3]; v = sys.argv[3] if len(sys.argv) > 3 else 'room'
M = np.array(Image.open(f'/tmp/mouth-proof/vb29/{k}mask/vince_{t}_cam_laugh.png').convert('RGB').crop((420, 400, 800, 620)).resize((760, 440), Image.NEAREST)).astype(float)
m = np.linalg.norm(M - np.array([254, 14, 18.]), axis=2) < 40
lab, n = label(m, structure=np.ones((3, 3))); m = lab == (1 + int(np.argmax([(lab == i).sum() for i in range(1, n + 1)])))
h = m.sum(0); cols = np.nonzero(h >= 20)[0]; y = median_filter(np.array([np.nonzero(m[:, c])[0].max() for c in cols], float), 5, mode='nearest'); n = len(cols)
L, R = np.median(y[:max(n // 10, 1)]), np.median(y[-max(n // 10, 1):]); mid = y[int(n * 0.3):int(n * 0.7)]; Mx = mid.max()
hang, hx = 0.0, 0
for i, c in enumerate(cols):
    nb = y[(np.abs(cols - c) >= 9) & (np.abs(cols - c) <= 30)]
    if len(nb) >= 10 and y[i] - np.median(nb) > hang: hang, hx = y[i] - np.median(nb), c
gaps = [c for c in range(cols[0], cols[-1] + 1) if h[c] < 20]; runs = []
for c in gaps:
    if runs and c == runs[-1][1] + 1: runs[-1][1] = c
    else: runs.append([c, c])
print(f'{k} {t} {v}: row over x {cols[0]}-{cols[-1]}; edge y left end {L:.0f}, middle {Mx:.0f}, right end {R:.0f}; bow {Mx - L:.0f} px at the left, {Mx - R:.0f} at the right; hang {hang:.0f} px at x {hx}; slits (columns with under 20 px of the row): {len(runs)} run(s) {["%d-%d" % (a, b) for a, b in runs][:8]}')

#!/usr/bin/env python3
# stick_angle.py: the stick's slope on my toothpick sheet's own stills (the PAGE'S rest, laugh and spoken frame), placed pair and make.
# Stick px of a still = px that differ by more than 24 from the other pair's still of the same cell (every such px lies on a stick, the two
# stills differing by the stick's place alone) and are wood-coloured in this still (R at least 110, G less B at least 25, R over G).
# Slope = the angle below level of the line of greatest spread through those px (drawn px, as the camera of that still sees it).
import numpy as np
from PIL import Image
for tier in ('film', 'rough'):
    for cell in ('close_rest', 'seat_rest', 'close_laugh', 'seat_laugh', 'close_speak_t14', 'seat_speak_t14'):
        P = {k: np.asarray(Image.open(f'{k}_{tier}/vince_{tier}_{cell}.png').convert('RGB')).astype(int) for k in ('placed', 'make')}
        dif = np.abs(P['placed'] - P['make']).max(2) > 24; out = []
        for k in ('placed', 'make'):
            a = P[k]; m = dif & (a[..., 0] >= 110) & (a[..., 1] - a[..., 2] >= 25) & (a[..., 0] > a[..., 1]); y, x = np.where(m)
            w, v = np.linalg.eigh(np.cov(np.vstack([x, y]))); d = v[:, 1]; ang = abs(np.degrees(np.arctan2(d[1], d[0]))); ang = min(ang, 180 - ang)
            sign = 'down to the right' if d[0] * d[1] > 0 else 'down to the left'
            out.append(f'{k} {ang:.1f} deg ({int(m.sum())} px, x {x.min()}..{x.max()}, y {y.min()}..{y.max()}, {sign}, spread across {np.sqrt(w[0]):.1f} px)')
        print(f'{tier} {cell} ({P["placed"].shape[1]} x {P["placed"].shape[0]}): ' + ' | '.join(out))

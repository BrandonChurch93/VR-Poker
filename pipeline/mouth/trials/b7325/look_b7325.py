#!/usr/bin/env python3
"""look_b7325.py (WORDS2_b7325.md pushed first; pushed before it runs). By file alone: of the px of the painted film still that differ from the control,
the commonest colours to the nearest 8 a channel, in the whole still and in the box x 497..579, y 529..553, with hue (degrees), and what the control held there."""
import colorsys, numpy as np
from collections import Counter
from PIL import Image
D = '/dev/shm/mi/b7325/draw'; P = np.asarray(Image.open(f'{D}/film_f46_c1_seat.plain.png').convert('RGB')).astype(int); Q = np.asarray(Image.open(f'{D}/film_f46_c1_seat.parts.png').convert('RGB')).astype(int)
df = (Q != P).any(2); box = np.zeros(df.shape, bool); box[529:554, 497:580] = True
def top(m, n):
    c = Counter(map(tuple, (Q[m] // 8 * 8).tolist()))
    for col, k in c.most_common(n): h, s, v = colorsys.rgb_to_hsv(*[x / 255 for x in col]); print(f"   {col}: {k} px; hue {h * 360:.0f}, saturation {s:.2f}, value {v:.2f}")
print(f"px that differ: whole still {int(df.sum())}; in the box {int((df & box).sum())} of 2,075"); print('the whole still, the 24 commonest:'); top(df, 24); print('the box, the 30 commonest:'); top(df & box, 30)
hs = np.array([colorsys.rgb_to_hsv(*(q / 255))[0] * 360 for q in Q[df & box]]); sa = np.array([colorsys.rgb_to_hsv(*(q / 255))[1] for q in Q[df & box]])
print('the box, px that differ by hue in bands of 15 degrees (saturation 0.25 or more): ' + ', '.join(f"{a}: {int(((hs >= a) & (hs < a + 15) & (sa >= 0.25)).sum())}" for a in range(0, 360, 15) if ((hs >= a) & (hs < a + 15) & (sa >= 0.25)).sum()))
print(f"the box, px that differ with saturation under 0.25: {int((sa < 0.25).sum())}")

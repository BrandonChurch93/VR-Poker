# jawshade.py <pair.png>: brightness (mean of R,G,B, a 9 px wide strip) down three columns across the jaw's edge, P2's half and mine
import sys, numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
mpp = 0.4868
for y in (70, 85, 100):
    c = int(round(600 + (y - 56.333) / mpp)); row = []
    for z in range(-100, -176, -8):
        r = int(round(448 - (z + 4) / mpp))
        row.append((z, int(im[r - 3:r + 4, c - 4:c + 5].mean()), int(im[r - 3:r + 4, 1200 + c - 4:1200 + c + 5].mean())))
    print('y', y, ' '.join('%d:%d/%d' % t for t in row))

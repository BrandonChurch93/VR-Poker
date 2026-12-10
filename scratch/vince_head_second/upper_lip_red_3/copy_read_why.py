"""copy_read_why.py: after copy_read_v1_v2.py read 0.0 on the copy's laugh: the q and the luma above the opening's upper edge at five columns
(the corners' distance in sixths), by the same opening and the same scale. A read after the number; it changes no recipe and no number."""
import numpy as np, re
from PIL import Image
from scipy import ndimage
src = open('copy_read_v1_v2.py').read(); ns = {}
exec(src[src.index('import numpy'):src.index('hts = []')].replace("print(", "(lambda *a: None)("), ns)
op, b, Q, C = ns['op'], ns['b'], ns['Q'], ns['C']; L = ns['lum'](C)
for f in (1, 2, 3, 4, 5):
    x = b[2] + (b[3] - b[2]) * f // 6; e = int(np.nonzero(op[:, x])[0].min()); skin = Q[e - 40:e - 37, x].mean(); peak = Q[e - 30:e, x].max()
    print('column x %d (%d sixths): edge y %d | skin q %.1f | peak q %.1f (at %d rows up) | threshold %.1f | q at rows 1..12 up: %s | at 15, 20, 25, 30, 35, 40: %s | luma at rows 1..6 up: %s | q at the edge and 1, 2 under: %s' % (
        x, f, e, skin, peak, 30 - int(np.argmax(Q[e - 30:e, x])), skin + (peak - skin) / 2, ' '.join('%.0f' % Q[e - j, x] for j in range(1, 13)), ' '.join('%.0f' % Q[e - j, x] for j in (15, 20, 25, 30, 35, 40)), ' '.join('%.0f' % L[e - j, x] for j in range(1, 7)), ' '.join('%.0f' % Q[e + j, x] for j in (0, 1, 2))))

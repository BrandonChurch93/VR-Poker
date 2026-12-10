# SCRATCH boxes.py (B5768): a read alone. The two corner boxes of the hold's close still on the base film head (raw file, knob absent): each piece triangle's px,
# its points with part, ring, turn, and the Lum of the base's still and of cf1's still (81774a6e, drawn Dec 9) on the same px.
import sys, json, numpy as np
src = open('/tmp/s110/hold_pit_lum2.py').read().split("\nout = {}")[0]
sys.argv = ['x', '/tmp/s104/base.hold.png.record.json', '/tmp/s113/base.film.raw.glb']; exec(src)
d = np.load('/tmp/s113/turns.npz'); turn, pturn, ring, pp = d['turn'], d['pturn'], d['ring'], d['pp']; n_new, L, used = int(d['n_new']), int(d['L']), int(d['used'])
from PIL import Image
lum = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float) @ np.array([0.2126, 0.7152, 0.0722])
S0 = lum('/tmp/s104/base.hold.png'); S1 = lum('/tmp/s104/cf1.hold.png')
def who(i):
    if i < used: return 'skin%d' % i
    if i < used + n_new: j = i - used; return 'p%d part%d ring%d turn%.4f' % (i, pp[j], ring[j], pturn[j])
    return 'copy%d turn%.4f' % (i, turn[i - used - n_new])
for side, c, dx0, dx1 in (('right', b, -6, 3), ('left', a, -3, 6)):
    cx, cy = int(round(px[c][0])), int(round(px[c][1])); x0, y0, x1, y1 = cx + dx0, cy - 1, cx + dx1 + 1, cy + 5; tri, bw = box_read(x0, y0, x1, y1)
    print(side, 'box', x0, y0, x1, y1)
    for k in sorted(set(tri.ravel())):
        if k < 0 or PT[k].max() == 0: continue
        m = tri == k; v0 = S0[y0:y1, x0:x1][m]; v1 = S1[y0:y1, x0:x1][m]; A2 = abs(area[k]) / 2
        print('  tri %d: %d px in the box of %.0f px in all; base Lum %.1f to %.1f (under 40: %d); cf1 Lum %.1f to %.1f (under 40: %d); bary least %s; points: %s' % (k, m.sum(), A2, v0.min(), v0.max(), (v0 < 40).sum(), v1.min(), v1.max(), (v1 < 40).sum(), np.round(bw[m].min(0), 2).tolist(), ' | '.join(who(i) for i in I[k])))

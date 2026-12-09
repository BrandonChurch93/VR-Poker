#!/usr/bin/env python3
"""The band's picks by sums (BARS.md): each candidate's colour picture made outside Blender (tex.py, rough level), put
into the standing still by sim.py, read as the bars read. python3 grid.py OUT.txt cu,cv,k,cu2,cv2,k2 ..."""
import sys, os, subprocess, numpy as np
from PIL import Image
os.environ.setdefault('SIM_G', '1.45')
sys.path.insert(0, '/tmp/wp/band'); import sim
from scipy import ndimage
def blur(a, s):
    r = int(np.ceil(3 * s)); k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    return ndimage.correlate1d(ndimage.correlate1d(a, k, axis=1, mode='nearest'), k, axis=0, mode='nearest')
def sheet(f):
    """tests/hands.denim-weave.test.ts's own reads of the rough tile (weaveOf's coarse part, bar 0.034 to 0.044; spotsOf's
    mottle, at most 0.027, and dark share, at most 0.03), in numpy."""
    p = np.asarray(Image.open(f).convert('RGB')).astype(float); L = 0.2126 * p[..., 0] + 0.7152 * p[..., 1] + 0.0722 * p[..., 2]; n = L.shape[0]
    a = L[:int(np.floor(n * 0.78))]; s = 0.03 * n / np.pi; sm = blur(a, s); wd = blur(a, 4 * s); k = int(np.ceil(3 * s)); c = (sm - wd)[k:-k, k:-k]; fine = (a - sm)[k:-k, k:-k]; mid = np.median(sm[k:-k, k:-k])
    b = L[:int(np.floor(n * 0.74))]; t = n / 1024; nr = blur(b, 3 * t); w2 = blur(b, 15 * t); k2 = int(np.ceil(45 * t)); v = ((nr - w2) / np.maximum(1, w2))[k2:-k2, k2:-k2]
    return 'sheet: fine %.3f, coarse %.4f, mottle %.4f, dark %.2f %%' % (fine.std() / mid, c.std() / mid, v.std(), 100 * (v <= -0.05).mean())
out = open(sys.argv[1], 'a')
for c in sys.argv[2:]:
    d = '/tmp/wp/band/cand/' + c.replace(',', '_').replace('-', 'm'); q = c.split(','); env = dict(os.environ, HANDS_BROAD_WAY=','.join(q[:6]), HANDS_BROAD_GAIN=(q[6] if len(q) > 6 else '1.0'), PYTHONDONTWRITEBYTECODE='1')
    if not os.path.exists(d + '/denim_color.png'): subprocess.run(['python3', '/tmp/wp/q/tex.py', '/tmp/wp/band/cand_build.py', 'rough', d], env=env, capture_output=True)
    f = sim.sim(np.asarray(Image.open(d + '/denim_color.png').convert('RGB')), '/tmp/wp/band/sim/c.png')
    line = sim.line(c, f) + ' | ' + sheet(d + '/denim_color.png'); out.write(line + '\n'); out.flush()
out.write('done\n'); out.close()

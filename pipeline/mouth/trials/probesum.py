#!/usr/bin/env python3
"""probesum.py <q8e.log or q30.log>: the PROBE lines of q8e.sh (merge 31's heads, /tmp/mouth-proof/vin33) or the PROBE85 lines of q30.sh (the pair of 85191cf93, vin85) in a table: green px and patches a tier, a view and a face; the largest patch of each."""
import sys, re, numpy as np
from PIL import Image
from scipy import ndimage
for l in open(sys.argv[1]):
    m = re.match(r'PROBE(85)? (\S+) (\S+) (\S+): (\S+) green (\d+)', l)
    if not m: continue
    t, v, f = m.group(2), m.group(3), m.group(4); root = 'vin85' if m.group(1) else 'vin33'
    p = f"/tmp/mouth-proof/{root}/{'WNf' if t == 'film' else 'WN'}/probe/vince_{t}_{v}_{f}probe.png"
    im = np.array(Image.open(p).convert('RGB')).astype(int); g = (im[..., 1] >= 70) & (im[..., 1] >= im[..., 0] + 35) & (im[..., 1] >= im[..., 2] + 35)
    lab, n = ndimage.label(g, np.ones((3, 3))); big = ''
    if n:
        s = ndimage.sum(g, lab, range(1, n + 1)); k = int(np.argmax(s)) + 1; ys, xs = np.nonzero(lab == k); big = f"largest {int(s.max())} px x {xs.min()}..{xs.max()} y {ys.min()}..{ys.max()}"
        ys, xs = np.nonzero(g); big += f"; all in x {xs.min()}..{xs.max()} y {ys.min()}..{ys.max()}"
    print(f"PROBESUM {root} {t} {v} {f}: {int(g.sum())} px in {n} patches; {big}")

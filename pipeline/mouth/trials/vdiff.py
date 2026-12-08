#!/usr/bin/env python3
"""vdiff.py <name> [<name> ...]: B3571 (5), the leaving-out trial's 0 px bar: vrow.sh's rough stills of /tmp/mouth-proof/vrow/<name> against the base's
(/tmp/mouth-proof/vrow/base; the open-mouth laugh, views front, seat13, seat26; plain and mask), px by px. Printed for each still: the px that differ at
all, by more than 8 in a channel, the greatest difference, and the first 8 places. Then the dot's 3 by 3 of fardots' flat pair where a px is named by
env VDOT=<far name>:x,y."""
import sys, os, numpy as np
from PIL import Image
L = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
for n in sys.argv[1:]:
    tot = 0
    for v in ['front', 'seat13', 'seat26']:
        for k in ['plain', 'mask']:
            a = L(f'/tmp/mouth-proof/vrow/base/vince_rough_{v}_{k}.png'); b = L(f'/tmp/mouth-proof/vrow/{n}/vince_rough_{v}_{k}.png'); d = np.abs(a - b).max(2); ys, xs = np.nonzero(d > 0); tot += int((d > 0).sum())
            print(f"{n} {v} {k}: px differing at all {int((d > 0).sum())}, by more than 8 {int((d > 8).sum())}, greatest {int(d.max())}", list(zip(xs.tolist(), ys.tolist()))[:8])
    print(f"{n}: px differing over the six stills {tot}")
if os.environ.get('VDOT'):
    n, at = os.environ['VDOT'].split(':'); x, y = [int(v) for v in at.split(',')]
    for k in ['mask', 'nomask']: print(n, k, L(f'/tmp/mouth-proof/fardots/{n}/{k}/vince_rough_cam13.3.png')[y - 1:y + 2, x - 1:x + 2].tolist())

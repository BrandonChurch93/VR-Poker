#!/usr/bin/env python3
"""ring_white.py: the ring's L and the white's L of Donnie's eye on the light's builder's closeup, for each of several stills (numpy, PIL).

    python3 ring_white.py NAME=STILL.png [NAME=STILL.png ..] --reader /tmp/read_eye_ring.py [--out R.json]

The ring, the pupil and the step are the shared reader's own (the light's builder's pipeline/look/read_eye_ring.py, handed in as a /tmp copy
and named here by its sha256): its box for Donnie, its measure_disc, its Lab. Nothing of it is changed.
The white is this tool's own reading, in the same box and with the reader's own disc (its dark px, their middle and the radius R it takes):
the px that are not of the disc, between 1.15 R and 1.7 R from the disc's middle, within 0.35 R above and below the middle's row, on the side
of LOWER x alone (in this closeup the lid's corner stands inside 1.15 R on the other side, so that side would read skin). Their mean colour,
then the reader's Lab. A white under 40 px is said as null.
"""
import hashlib, importlib.util, json, os, sys
import numpy as np
from PIL import Image
args = sys.argv[1:]
def opt(k, d=None):
    if k in args: i = args.index(k); v = args[i + 1]; del args[i:i + 2]; return v
    return d
reader = opt('--reader'); out = opt('--out'); spec = importlib.util.spec_from_file_location('reader', reader); R_ = importlib.util.module_from_spec(spec); spec.loader.exec_module(R_)
y0, y1, x0, x1 = R_.MAN_BOXES['donnie']; res = dict(tool='pipeline/heads/donnie/tripo/ring_white.py', reader=dict(file=os.path.basename(reader), sha256=hashlib.sha256(open(reader, 'rb').read()).hexdigest()), box=[y0, y1, x0, x1], stills={})
for a in args:
    name, path = a.split('=', 1); box = np.asarray(Image.open(path).convert('RGB'))[y0:y1, x0:x1].astype(np.float64); m = R_.measure_disc(box)
    disc = (box[..., 0] < 115) & (box[..., 1] < 95); ys, xs = np.where(disc); cy, cx = float(ys.mean()), float(xs.mean()); R = float(np.percentile(np.hypot(ys - cy, xs - cx), 95))
    Y, X = np.ogrid[:box.shape[0], :box.shape[1]]; d = np.hypot(Y - cy, X - cx); w = (~disc) & (d >= 1.15 * R) & (d <= 1.7 * R) & (np.abs(Y - cy) <= 0.35 * R) & (X < cx)
    wl = None if w.sum() < 40 else [round(float(v), 1) for v in R_.rgb_to_lab(box[w].mean(0))]
    res['stills'][name] = dict(file=os.path.basename(path), sha256=hashlib.sha256(open(path, 'rb').read()).hexdigest(), ringL=m['ring_lab'][0], ringLab=m['ring_lab'], pupilL=m['pupil_L'], stepRingLessPupil=m['dL_ring_minus_pupil'], ringPx=m['ring_px'],
                               whiteLab=wl, whiteL=None if wl is None else wl[0], whitePx=int(w.sum()), whiteLessRingL=None if wl is None else round(wl[0] - m['ring_lab'][0], 1))
    print(name, json.dumps(res['stills'][name]))
if out: json.dump(res, open(out, 'w'), indent=1)

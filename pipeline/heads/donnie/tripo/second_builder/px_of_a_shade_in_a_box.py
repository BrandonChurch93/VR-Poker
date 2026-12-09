#!/usr/bin/env python3
"""px_of_a_shade_in_a_box.py: a PRINT, read-only: how many px of one box of a still have a shade, said as a span of Lum and a
least saturation. Written for the blot the readers of sheet m376 saw at the lip's right end (B4789 (3)). It changes nothing.

    python3 -B second_builder/px_of_a_shade_in_a_box.py --pic NAME=FILE.png,x0,y0,x1,y1 [--pic ..] [--lum 90,140] [--sat 0.6] [--says ".."] --out r.json

The box is in the still's px, both edges inside. Lum = 0.299 R + 0.587 G + 0.114 B on the 8-bit px; saturation = (max - min) / max
of the px's three numbers. Counted: px with Lum inside --lum (both ends inside) and saturation at or over --sat; beside it px
under the span's low end, px over its high end, and the box's mean colour. No bar is in this tool. numpy and PIL.
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--pic', action='append', required=True); ap.add_argument('--lum', default='90,140'); ap.add_argument('--sat', type=float, default=0.6); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); lo, hi = [float(v) for v in a.lum.split(',')]; out = []
for p in a.pic:
    name, v = p.split('=', 1); f, x0, y0, x1, y1 = v.split(','); x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
    c = np.asarray(Image.open(f).convert('RGB')).astype(float)[y0:y1 + 1, x0:x1 + 1]; L = 0.299 * c[..., 0] + 0.587 * c[..., 1] + 0.114 * c[..., 2]; mx = c.max(2); s = (mx - c.min(2)) / np.maximum(mx, 1)
    out.append(dict(name=name, still=os.path.basename(f), stillSha256=sha(f), box=[x0, y0, x1, y1], px=int(L.size), pxOfTheShade=int(((L >= lo) & (L <= hi) & (s >= a.sat)).sum()), pxUnderTheSpan=int((L < lo).sum()), pxOverTheSpan=int((L > hi).sum()),
                    meanColour=[round(float(z), 1) for z in c.reshape(-1, 3).mean(0)]))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/px_of_a_shade_in_a_box.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), theShade=dict(lum=[lo, hi], saturationAtLeast=a.sat), says=a.says, pictures=out,
               checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()]))), open(a.out, 'w'), indent=1, allow_nan=False)
for r in out: print(r['name'], 'px', r['px'], 'of the shade', r['pxOfTheShade'], 'under', r['pxUnderTheSpan'], 'over', r['pxOverTheSpan'], 'mean', r['meanColour'])

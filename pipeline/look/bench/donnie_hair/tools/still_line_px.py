"""The px of one level line of stills (B2067 (7), Donnie: the cheek box's top line at the turned 70 degree view): which of them are hair.

  python3 -B still_line_px.py --stills name=still.png,... --y 570 --x0 1680 --x1 1740 [--also 2] [--hairLum 60] --json out.json

Lum = 0.299 r + 0.587 g + 0.114 b on the still's own 8-bit values. A HAIR px here: lum under --hairLum (the cheek's skin stands over 100).
TOLD for each still, on line --y from --x0 to --x1 (the far end not counted) and on the --also lines above and below it: the hair px, their first and last x,
the least lum; and the line's lum px by px.
"""
import argparse, json, os, hashlib
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--y', type=int, required=True); ap.add_argument('--x0', type=int, required=True); ap.add_argument('--x1', type=int, required=True)
ap.add_argument('--also', type=int, default=2); ap.add_argument('--hairLum', type=float, default=60); ap.add_argument('--json', required=True); a = ap.parse_args()
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/still_line_px.py', 'y': a.y, 'x0': a.x0, 'x1': a.x1, 'hairLumUnder': a.hairLum, 'stills': {}}
for s in a.stills.split(','):
    n, p = s.split('=', 1); im = np.asarray(Image.open(p).convert('RGB')).astype(float) @ [0.299, 0.587, 0.114]; rec = json.load(open(p + '.record.json')) if os.path.exists(p + '.record.json') else {}; lines = {}
    for y in range(a.y - a.also, a.y + a.also + 1):
        l = im[y, a.x0:a.x1]; h = np.nonzero(l < a.hairLum)[0]; lines[str(y)] = {'hairPx': int(len(h)), 'firstLastX': [int(h[0] + a.x0), int(h[-1] + a.x0)] if len(h) else None, 'leastLum': round(float(l.min()), 1)}
    out['stills'][n] = {'still': os.path.basename(p), 'stillSha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'forward': rec.get('asDrawn', {}).get('headsForwardInTheRoom'), 'checkout': rec.get('checkout'), 'lines': lines, 'lumOnTheLine': [int(round(v)) for v in im[a.y, a.x0:a.x1]]}
    print(n, {k: (v['hairPx'], v['firstLastX'], v['leastLum']) for k, v in lines.items()})
json.dump(out, open(a.json, 'w'), indent=1)

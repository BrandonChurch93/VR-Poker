"""Row LD (Donnie, B2024 (3)): the WAY the hair's lines run in a box of a still, against Brandon's file on its own still.

  python3 -B hair_line_way.py --his his_still.png --stills name=still.png,... --box x0,y0,x1,y1 --json out.json [--within 4] [--sigma 1] [--shrink 2] [--hairRB 60]

Hair px: side_hair_rows.py's rule (not skin by r, r - b, g; r - b under --hairRB), shrunk by --shrink px. Luma is smoothed by --sigma px; its slope (Sobel) is
summed over the hair px as the 2 x 2 sum of gx gx, gx gy, gy gy; the lines' way is square to that sum's main direction. TOLD: the way in degrees from level,
positive where the lines fall to the right of the still (0 level, 90 upright; -90 to 90), how one-way the px are (0 none, 1 all one way), the hair px read.
ROW LD: the way within --within degrees of his file's (the bar is MINE until the lead names his).
"""
import argparse, json, os, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()

def way(p, box, a):
    x0, y0, x1, y1 = box; im = np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]
    hair = ~((im[..., 0] > a.skinR) & (im[..., 0] - im[..., 2] > a.skinRB) & (im[..., 1] > a.skinG)) & (im[..., 0] - im[..., 2] < a.hairRB); m = nd.binary_erosion(hair, iterations=a.shrink) if a.shrink else hair
    Y = nd.gaussian_filter(im @ [0.299, 0.587, 0.114], a.sigma); gx = nd.sobel(Y, axis=1); gy = nd.sobel(Y, axis=0); jxx = float((gx * gx)[m].sum()); jxy = float((gx * gy)[m].sum()); jyy = float((gy * gy)[m].sum())
    th = 0.5 * np.degrees(np.arctan2(2 * jxy, jxx - jyy)); w = th + 90; w = (w + 90) % 180 - 90          # the lines run square to the slope; y grows downward, so positive = falling to the right
    return {'still': os.path.basename(p), 'stillSha256': sha(p), 'hairPxRead': int(m.sum()), 'wayDegFromLevel_fallingToTheRightPositive': round(float(w), 2), 'oneWayness': round(float(np.hypot(jxx - jyy, 2 * jxy) / max(jxx + jyy, 1e-9)), 4)}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True); ap.add_argument('--within', type=float, default=4); ap.add_argument('--sigma', type=float, default=1); ap.add_argument('--shrink', type=int, default=2)
    ap.add_argument('--skinR', type=float, default=110); ap.add_argument('--skinRB', type=float, default=30); ap.add_argument('--skinG', type=float, default=90); ap.add_argument('--hairRB', type=float, default=60); a = ap.parse_args()
    box = [int(v) for v in a.box.split(',')]; h = way(a.his, box, a); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hair_line_way.py', 'box_x0_y0_x1_y1': box, 'row': 'LD: the way within %g degrees of his' % a.within, 'his': h, 'kinds': {}}
    for s in a.stills.split(','):
        n, p = s.split('=', 1); k = way(p, box, a); d = (k['wayDegFromLevel_fallingToTheRightPositive'] - h['wayDegFromLevel_fallingToTheRightPositive'] + 90) % 180 - 90; k['LD_offHisDeg'] = round(float(d), 2); k['LD_met'] = bool(abs(d) <= a.within); out['kinds'][n] = k
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps({'his': h['wayDegFromLevel_fallingToTheRightPositive'], 'hisOneWay': h['oneWayness'], **{n: [k['wayDegFromLevel_fallingToTheRightPositive'], k['LD_offHisDeg'], k['LD_met'], k['oneWayness']] for n, k in out['kinds'].items()}}))

if __name__ == '__main__': main()

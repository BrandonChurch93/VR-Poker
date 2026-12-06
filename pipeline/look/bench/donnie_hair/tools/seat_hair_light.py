"""The hair's lightness from the seat (B1762 (3)): on 1x stills of the game, the mean lightness of the hair px in a named box, and of the darkest tenth of them,
against Brandon's file's on its own still of the same frame.

  python3 -B seat_hair_light.py --his his.png --stills bound=bound.png[,name=still.png...] --box x0,y0,x1,y1 --json out.json [--skinR 110] [--skinRB 30] [--shrink 2]

Each still is one of tools/game_three_views.mjs (1920 x 1080, the seat's camera; its .record.json beside it gives the head file, the tree and the forward).
Hair px: a px of the box that is not skin and not wall: NOT (r over --skinR and r - b over --skinRB and g over --skinG), on the still's own 8-bit values.
(The rule as first committed in 8ed61258 had no g: it threw out the hair's own lightest px, r over 110 with g of 60 to 80, 1,119 px of the bound file's box at rest,
so it read the bound hair darker than it is. MEASURED at 1:31 PM MT: skin and wall px have g of 90 and more, the hair's highlights 60 to 80. --skinG 0 gives the first rule.) For each named still the px
measured are those that are hair BOTH in Brandon's still and in the named still, shrunk by --shrink px (so both are read on the same px and no border px counts).
Lightness L of a px: (the greatest + the least of its 8-bit r, g, b) / 2, from 0 to 255 (the lead named no scale; this one is the hue-saturation-lightness L and is
given beside CIE L* (D65, from 0 to 100) and the mean r, g, b). Mean L: over the measured px. Darkest tenth: the mean L of the px at or under the still's own 10th
hundredth of L among the measured px.
Mean grey: (r + g + b) / 3 over the measured px (for the row on the fringe and the roll above it, B1781 (3); the box is then the fringe's or the roll's, and the bars are given by --meanBar on L; the grey stands in the json and the record names its bar).
THE ROW (B1762 (3)): |mean L - Brandon's| at most 1.5 and |darkest tenth - Brandon's| at most 3, in every frame given (at rest and toPlayer).
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image
import scipy.ndimage as nd

def lstar(rgb):
    c = rgb / 255.0; lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4); Y = lin @ np.array([0.2126729, 0.7151522, 0.0721750]); return np.where(Y > 0.008856, 116 * np.cbrt(Y) - 16, 903.3 * Y)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json'); ap.add_argument('--skinR', type=float, default=110); ap.add_argument('--skinRB', type=float, default=30); ap.add_argument('--skinG', type=float, default=90); ap.add_argument('--shrink', type=int, default=2)
    ap.add_argument('--meanBar', type=float, default=1.5); ap.add_argument('--darkBar', type=float, default=3.0)
    a = ap.parse_args(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
    def rd(p):
        im = np.asarray(Image.open(p).convert('RGB')).astype(np.float64)[y0:y1, x0:x1]; hair = ~((im[..., 0] > a.skinR) & (im[..., 0] - im[..., 2] > a.skinRB) & (im[..., 1] > a.skinG)); rec = p + '.record.json'; r = json.load(open(rec)) if os.path.exists(rec) else {}
        return im, hair, {'still': os.path.basename(p), 'stillSha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'record': {k: r[k] for k in ('head', 'checkout', 'view', 'turn', 'cameraOfThisStill') if k in r}}
    def read(im, m):
        px = im[m]; L = (px.max(1) + px.min(1)) / 2; q = np.percentile(L, 10); return {'meanL': round(float(L.mean()), 2), 'darkestTenth_meanL': round(float(L[L <= q].mean()), 2), 'tenthHundredthOfL': round(float(q), 2), 'meanRgb': [round(float(v), 2) for v in px.mean(0)], 'meanGrey_rgbOver3': round(float(px.mean()), 2), 'meanCieLstar': round(float(lstar(px).mean()), 2), 'pxUnder_L20': int((L < 20).sum())}
    hi, hh, hrec = rd(a.his); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/seat_hair_light.py', 'box_x0_y0_x1_y1': [x0, y0, x1, y1], 'hairPx': 'not (r over %g and r - b over %g and g over %g)' % (a.skinR, a.skinRB, a.skinG), 'shrinkPx': a.shrink, 'L': '(greatest + least of 8-bit r, g, b) / 2, 0..255', 'bars': {'meanL_within': a.meanBar, 'darkestTenth_within': a.darkBar}, 'his': hrec, 'hisHairPxInTheBox': int(hh.sum()), 'kinds': {}}
    for kv in a.stills.split(','):
        n, p = kv.split('='); im, h, rec = rd(p); m = hh & h
        if a.shrink > 0: m = nd.binary_erosion(m, iterations=a.shrink)
        A = read(hi, m); Bk = read(im, m); dm = round(Bk['meanL'] - A['meanL'], 2); dd = round(Bk['darkestTenth_meanL'] - A['darkestTenth_meanL'], 2)
        out['kinds'][n] = {**rec, 'hairPxInTheBox': int(h.sum()), 'pxMeasured': int(m.sum()), 'his': A, 'this': Bk, 'meanL_minusHis': dm, 'darkestTenth_minusHis': dd, 'meanBarMet': bool(abs(dm) <= a.meanBar), 'darkBarMet': bool(abs(dd) <= a.darkBar)}
        print(n, 'px', int(m.sum()), 'mean L his', A['meanL'], 'this', Bk['meanL'], 'diff', dm, '| darkest tenth his', A['darkestTenth_meanL'], 'this', Bk['darkestTenth_meanL'], 'diff', dd, '| grey his', A['meanGrey_rgbOver3'], 'this', Bk['meanGrey_rgbOver3'], '| met', abs(dm) <= a.meanBar, abs(dd) <= a.darkBar)
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()

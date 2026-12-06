"""How even one row of the head draws in a game still, and the rows' px around it (the pale band with the stepped inner edge, B1565 (7)).

  python3 -B blade_band.py --stills name=still.png,.. --heads name=head.glb,.. --row R [--ring 12] [--over 6] --json out.json

Each still must have its record beside it (game_three_views.mjs); the row is projected as tip_rows.py does it. For each still:
the px the row holds (nearest row at the px by the projection, 2 px in from its sides), their lightness (0.2126 R + 0.7152 G + 0.0722 B of the 8-bit still),
its middle, 5th and 95th of 100, and how many px are lighter than the middle by more than --over: the band inside the row.
The same for the px of other rows within --ring px of the row's px.
Steps: the lightness less itself smoothed by a bell 4 px wide, over the row's px 8 px in from its sides: its mean absolute value, and the px where it is over 1.5
(a facet lit evenly or by a smooth slope gives near 0; a band with a stepped edge does not).
With two stills: the px that differ by over 8 between the first and each other, inside the row's px and in the ring."""
import sys, os, json, argparse
import numpy as np
from PIL import Image
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g, tip_rows as tr

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--heads', required=True); ap.add_argument('--row', type=int, required=True)
    ap.add_argument('--ring', type=int, default=12); ap.add_argument('--over', type=float, default=6.0); ap.add_argument('--json')
    a = ap.parse_args(); st = dict(v.split('=', 1) for v in a.stills.split(',')); hd = dict(v.split('=', 1) for v in a.heads.split(','))
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/blade_band.py', 'row': a.row, 'ringPx': a.ring, 'overLevels': a.over, 'stills': {}}; first = None
    for name, still in st.items():
        rec = json.load(open(still + '.record.json')); W, H, proj = tr.cam(rec); J, B = g.load(hd[name]); M = g.read_mesh(J, B, 'head'); S = proj(M['P'].astype(float)); who = tr.raster(S, M['T'], W, H)
        im = np.asarray(Image.open(still).convert('RGB')).astype(float); L = im @ np.array([0.2126, 0.7152, 0.0722])
        row = who == a.row; inner = nd.binary_erosion(row, iterations=2); ring = nd.binary_dilation(row, iterations=a.ring) & ~nd.binary_dilation(row, iterations=2) & (who >= 0)
        deep = nd.binary_erosion(row, iterations=8); hp = np.abs(L - nd.gaussian_filter(L, 4.0))
        def stat(m):
            v = L[m]
            if not len(v): return {'px': 0}
            md = float(np.median(v)); return {'px': int(len(v)), 'lightnessMiddle': round(md, 1), 'lightness5_95': [round(float(np.percentile(v, 5)), 1), round(float(np.percentile(v, 95)), 1)], 'pxLighterThanMiddleByOver': int((v > md + a.over).sum()), 'pxDarkerThanMiddleByOver': int((v < md - a.over).sum())}
        o = {'still': os.path.basename(still), 'head': os.path.basename(hd[name]), 'headSha256': __import__('hashlib').sha256(open(hd[name], 'rb').read()).hexdigest(), 'camera': rec['camera'], 'view': rec.get('view'), 'rowPx': int(row.sum()), 'insideTheRow': stat(inner), 'ringOfOtherRows': stat(ring),
             'stepsInsideTheRow8pxIn': {'px': int(deep.sum()), 'meanAbs': round(float(hp[deep].mean()), 3) if deep.any() else None, 'pxOver1.5': int((hp[deep] > 1.5).sum())}, 'stepsInTheRing': {'meanAbs': round(float(hp[ring].mean()), 3) if ring.any() else None, 'pxOver1.5': int((hp[ring] > 1.5).sum())}}
        if first is None: first = (im, inner, ring)
        else:
            d = np.abs(im - first[0]).max(2) > 8; o['pxOver8OffTheFirstStill'] = {'insideTheRow': int((d & first[1]).sum()), 'ring': int((d & first[2]).sum()), 'wholeFrame': int(d.sum())}
        out['stills'][name] = o
    print(json.dumps(out, indent=1))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()

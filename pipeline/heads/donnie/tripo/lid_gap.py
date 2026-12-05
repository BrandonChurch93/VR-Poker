"""lid_gap.py: the lids' gap at the ball's middle, read from a head file's own points from the front (system python: numpy, PIL).

    python3 lid_gap.py --heads film=a.glb,rough=b.glb --own film=18477,rough=6742 --mixes '{"laughMix": {"jawOpen": 0.5, ...}}' [--iris-mm 11.8] [--out x.json]

For each eye the skin's triangles seen from outside at rest (the first N of the 'head' draw, moved by the named shapes at the
named weights) are laid flat as seen from far in front (x across, y up) at 40 px a mm. In the column through the ball's middle
(the eyeball mesh's own middle x, 1 mm wide) the gap is the run of px no skin covers round the ball's middle height. Read
at rest and at each mix: the gap in mm, in parts of rest and in parts of the iris's width; how far the upper edge came
down and the lower edge came up, and the lower lid's share of the closing.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--heads', required=True); ap.add_argument('--mixes', required=True); ap.add_argument('--iris-mm', type=float, default=0.0); ap.add_argument('--own', default=''); ap.add_argument('--out', default='')
a = ap.parse_args(); mixes = json.loads(a.mixes); PX = 40.0; own = dict((k, int(v)) for k, v in (s.split('=') for s in a.own.split(',') if s))
def node_of(J, mesh_name):
    mi = next(i for i, m in enumerate(J['meshes']) if m['name'] == mesh_name); return next(n for n in J['nodes'] if n.get('mesh') == mi)
out = dict(tool='lid_gap.py', pxAMm=PX, irisWidthMm=a.iris_mm or None, heads={})
for spec in a.heads.split(','):
    name, path = spec.split('='); J, B = glbio.load(path); m = glbio.read_mesh(J, B, 'head'); scale = 1000.0
    T = m['T'][:own[name]]      # the triangles seen from outside at rest (the draw's first N, the fit's linings.trianglesThatOwnTexels)
    row = dict(file=os.path.basename(path), eyes={})
    for eye, mesh_name in (('hisRight', 'eyeball_R'), ('hisLeft', 'eyeball_L')):
        e = glbio.read_mesh(J, B, mesh_name); nd = node_of(J, mesh_name); nh = node_of(J, 'head')
        off = (np.array(nd.get('translation', [0, 0, 0])) - np.array(nh.get('translation', [0, 0, 0]))) * scale
        c = (e['P'].max(0) + e['P'].min(0)) / 2 * scale + off; rad = float((e['P'].max(0) - e['P'].min(0)).max() / 2 * scale)
        def gap(w):
            P = m['P'].copy()
            for k, v in w.items():
                if k in m['names']: P = P + v * m['S'][m['names'].index(k)]
            P = P * scale; x0, y0 = c[0] - 20, c[1] - 20; W = int(40 * PX)
            near = (np.abs(P[T][:, :, 0] - c[0]) < 22).all(1) & (np.abs(P[T][:, :, 1] - c[1]) < 22).all(1) & (P[T][:, :, 2] > c[2] - 5).all(1)
            im = Image.new('L', (W, W), 0); d = ImageDraw.Draw(im)
            for t in T[near]: d.polygon([((P[i, 0] - x0) * PX, (y0 + 40 - P[i, 1]) * PX) for i in t], fill=255)
            M = np.asarray(im) > 0; cx = int((c[0] - x0) * PX); cy = int((y0 + 40 - c[1]) * PX)
            col = M[:, cx - int(PX / 2):cx + int(PX / 2)].any(1)      # a row counts as covered when skin covers any px of the 1 mm column
            open_rows = np.nonzero(~col)[0]
            if not len(open_rows): return dict(gapMm=0.0, upperEdgeMm=None, lowerEdgeMm=None)
            # the run of open rows nearest the ball's middle height
            runs = np.split(open_rows, np.nonzero(np.diff(open_rows) > 1)[0] + 1); r = min(runs, key=lambda r_: min(abs(r_[0] - cy), abs(r_[-1] - cy)) if not (r_[0] <= cy <= r_[-1]) else -1)
            up = y0 + 40 - r[0] / PX; lo = y0 + 40 - (r[-1] + 1) / PX
            return dict(gapMm=round(float(up - lo), 3), upperEdgeMm=round(float(up - c[1]), 3), lowerEdgeMm=round(float(lo - c[1]), 3))
        rest = gap({}); er = dict(ballMiddleMm=[round(float(v), 2) for v in c], ballRadiusMm=round(rad, 2), rest=rest, mixes={})
        for mn, w in mixes.items():
            g = gap(w)
            if g['upperEdgeMm'] is None: g.update(partsOfRest=0.0); er['mixes'][mn] = g; continue
            down = rest['upperEdgeMm'] - g['upperEdgeMm']; upw = g['lowerEdgeMm'] - rest['lowerEdgeMm']; tot = rest['gapMm'] - g['gapMm']
            g.update(partsOfRest=round(g['gapMm'] / rest['gapMm'], 3), upperLidCameDownMm=round(down, 3), lowerLidCameUpMm=round(upw, 3), lowerLidsShareOfTheClosing=round(upw / tot, 3) if abs(tot) > 1e-6 else None)
            if a.iris_mm: g['gapInPartsOfTheIrisWidth'] = round(g['gapMm'] / a.iris_mm, 3)
            er['mixes'][mn] = g
        if a.iris_mm: er['rest']['gapInPartsOfTheIrisWidth'] = round(rest['gapMm'] / a.iris_mm, 3)
        row['eyes'][eye] = er
    out['heads'][name] = row
print(json.dumps(out, indent=1))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)

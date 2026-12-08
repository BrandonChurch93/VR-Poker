"""lid_gap.py: how much of the ball is seen between the lids at the ball's middle, read from a head file's own points (system python: numpy).

    python3 lid_gap.py --heads film=a.glb,rough=b.glb --own film=18477+8295,rough=6742+1339 --mixes '{"blink": {"eyeBlinkLeft": 1, ...}}' [--iris-mm 11.8] [--out x.json]

Seen from far in front (x across, y up), 40 px a mm, in a column 1 mm wide through each ball's middle (the eyeball mesh's
own middle): the skin's triangles (the first N+M of the 'head' draw: those seen at rest and those not; the rough tier's
hair after them is left out), moved by the named shapes at the named weights, and the ball's own triangles are laid in
with their depth. A row is open when the ball is the nearest surface in any px of it. The gap is the open rows in mm:
all of them over the ball, and the longest run with its upper and lower edge (from the ball's middle, up positive).
Read at rest and at each mix: the gap in mm, in parts of rest (and of the iris's width when given), how far the upper
edge came down and the lower came up, and the lower lid's share of the closing. Skin behind the ball's surface does
not close a row (a lid that passes into the ball leaves the ball seen).
"""
import argparse, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--heads', required=True); ap.add_argument('--mixes', required=True); ap.add_argument('--iris-mm', type=float, default=0.0); ap.add_argument('--own', default=''); ap.add_argument('--out', default='')
a = ap.parse_args(); mixes = json.loads(a.mixes); PX = 40.0; HALF = 20.0
own = dict((k, sum(int(x) for x in v.split('+'))) for k, v in (s.split('=') for s in a.own.split(',') if s))
def node_of(J, mesh_name):
    mi = next(i for i, m in enumerate(J['meshes']) if m['name'] == mesh_name); return next(n for n in J['nodes'] if n.get('mesh') == mi)
def strip(P, T, cx, cy):
    """nearest depth of the triangles in the strip: [rows, cols] (-inf where none); x in cx +- 0.5 mm, y in cy +- HALF"""
    W = int(PX); H = int(2 * HALF * PX); Z = np.full((H, W), -np.inf)
    Q = P[T]; k = (Q[:, :, 0].min(1) < cx + 0.5) & (Q[:, :, 0].max(1) > cx - 0.5) & (Q[:, :, 1].min(1) < cy + HALF) & (Q[:, :, 1].max(1) > cy - HALF)
    xs = cx - 0.5 + (np.arange(W) + 0.5) / PX
    for q in Q[k]:
        r0 = max(int(np.floor((cy + HALF - q[:, 1].max()) * PX)), 0); r1 = min(int(np.ceil((cy + HALF - q[:, 1].min()) * PX)), H)
        if r1 <= r0: continue
        ys = cy + HALF - (np.arange(r0, r1) + 0.5) / PX; gx, gy = np.meshgrid(xs, ys)
        d = (q[1, 1] - q[2, 1]) * (q[0, 0] - q[2, 0]) + (q[2, 0] - q[1, 0]) * (q[0, 1] - q[2, 1])
        if abs(d) < 1e-12: continue
        w0 = ((q[1, 1] - q[2, 1]) * (gx - q[2, 0]) + (q[2, 0] - q[1, 0]) * (gy - q[2, 1])) / d; w1 = ((q[2, 1] - q[0, 1]) * (gx - q[2, 0]) + (q[0, 0] - q[2, 0]) * (gy - q[2, 1])) / d; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); z = w0 * q[0, 2] + w1 * q[1, 2] + w2 * q[2, 2]
        Z[r0:r1] = np.where(ins & (z > Z[r0:r1]), z, Z[r0:r1])
    return Z
out = dict(tool='lid_gap.py', pxAMm=PX, columnMm=1.0, irisWidthMm=a.iris_mm or None, heads={})
for spec in a.heads.split(','):
    name, path = spec.split('='); J, B = glbio.load(path); m = glbio.read_mesh(J, B, 'head'); scale = 1000.0
    T = m['T'][:own.get(name, len(m['T']))]; row = dict(file=os.path.basename(path), skinTriangles=int(len(T)), eyes={})
    for eye, mesh_name in (('hisRight', 'eyeball_R'), ('hisLeft', 'eyeball_L')):
        e = glbio.read_mesh(J, B, mesh_name); nd = node_of(J, mesh_name); nh = node_of(J, 'head')
        off = (np.array(nd.get('translation', [0, 0, 0])) - np.array(nh.get('translation', [0, 0, 0]))) * scale
        EP = e['P'] * scale + off; c = (EP.max(0) + EP.min(0)) / 2; ZB = strip(EP, e['T'], c[0], c[1])
        def gap(w):
            P = m['P'].copy()
            for k, v in w.items():
                if k in m['names']: P = P + v * m['S'][m['names'].index(k)]
            ZS = strip(P * scale, T, c[0], c[1]); open_ = ((ZB > ZS) & np.isfinite(ZB)).any(1); rows = np.nonzero(open_)[0]
            if not len(rows): return dict(gapMm=0.0, longestRunMm=0.0, upperEdgeMm=None, lowerEdgeMm=None)
            runs = np.split(rows, np.nonzero(np.diff(rows) > 1)[0] + 1); r = max(runs, key=len)
            return dict(gapMm=round(len(rows) / PX, 3), longestRunMm=round(len(r) / PX, 3), upperEdgeMm=round(HALF - r[0] / PX, 3), lowerEdgeMm=round(HALF - (r[-1] + 1) / PX, 3))
        rest = gap({}); er = dict(ballMiddleMm=[round(float(v), 2) for v in c], rest=rest, mixes={})
        if a.iris_mm: er['rest']['gapInPartsOfTheIrisWidth'] = round(rest['gapMm'] / a.iris_mm, 3)
        for mn, w in mixes.items():
            g = gap(w); g['partsOfRest'] = round(g['gapMm'] / rest['gapMm'], 3) if rest['gapMm'] else None
            if g['upperEdgeMm'] is not None and rest['upperEdgeMm'] is not None:
                down = rest['upperEdgeMm'] - g['upperEdgeMm']; upw = g['lowerEdgeMm'] - rest['lowerEdgeMm']
                g.update(upperLidCameDownMm=round(down, 3), lowerLidCameUpMm=round(upw, 3), lowerLidsShareOfTheClosing=round(upw / (down + upw), 3) if abs(down + upw) > 1e-6 else None)
            if a.iris_mm: g['gapInPartsOfTheIrisWidth'] = round(g['gapMm'] / a.iris_mm, 3)
            er['mixes'][mn] = g
        row['eyes'][eye] = er
    out['heads'][name] = row
print(json.dumps(out, indent=1))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)

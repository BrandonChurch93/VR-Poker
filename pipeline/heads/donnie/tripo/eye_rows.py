"""eye_rows.py: the eye's opening read the sheets' measurer's way (B1252), as the faces' owner's reader reads it
(tests/faces.sheet-reader.ts of 048b3f94, ported line for line to numpy): straight from the front, the eyes at rest, the one picture column
through the ball's own centre, from the topmost to the lowest picture point on it where the ball is the nearest surface.

    python3 eye_rows.py TIER.glb [--faces faces_of_the_tests.json] [--names laugh,smile,scowl] [--json out.json]

For each face and each eye it prints, at the test's own step of 0.5 mm and at 0.1 mm:
  ratio      the opening over the same eye's rest opening
  lowerRise  (the face's lowest point - rest's) over the rest opening        upperDrop  (rest's topmost - the face's) over the rest opening
  shape      the greatest height on any column over the pupil's column's (0.5 mm step only), and where, in ball widths from the centre
and says holds / DOES NOT against B1231's bars (Donnie): laugh 0.495..0.695, lower rise 0.17 or more, upper drop 0.27 or less, lower not
less than upper; smile 65..83 percent, upper drop 0.18 or less; scowl 75..92 percent; the shape 1.15 or less in the laugh and the smile.
"""
import argparse, json, os, sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit


def load(path):
    J, B = glbedit.load(path); out = {}
    for n in J['nodes']:
        if 'mesh' not in n: continue
        name = J['meshes'][n['mesh']]['name']
        if name not in ('head', 'eyeball_L', 'eyeball_R'): continue
        m = glbedit.read(J, B, name); P = np.asarray(m['P'], np.float64) + np.array(n.get('translation') or [0, 0, 0])
        out[name] = dict(P=P, I=np.asarray(m['T']).reshape(-1, 3).astype(int), S=np.asarray(m['S'], np.float64), names=list(m.get('names') or []))
    return out


def zbuffer(P, I, x0, x1, y0, y1, step):
    nx = int(np.ceil((x1 - x0) / step)); ny = int(np.ceil((y1 - y0) / step)); zb = np.full((ny, nx), -1e9)
    A, Bq, C = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; mn = np.minimum(np.minimum(A, Bq), C); mx = np.maximum(np.maximum(A, Bq), C)
    for t in np.nonzero(~((mx[:, 0] < x0) | (mn[:, 0] > x1) | (mx[:, 1] < y0) | (mn[:, 1] > y1)))[0]:
        a, b, c = A[t], Bq[t], C[t]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        ix0 = max(0, int(np.floor((mn[t, 0] - x0) / step))); ix1 = min(nx - 1, int(np.ceil((mx[t, 0] - x0) / step))); iy0 = max(0, int(np.floor((mn[t, 1] - y0) / step))); iy1 = min(ny - 1, int(np.ceil((mx[t, 1] - y0) / step)))
        if ix1 < ix0 or iy1 < iy0: continue
        PX, PY = np.meshgrid(x0 + (np.arange(ix0, ix1 + 1) + 0.5) * step, y0 + (np.arange(iy0, iy1 + 1) + 0.5) * step)
        w0 = ((b[1] - c[1]) * (PX - c[0]) + (c[0] - b[0]) * (PY - c[1])) / den; w1 = ((c[1] - a[1]) * (PX - c[0]) + (a[0] - c[0]) * (PY - c[1])) / den; w2 = 1 - w0 - w1
        ok = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4); z = w0 * a[2] + w1 * b[2] + w2 * c[2]; sub = zb[iy0:iy1 + 1, ix0:ix1 + 1]; sub[ok] = np.maximum(sub[ok], z[ok])
    return zb


def posed(head, w):
    Q = head['P'].copy()
    for k, v in w.items():
        if v and k in head['names']: Q = Q + head['S'][head['names'].index(k)] * v
    return Q


def eye(M, side, step=0.0005, whole=True):
    """the ball's box and its own z-buffer; whole=False keeps only the pupil's column (for a fine step)"""
    e = M['eyeball_' + side]; ecx = (e['P'][:, 0].min() + e['P'][:, 0].max()) / 2; ecy = (e['P'][:, 1].min() + e['P'][:, 1].max()) / 2
    D = max(e['P'][:, 0].max() - e['P'][:, 0].min(), e['P'][:, 1].max() - e['P'][:, 1].min()); R = D / 2
    x0, x1 = (ecx - R * 1.4, ecx + R * 1.4) if whole else (ecx - 2.5 * step, ecx + 2.5 * step); y0, y1 = ecy - R * 1.1, ecy + R * 1.1
    ze = zbuffer(e['P'], e['I'], x0, x1, y0, y1, step); ny, nx = ze.shape
    return dict(ecx=ecx, ecy=ecy, D=D, box=(x0, x1, y0, y1), step=step, ze=ze, ci=int(max(0, min(nx - 1, round((ecx - x0) / step - 0.5)))), ys=y0 + (np.arange(ny) + 0.5) * step)


def column(E, M, Q, shape=False):
    """(topmost y, lowest y) in m on the pupil's column where the ball is nearest; with shape, also (greatest height, its offset in ball widths)"""
    x0, x1, y0, y1 = E['box']; zh = zbuffer(Q, M['head']['I'], x0, x1, y0, y1, E['step']); vis = (E['ze'] > -1e8) & (E['ze'] >= zh - 1e-4); ys = E['ys']
    v = vis[:, E['ci']]; top, bot = (ys[v].max(), ys[v].min()) if v.any() else (None, None)
    if not shape: return top, bot
    best = 0.0; at = E['ci']
    for ix in range(vis.shape[1]):
        c = vis[:, ix]
        if c.any() and ys[c].max() - ys[c].min() > best: best = ys[c].max() - ys[c].min(); at = ix
    return top, bot, best, (x0 + (at + 0.5) * E['step'] - E['ecx']) / E['D']


def rows(M, faces, names=('laugh', 'smile', 'scowl')):
    out = {}
    for side in 'LR':
        for step, key in ((0.0005, 'at0.5mm'), (0.0001, 'at0.1mm')):
            E = eye(M, side, step, whole=(step == 0.0005)); rt, rb = column(E, M, M['head']['P'])[:2]; ro = rt - rb
            for f in names:
                r = column(E, M, posed(M['head'], faces[f]), shape=(step == 0.0005)); d = out.setdefault(f, {}).setdefault(side, {})
                d[key] = dict(restOpenMm=round(ro * 1000, 2), ratio=round((r[0] - r[1]) / ro, 4), lowerRise=round((r[1] - rb) / ro, 4), upperDrop=round((rt - r[0]) / ro, 4))
                if step == 0.0005: d[key]['shape'] = round(r[2] / (r[0] - r[1]), 3); d[key]['shapeAtBallWidths'] = round(r[3], 3)
    return out


BARS = dict(laugh=dict(ratio=(0.495, 0.695), lowerRise=(0.17, None), upperDrop=(None, 0.27)), smile=dict(ratio=(0.65, 0.83), upperDrop=(None, 0.18)), scowl=dict(ratio=(0.75, 0.92)))

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('head'); ap.add_argument('--faces', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'faces_of_the_tests.json')); ap.add_argument('--names', default='laugh,smile,scowl'); ap.add_argument('--json')
    a = ap.parse_args(); faces = json.load(open(a.faces)); names = a.names.split(','); R = rows(load(a.head), faces, names)
    for f in names:
        for side in 'LR':
            for key in ('at0.5mm', 'at0.1mm'):
                d = R[f][side][key]; bad = []
                for k, (lo, hi) in BARS.get(f, {}).items():
                    if (lo is not None and d[k] < lo) or (hi is not None and d[k] > hi): bad.append(k)
                if f == 'laugh' and d['lowerRise'] < d['upperDrop']: bad.append('lower under upper')
                if f in ('laugh', 'smile') and d.get('shape', 0) > 1.15: bad.append('shape')
                d['holds'] = not bad
                print('%-6s %s %-8s rest %5.2f mm  ratio %.3f  lowerRise %.3f  upperDrop %.3f  %s  %s' % (f, side, key, d['restOpenMm'], d['ratio'], d['lowerRise'], d['upperDrop'], ('shape %.2f at %+.2f' % (d['shape'], d['shapeAtBallWidths'])) if 'shape' in d else ' ' * 19, 'holds' if not bad else 'DOES NOT: ' + ', '.join(bad)))
    if a.json: json.dump(dict(tool='eye_rows.py', file=os.path.basename(a.head), rows=R), open(a.json, 'w'), indent=1)

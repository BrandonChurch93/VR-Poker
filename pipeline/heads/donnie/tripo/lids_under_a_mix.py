#!/usr/bin/env python3
"""lids_under_a_mix.py: a READER on a head file (B2892 (1): "whether your lids' shapes reach 0.33 height over width at the laugh without
a step at the lower lid"). Each eye's opening straight from the front, flat, with a mix of the file's shapes laid on the head's points
(no camera of the page, no look laid, the ball as the file has it). It changes nothing and judges nothing.

    python3 lids_under_a_mix.py --glb HEAD.glb --mixes '{"name": {"shape": weight, ...}, ...}' [--out r.json]

The opening is eye_opening.py's: where the ball shows from the front (the skin does not stand 0.1 mm or more before it), on a grid of
0.1 mm. SAID per mix and eye: wideMm (columns with 3 or more seen places), highMm (rows with 3 or more), highAtThePupilsMiddleColumnMm,
highOverWide (highMm over wideMm), areaMm2; THE LOWER LID'S EDGE (the lowest seen place of each column, over the middle 0.8 of the
width): riseOfItsMiddleOverItsEndsMm (its mean over the middle fifth less the mean of its two end tenths: over 0 = the middle stands
higher than the ends, a curve pushed up), largestStepMm (the largest change of the edge between columns 0.5 mm apart) and the column of
that step from the nose end as a part of the width; the same for the upper lid's edge (fall of its middle under its ends is negative rise)."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, eye_rows as er
from lid_clear import raster
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--mixes', required=True); ap.add_argument('--out'); a = ap.parse_args()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); M = er.load(a.glb); head = M['head']; I = head['I']; step = 0.0001; LUM = np.array([0.2126, 0.7152, 0.0722]); r2 = lambda v: round(float(v), 2)
assert np.allclose(head['P'], m['P'], atol=1e-7), "eye_rows' points are not the draw's own"
part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(head['P']), int); skin = I[(part[I] == 0).all(1)]; names = list(m['names']); S = m['S']
doc = dict(tool='pipeline/heads/donnie/tripo/lids_under_a_mix.py', head=dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()), view='straight from the front, flat, the shapes laid on the head only, no look laid', mixes={})
def edge(vis, cols, low):
    c0, c1 = cols.min(), cols.max(); w = c1 - c0 + 1; cc = np.arange(int(c0 + 0.1 * w), int(c1 - 0.1 * w) + 1); ys = []
    for c in cc:
        r = np.where(vis[:, c])[0]; ys.append((r.min() if low else r.max()) if len(r) else np.nan)
    ys = np.array(ys, float) * step * 1000; n = len(ys); mid = np.nanmean(ys[int(0.4 * n):int(0.6 * n) + 1]); ends = (np.nanmean(ys[:max(n // 10, 1)]) + np.nanmean(ys[-max(n // 10, 1):])) / 2; d = np.abs(ys[5:] - ys[:-5]); k = int(np.nanargmax(d))
    return dict(riseOfItsMiddleOverItsEndsMm=r2(mid - ends), largestStepMm=r2(d[k]), thatStepsColumnAsAPartOfTheWidth=None, _k=(cc[k] + 2.5 - c0) / w)
for name, mix in json.loads(a.mixes).items():
    for k in mix: assert k in names, 'the file has no shape ' + k
    P = head['P'] + sum(w * S[names.index(k)] for k, w in mix.items()); row = {}
    for ball, sg in (('eyeball_R', -1.0), ('eyeball_L', 1.0)):
        nd = next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == ball); c = np.array(nd.get('translation') or [0, 0, 0], np.float64); b = M[ball]; e = er.eye(M, ball[-1], step, whole=True); x0, x1, y0, y1 = e['box']
        bm = glbedit.read(J, B, ball); col = np.asarray(bm['C'], float); col = col / (65535.0 if col.max() > 255 else 255.0 if col.max() > 1 else 1.0); pup = (col[:, :3] @ LUM) < 0.006; f = (b['P'][pup] - c).mean(0); f /= np.linalg.norm(f); r = float(np.median(np.linalg.norm(b['P'][pup] - c, axis=1)))
        ze = er.zbuffer(b['P'], b['I'], x0, x1, y0, y1, step); zh, tid = raster(P, skin, x0, x1, y0, y1, step); vis = (ze > -1e8) & (ze >= zh - 1e-4); ny, nx = vis.shape
        X = x0 + (np.arange(nx) + 0.5) * step; jc = int(np.argmin(np.abs(X - (c[0] + f[0] * r)))); cols = np.where(vis.sum(0) >= 3)[0]; rows = np.where(vis.sum(1) >= 3)[0]
        if not len(cols) or not len(rows): row[ball] = dict(wideMm=0, highMm=0); continue
        wide = (cols.max() - cols.min() + 1) * step * 1000; high = (rows.max() - rows.min() + 1) * step * 1000; nose_first = (X[cols.min()] * sg) < (X[cols.max()] * sg)
        lo = edge(vis, cols, True); up = edge(vis, cols, False)
        for q in (lo, up): kk = q.pop('_k'); q['thatStepsColumnAsAPartOfTheWidth'] = r2(kk if nose_first else 1 - kk)
        row[ball] = dict(wideMm=r2(wide), highMm=r2(high), highAtThePupilsMiddleColumnMm=r2(vis[:, jc].sum() * step * 1000), highOverWide=round(high / wide, 3), areaMm2=r2(vis.sum() * (step * 1000) ** 2), lowerLidsEdge=lo, upperLidsEdge=up)
    doc['mixes'][name] = dict(shapes=mix, eyes=row)
    print(name, {b: (v.get('wideMm'), v.get('highMm'), v.get('highOverWide'), 'lower rise', (v.get('lowerLidsEdge') or {}).get('riseOfItsMiddleOverItsEndsMm'), 'step', (v.get('lowerLidsEdge') or {}).get('largestStepMm'), 'upper rise', (v.get('upperLidsEdge') or {}).get('riseOfItsMiddleOverItsEndsMm'), 'step', (v.get('upperLidsEdge') or {}).get('largestStepMm')) for b, v in row.items()})
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)

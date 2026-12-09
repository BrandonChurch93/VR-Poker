#!/usr/bin/env python3
"""line_px_triangles_shape.py: a PRINT, read-only: the SHAPE of the triangles that the thin pale line's px are drawn from: how
thin each is and how far its points' rest normals stand from the triangle's own flat normal. It changes nothing, judges nothing.

    python3 -B second_builder/line_px_triangles_shape.py --trace T.json --fold F.json --glb FITTED.glb [--thin-mm 1.0]
            [--says ".."] --out r.json

--trace is trace_box.py's trace of a still; --fold is corner_fold_at_the_hold.py's reading on that trace (its linePx.rows name
the line's px); --glb the head file the trace names (sha256 checked). FOR EACH triangle of the head draw that the trace names as
drawn at a line px (its three points as the trace names them): the line px drawn from it; its area in mm2 at rest; its three
edges in mm; its WIDTH in mm (twice the area over the longest edge: the height on the longest edge); for each of its three
points the angle in deg between the point's NORMAL in the file and the triangle's flat normal at rest; the greatest angle
between two of its points' normals. SAID IN ALL: the line px; how many are drawn from a triangle narrower than --thin-mm; how
many from a triangle with a point's normal over 30 and over 60 deg from its flat; how many from a triangle that is both
narrower than --thin-mm and has a normal over 30 deg off; and the same counts over ALL the skin triangles the trace names in
its box (px drawn from the head's draw), for the comparison. numpy, glbio.py (one folder up).
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser()
for k in ('trace', 'fold', 'glb', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--thin-mm', type=float, default=1.0); ap.add_argument('--says', default=''); a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
tr = json.load(open(a.trace)); fo = json.load(open(a.fold)); assert tr['head']['sha256'] == sha(a.glb), '--glb is not the head the trace names'; assert fo['still']['sha256'] == tr['still']['sha256'], '--fold is not read on --trace'
J, B = glbio.load(a.glb); mi, pr = glbio.mesh(J, B, 'head'); P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000; N = np.asarray(glbio.acc(J, B, pr['attributes']['NORMAL']), float)
unit = lambda v: v / max(float(np.linalg.norm(v)), 1e-20); deg = lambda u, v: float(np.degrees(np.arccos(np.clip(unit(u) @ unit(v), -1, 1))))
def shape(pts):
    p = P[list(pts)]; c = np.cross(p[1] - p[0], p[2] - p[0]); ar = float(np.linalg.norm(c)) / 2; ed = [float(np.linalg.norm(p[k] - p[(k + 1) % 3])) for k in range(3)]; nn = N[list(pts)]
    return dict(areaMm2=round(ar, 2), edgesMm=[round(x, 2) for x in ed], widthMm=round(2 * ar / max(max(ed), 1e-9), 2), pointsNormalFromItsFlatDeg=[round(deg(nn[k], c), 1) for k in range(3)], greatestBetweenTwoPointsNormalsDeg=round(max(deg(nn[0], nn[1]), deg(nn[1], nn[2]), deg(nn[0], nn[2])), 1))
def counts(items):
    n = sum(k for k, s in items); thin = sum(k for k, s in items if s['widthMm'] < a.thin_mm); o30 = sum(k for k, s in items if max(s['pointsNormalFromItsFlatDeg']) > 30); o60 = sum(k for k, s in items if max(s['pointsNormalFromItsFlatDeg']) > 60)
    return dict(px=n, fromATriangleNarrowerThanThinMm=thin, fromATriangleWithANormalOver30FromItsFlat=o30, over60=o60, narrowAndOver30=sum(k for k, s in items if s['widthMm'] < a.thin_mm and max(s['pointsNormalFromItsFlatDeg']) > 30))
px = {tuple(p['at']): p['drawnByThatRule'] for p in tr['px'] if p.get('drawnByThatRule')}; line = {}; box = {}
for at, q in px.items():
    if q.get('draw') == 'head' and all(x == 0 for x in q.get('parts', [1])): box.setdefault((q['triangleRow'], tuple(q['points'])), 0); box[(q['triangleRow'], tuple(q['points']))] += 1
for r in fo['linePx']['rows']:
    q = px[tuple(r['px'])]; k = (q['triangleRow'], tuple(q['points'])); line[k] = line.get(k, 0) + 1
rows = sorted((dict(triangleRow=k[0], points=list(k[1]), linePx=v, **shape(k[1])) for k, v in line.items()), key=lambda r: -r['linePx'])
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/line_px_triangles_shape.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, still=tr['still'], head=tr['head'], thinMm=a.thin_mm,
           linePx=counts([(r['linePx'], r) for r in rows]), allSkinPxOfTheTracesBox=counts([(v, shape(k[1])) for k, v in box.items()]), skinTrianglesInTheTracesBox=len(box), trianglesOfTheLinePx=rows, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False); print('line', out['linePx']); print('box ', out['allSkinPxOfTheTracesBox'], 'triangles', len(box))
for r in rows[:4]: print(r['linePx'], 'px', r['triangleRow'], r['areaMm2'], r['edgesMm'], 'width', r['widthMm'], r['pointsNormalFromItsFlatDeg'], r['greatestBetweenTwoPointsNormalsDeg'])

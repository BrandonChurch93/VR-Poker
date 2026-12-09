#!/usr/bin/env python3
"""line_px_and_the_folded_edges.py: a PRINT, read-only: whether the px of the thin pale line are drawn from the triangles that
make the edges folding over 90 deg at rest, or beside them. It changes nothing, judges nothing.

    python3 -B second_builder/line_px_and_the_folded_edges.py --trace T.json --fold F.json --edges E.json --glb RAW.glb
            --json TIER.json [--says ".."] --out r.json

--trace is trace_box.py's trace of a still; --fold is corner_fold_at_the_hold.py's reading on that trace (its linePx.rows name
the line's px); --edges is folded_edges_points_and_his_surface.py's reading of --glb (its heads.TIER.edges name the folded
edges' triangles and end points; TIER is --json's tier, read from the reading by --glb's sha256). FOR EACH line px: the triangle
the trace names as drawn there, found in --glb's skin by its three points' places at rest (within 0.05 mm); whether that
triangle is ONE OF the folded edges' triangles, or SHARES AN EDGE with one, or SHARES A POINT with one (points at one place
being one), or none; and the mm from its middle to the nearest folded edge's middle. SAID: the counts and each px as a row.
numpy, glbio.py (one folder up).
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser()
for k in ('trace', 'fold', 'edges', 'glb', 'json', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--says', default=''); a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
tr = json.load(open(a.trace)); fo = json.load(open(a.fold)); ed = json.load(open(a.edges)); tj = json.load(open(a.json)); s = sha(a.glb); assert tj['sha256'] == s; assert fo['still']['sha256'] == tr['still']['sha256'], '--fold is not read on --trace'
hd = [h for h in ed['heads'].values() if h['sha256'] == s]; assert len(hd) == 1, '--edges does not read --glb'; E = hd[0]['edges']
J, B = glbio.load(a.glb); mi, pr = glbio.mesh(J, B, 'head'); P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000; I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3); T = I[:tj['fit']['linings']['trianglesThatOwnTexels']]
key = lambda p: tuple(np.round(np.asarray(p, float), 3).tolist()); tk = [frozenset(key(P[v]) for v in t) for t in T]; mids = P[T].mean(1)
ft = sorted({t for e in E for t in e['triangles']}); fset = set(ft); fpl = set().union(*[tk[t] for t in ft]) if ft else set(); em = np.array([e['middleMm'] for e in E]).reshape(-1, 3)
px = {tuple(p['at']): p for p in tr['px']}; rows = []; n = dict(oneOfThem=0, sharesAnEdge=0, sharesAPoint=0, none=0, notFoundInTheFile=0)
for r in fo['linePx']['rows']:
    q = px[tuple(r['px'])]['drawnByThatRule']; m = np.array(q['pointsAtRestMm'], float).mean(0); c = np.nonzero(np.linalg.norm(mids - m, axis=1) < 0.1)[0]
    if len(c) == 0: n['notFoundInTheFile'] += 1; rows.append(dict(px=r['px'], how='notFoundInTheFile')); continue
    t = int(c[0]); sh = max((len(tk[t] & tk[f]) for f in ft), default=0); how = 'oneOfThem' if t in fset else 'sharesAnEdge' if sh >= 2 else 'sharesAPoint' if sh == 1 else 'none'; n[how] += 1
    rows.append(dict(px=r['px'], triangle=t, how=how, mmToTheNearestFoldedEdgesMiddle=round(float(np.linalg.norm(em - mids[t], axis=1).min()), 1) if len(em) else None))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/line_px_and_the_folded_edges.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, trace=dict(file=os.path.basename(a.trace), sha256=sha(a.trace)), still=tr['still'], tracedHead=tr['head'],
           head=dict(file=os.path.basename(a.glb), sha256=s), foldedEdges=len(E), foldedEdgesTriangles=len(ft), linePx=len(rows), **n, rows=rows, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False); print({k: v for k, v in out.items() if k in ('foldedEdges', 'foldedEdgesTriangles', 'linePx', *n)}, sorted(r.get('mmToTheNearestFoldedEdgesMiddle') for r in rows if 'triangle' in r))

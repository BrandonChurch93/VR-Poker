#!/usr/bin/env python3
"""line_px_by_what_the_trial_wrote.py: a PRINT, read-only: the pale line's px on a normals trial's still, by what the trial wrote
on the triangle each is drawn from. It changes nothing, judges nothing.

    python3 -B second_builder/line_px_by_what_the_trial_wrote.py --shape S.json --built B.json --raw TRIAL.glb --fitted FITTED.glb
            [--says ".."] --out r.json

--shape is line_px_triangles_shape.py's reading on the fitted trial (its trianglesOfTheLinePx name each triangle's points in
--fitted and its line px); --built is rest_normals_anew_on_narrow_strips.py's report of --raw (its stripsTakenRows and points
written; sha256 checked). Each line triangle is found in --raw's skin by its three points' places at rest in --fitted (to
0.001 mm). EACH LINE PX is counted ONCE, as drawn from: a TAKEN STRIP (its points' normals written to the strips' flats); else
a triangle that HOLDS A WRITTEN POINT (not a taken strip, but one of its points' normals was written); else a triangle the
trial wrote NOTHING on; else a triangle NOT IN THE FILE'S SKIN. For each kind also the greatest angle of a point's normal from
the triangle's flat (the median over its px), as --shape reads it. numpy, glbio.py (one folder up).
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser()
for k in ('shape', 'built', 'raw', 'fitted', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--says', default=''); a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
d = json.load(open(a.shape)); b = json.load(open(a.built)); assert b['out']['sha256'] == sha(a.raw), '--built is not of --raw'; assert d['head']['sha256'] == sha(a.fitted), '--shape is not read on --fitted'
def head(g):
    J, B = glbio.load(g); mi, pr = glbio.mesh(J, B, 'head'); return np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), np.float64) * 1000, np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3)
P, I = head(a.raw); Pf, If = head(a.fitted); n = b['skinTriangles']; key = lambda p: tuple(np.round(p, 3).tolist()); by = {frozenset(key(P[v]) for v in I[t]): t for t in range(n)}; taken = set(b['stripsTakenRows']); written = {r['point'] for r in b['points']}
kinds = ['aTakenStrip', 'holdsAWrittenPoint', 'theTrialWroteNothingOnIt', 'notInTheFilesSkin']; c = {k: dict(px=0, triangles=0, offs=[]) for k in kinds}; rows = []
for r in d['trianglesOfTheLinePx']:
    t = by.get(frozenset(key(Pf[v]) for v in r['points'])); k = kinds[3] if t is None else kinds[0] if t in taken else kinds[1] if set(I[t].tolist()) & written else kinds[2]
    c[k]['px'] += r['linePx']; c[k]['triangles'] += 1; c[k]['offs'] += [max(r['pointsNormalFromItsFlatDeg'])] * r['linePx']; rows.append(dict(kind=k, linePx=r['linePx'], widthMm=r['widthMm'], pointsNormalFromItsFlatDeg=r['pointsNormalFromItsFlatDeg']))
by_kind = {k: dict(px=v['px'], triangles=v['triangles'], medianGreatestNormalFromTheFlatDeg=round(float(np.median(v['offs'])), 1) if v['offs'] else None) for k, v in c.items()}
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *x: subprocess.run(['git', '-C', here, *x], capture_output=True, text=True).stdout.strip()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/line_px_by_what_the_trial_wrote.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, still=d['still'], fitted=d['head'], raw=b['out'], linePx=d['linePx']['px'], linePxByKind=by_kind, rows=rows,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False); print(out['linePx'], by_kind)

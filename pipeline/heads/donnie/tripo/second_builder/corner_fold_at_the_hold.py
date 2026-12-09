#!/usr/bin/env python3
"""corner_fold_at_the_hold.py: a PRINT, read-only: whether the skin seen in a box is FOLDED where a face is laid, and by which
shape. It changes nothing and judges nothing.

    python3 -B second_builder/corner_fold_at_the_hold.py --trace T.json --lines L.json --glb HEAD.glb [--says ".."] --out r.json

--trace is trace_box.py's trace of a still (its shapesLaid are the face), --lines is thin_pale_line_px_by_part.py's print read on
that trace, --glb the head file the trace names (sha256 checked). The draw "head" is read; a SKIN triangle is one whose three
points have _PART 0. THE SEEN triangles are the skin triangles the trace names as drawn at a px of --lines' box.
AN EDGE is two skin triangles that share two places at rest (points at the same place are one place), at least one of them
seen. Its FOLD is the angle between the two triangles' flat normals (0 = flat, 180 = folded shut), read at rest and with the
trace's shapes laid at their weights (POSITION + weight x shape). SAID: the edges; how many fold by more than 30, 60, 90 and 120
deg at rest and at the face; the greatest fold; and, for the edges that fold by more than 60 deg at the face, how many still do
when ONE shape (its Left and Right together) is left out of the face, per shape: the shape whose leaving takes most of them
away makes most of the fold. FOR THE LINE PX (on the skin, both neighbours across on the skin): the angle between the px's
triangle's flat normal at the face and each neighbour's triangle's (the greater), its median, and how many are over 30 and 60
deg; the same at rest. numpy and this folder's glbio.py (one folder up).
"""
import argparse, hashlib, json, os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--lines', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); T = json.load(open(a.trace)); L = json.load(open(a.lines)); assert T['head']['sha256'] == sha(a.glb) and L['trace']['head']['sha256'] == sha(a.glb), 'the trace or the lines are not of --glb'
J, B = glbio.load(a.glb); mi, pr = glbio.mesh(J, B, 'head'); names = J['meshes'][mi]['extras']['targetNames']; P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3)
part = np.round(np.asarray(glbio.acc(J, B, pr['attributes']['_PART']), float).reshape(len(P), -1)[:, 0]).astype(int); skin = (part[I] == 0).all(1)
laid = T['shapesLaid']; D = {n: np.asarray(glbio.acc(J, B, pr['targets'][names.index(n)]['POSITION']), float) for n in laid if n in names}
def posed(leave=None): return P + sum(w * D[n] for n, w in laid.items() if n in D and (leave is None or re.sub('(Left|Right)$', '', n) != leave))
def flat(Q):
    n = np.cross(Q[I[:, 1]] - Q[I[:, 0]], Q[I[:, 2]] - Q[I[:, 0]]); return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-20)
x0, y0, x1, y1 = L['box']; seen = set(); tri_at = {}
for p in T['px']:
    d = p.get('drawnByThatRule') or {}
    if d.get('draw') == 'head' and 'triangleRow' in d:
        tri_at[tuple(p['at'])] = d['triangleRow']
        if x0 <= p['at'][0] < x1 and y0 <= p['at'][1] < y1 and skin[d['triangleRow']]: seen.add(d['triangleRow'])
_, place = np.unique(np.round(P, 7), axis=0, return_inverse=True); place = place.reshape(-1); IP = place[I]; by = {}
for t in np.nonzero(skin)[0]:
    for k in range(3):
        e = tuple(sorted((int(IP[t, k]), int(IP[t, (k + 1) % 3]))))
        if e[0] != e[1]: by.setdefault(e, []).append(int(t))
E2 = np.array([ts[:2] for ts in by.values() if len(ts) == 2 and (ts[0] in seen or ts[1] in seen)]); assert len(E2), 'no edge'
fold = lambda F: np.degrees(np.arccos(np.clip((F[E2[:, 0]] * F[E2[:, 1]]).sum(1), -1, 1)))
F0 = flat(P); F1 = flat(posed()); f0 = fold(F0); f1 = fold(F1); cnt = lambda f: {'over%d' % k: int((f > k).sum()) for k in (30, 60, 90, 120)}
over = f1 > 60; stems = sorted(set(re.sub('(Left|Right)$', '', n) for n in D)); without = {s: int((fold(flat(posed(s)))[over] > 60).sum()) for s in stems}
ang = lambda F, t, u: float(np.degrees(np.arccos(np.clip(F[t] @ F[u], -1, 1)))); rows = []
for r in L['rows']:
    if r['kind'] != "the head's skin" or any(n != "the head's skin" for n in r['neighbours']): continue
    x, y = r['px']; nb = [(x - 1, y), (x + 1, y)] if r['across'] == 'left and right' else [(x, y - 1), (x, y + 1)]
    if (x, y) not in tri_at or any(q not in tri_at for q in nb): continue
    t = tri_at[(x, y)]; rows.append(dict(px=[x, y], atTheFace=round(max(ang(F1, t, tri_at[q]) for q in nb), 1), atRest=round(max(ang(F0, t, tri_at[q]) for q in nb), 1)))
A1 = np.array([r['atTheFace'] for r in rows]); A0 = np.array([r['atRest'] for r in rows])
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/corner_fold_at_the_hold.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, head=T['head'], still=T['still'], shapesLaid=laid, shapesLaidTheFileDoesNotHold=[n for n in laid if n not in D], box=L['box'],
           skinTrianglesSeenInTheBox=len(seen), edges=int(len(E2)), foldAtRest=dict(cnt(f0), greatestDeg=round(float(f0.max()), 1)), foldAtTheFace=dict(cnt(f1), greatestDeg=round(float(f1.max()), 1)),
           edgesOver60AtTheFaceThatStillAreWithOneShapeLeftOut=without,
           linePx=dict(px=len(rows), medianAngleToANeighboursTriangleAtTheFaceDeg=round(float(np.median(A1)), 1) if len(rows) else None, over30AtTheFace=int((A1 > 30).sum()), over60AtTheFace=int((A1 > 60).sum()), medianAtRestDeg=round(float(np.median(A0)), 1) if len(rows) else None, over30AtRest=int((A0 > 30).sum()), over60AtRest=int((A0 > 60).sum()), rows=rows),
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(rep, open(a.out, 'w'), indent=1, allow_nan=False)
print(T['head']['sha256'][:8], 'seen', len(seen), 'edges', len(E2), '| rest', rep['foldAtRest'], '| face', rep['foldAtTheFace'], '| without', without, '| line px', {k: v for k, v in rep['linePx'].items() if k != 'rows'})

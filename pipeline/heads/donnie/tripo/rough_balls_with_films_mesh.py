#!/usr/bin/env python3
"""rough_balls_with_films_mesh.py: a TRIAL's maker (B3884 (3)); it lands nothing. It writes a scratch copy of the rough head file
whose two eyeball draws carry film's eyeball meshes whole (points, normals, point colours, triangles), each at the rough file's
own node (its centre). No point of the rough file's own balls is moved: they are not in the scratch at all. Every other draw's
bytes are carried as they are (glbedit.replace).

    python3 -B rough_balls_with_films_mesh.py --rough donnie-head.rough.glb --film donnie-head.film.glb --out /dev/shm/t/X.rough.glb [--report r.json]

Said: each ball's node in both files and how far apart (mm), the sphere through each ball's points by least squares in both files
(middle, radius, how far the points stand off it, how far the two middles stand apart), points and triangles of each draw before and after, the file's bytes, points, triangles
and draws before and after against rough's bars (14,000 triangles, 8,000 points, 4 draws: said, not judged), and whether every
other draw's arrays read the same.
"""
import argparse, hashlib, json, os, struct, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser()
for k in ('rough', 'film', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--report', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
JR, BR = glbedit.load(a.rough); JF, BF = glbedit.load(a.film)
def node(J, name): return next(n for n in J['nodes'] if n.get('name') == name)
def counts(J):
    A = J['accessors']; pr = [(n.get('name'), p) for n in J['nodes'] if 'mesh' in n for p in J['meshes'][n['mesh']]['primitives']]
    return dict(draws=len(pr), points=int(sum(A[p['attributes']['POSITION']]['count'] for _, p in pr)), triangles=int(sum(A[p['indices']]['count'] // 3 for _, p in pr)),
                byDraw={n: dict(points=A[p['attributes']['POSITION']]['count'], triangles=A[p['indices']]['count'] // 3) for n, p in pr})
before = counts(JR); balls = {}; others = {n: glbedit.read(JR, BR, n) for n in before['byDraw'] if not n.startswith('eyeball')}
for name in ('eyeball_L', 'eyeball_R'):
    mr = glbedit.read(JR, BR, name); mf = glbedit.read(JF, BF, name); cr = np.array(node(JR, name).get('translation', [0, 0, 0]), float); cf = np.array(node(JF, name).get('translation', [0, 0, 0]), float)
    def sphere(m, c):  # the sphere through the ball's points by least squares: its middle (the node's place added) and its radius, and how far the points stand off it
        P = np.asarray(m['P'], float); A = np.c_[2 * P, np.ones(len(P))]; x = np.linalg.lstsq(A, (P * P).sum(1), rcond=None)[0]; o = x[:3]; r = float(np.sqrt(x[3] + o @ o)); d = np.abs(np.linalg.norm(P - o, axis=1) - r)
        return dict(middleM=[round(float(v), 7) for v in o + c], radiusMm=round(r * 1000, 4), pointsOffItMmMost=round(float(d.max()) * 1000, 4)), o + c
    sr, or_ = sphere(mr, cr); sf, of_ = sphere(mf, cf)
    balls[name] = dict(nodeRoughM=[round(float(v), 9) for v in cr], nodeFilmM=[round(float(v), 9) for v in cf], nodesApartMm=round(float(np.linalg.norm(cr - cf)) * 1000, 6),
                       sphereOfRoughsPoints=sr, sphereOfFilmsPoints=sf, spheresMiddlesApartMm=round(float(np.linalg.norm(or_ - of_)) * 1000, 4), pointsBefore=len(mr['P']), pointsAfter=len(mf['P']), trianglesBefore=len(mr['T']), trianglesAfter=len(mf['T']))
    JR, BR = glbedit.replace(JR, BR, name, mf)
glbedit.save(a.out, JR, BR); J2, B2 = glbedit.load(a.out); after = counts(J2)
same = all(all(np.array_equal(np.asarray(others[n][k]), np.asarray(glbedit.read(J2, B2, n)[k])) for k in others[n] if isinstance(others[n][k], np.ndarray)) for n in others)
JFc, BFc = glbedit.load(a.film); took = all(np.array_equal(np.asarray(glbedit.read(J2, B2, n)[k]), np.asarray(glbedit.read(JFc, BFc, n)[k])) for n in ('eyeball_L', 'eyeball_R') for k in ('P', 'N', 'C', 'T'))
out = dict(tool='pipeline/heads/donnie/tripo/rough_balls_with_films_mesh.py', says='a trial; it lands nothing', rough=dict(file=os.path.basename(a.rough), sha256=sha(a.rough), bytes=os.path.getsize(a.rough)),
           film=dict(file=os.path.basename(a.film), sha256=sha(a.film)), out=dict(file=a.out, sha256=sha(a.out), bytes=os.path.getsize(a.out)), balls=balls, before=before, after=after,
           roughsBarsSaidNotJudged=dict(triangles=14000, points=8000, draws=4), otherDrawsArraysReadTheSame=bool(same), theBallsArraysReadAsFilms=bool(took))
print(json.dumps(out))
if a.report: json.dump(out, open(a.report, 'w'), indent=1, allow_nan=False)

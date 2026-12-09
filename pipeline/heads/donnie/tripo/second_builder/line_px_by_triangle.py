#!/usr/bin/env python3
"""line_px_by_triangle.py: a PRINT, read-only, that follows thin_pale_line_px_by_part.py's: the line px counted BY THE TRIANGLE that
draws them, with that triangle's shape and its three points' rest normals as the file holds them. It judges nothing.

    python3 -B second_builder/line_px_by_triangle.py --read NAME=LINES.json,HEAD.glb [--read ..] [--says ".."] --out r.json

LINES.json is thin_pale_line_px_by_part.py's print; HEAD.glb the head file its trace names (the file's name is checked against
the print's trace where the print says it). The px: the line px on the head's skin whose two neighbours across are on the
head's skin (the row's px). PER TRIANGLE of the head draw that draws one or more: the px; its width at rest in mm (twice the
area over the longest edge) and its longest edge; THE SPREAD: the greatest angle in deg between two of its three points' rest
normals; the greatest angle between a point's rest normal and the triangle's own flat. IN ALL: the px, the triangles, the px on
a triangle with a spread over 45 deg, the px on a triangle narrower than 1 mm, and the most px on one triangle.
numpy, glbio.py (one folder up).
"""
import argparse, hashlib, json, os, subprocess, sys
from collections import Counter
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--read', action='append', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); skin = "the head's skin"
ang = lambda u, v: float(np.degrees(np.arccos(np.clip((u * v).sum() / max(np.linalg.norm(u) * np.linalg.norm(v), 1e-20), -1, 1)))); reads = {}
for r in a.read:
    name, rest = r.split('=', 1); lf, gf = rest.split(','); L = json.load(open(lf)); tr = L.get('trace'); hd = tr.get('head', {}) if isinstance(tr, dict) else {}
    if hd.get('sha256'): assert hd['sha256'] == sha(gf), gf + ' is not the head file of ' + lf
    J, B = glbio.load(gf); mi, pr = glbio.mesh(J, B, 'head'); P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), np.float64) * 1000; N = np.asarray(glbio.acc(J, B, pr['attributes']['NORMAL']), np.float64); I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3)
    rows = [x for x in L['rows'] if x.get('kind') == skin and x.get('neighbours') == [skin, skin]]; c = Counter(int(x['triangle'].split()[1]) for x in rows); tris = []
    for t, n in sorted(c.items(), key=lambda kv: (-kv[1], kv[0])):
        p = P[I[t]]; fa = np.cross(p[1] - p[0], p[2] - p[0]); lo = max(float(np.linalg.norm(p[k] - p[(k + 1) % 3])) for k in range(3)); nn = N[I[t]]
        tris.append(dict(triangleRow=t, px=n, widthMm=round(float(np.linalg.norm(fa)) / max(lo, 1e-20), 2), longestEdgeMm=round(lo, 2), normalsSpreadDeg=round(max(ang(nn[i], nn[j]) for i, j in ((0, 1), (1, 2), (0, 2))), 1), normalFromTheFlatDeg=round(max(ang(nn[i], fa) for i in range(3)), 1)))
    reads[name] = dict(lines=dict(file=os.path.basename(lf), sha256=sha(lf), box=L.get('box')), head=dict(file=os.path.basename(gf), sha256=sha(gf)), px=len(rows), triangles=len(tris), pxOnATriangleWithASpreadOver45Deg=sum(t['px'] for t in tris if t['normalsSpreadDeg'] > 45),
                       pxOnATriangleNarrowerThan1Mm=sum(t['px'] for t in tris if t['widthMm'] < 1.0), mostPxOnOneTriangle=tris[0] if tris else None, byTriangle=tris)
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
o = dict(tool='pipeline/heads/donnie/tripo/second_builder/line_px_by_triangle.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, reads=reads, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(o, open(a.out, 'w'), indent=1, allow_nan=False)
for n, v in reads.items(): print(n, v['px'], 'px on', v['triangles'], 'triangles; spread over 45:', v['pxOnATriangleWithASpreadOver45Deg'], '; narrower than 1 mm:', v['pxOnATriangleNarrowerThan1Mm'], '; most:', v['mostPxOnOneTriangle'])

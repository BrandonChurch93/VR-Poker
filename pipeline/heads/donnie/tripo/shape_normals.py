#!/usr/bin/env python3
"""shape_normals.py: a READER. Under a face's shapes, the normal the page shades each skin point with against the normal the moved surface has there (numpy).

    python3 shape_normals.py --head TIER.glb (--faces F.json [--face K] | --shapes '{"jawOpen": 0.5, ..}' --name N) [--box=-45,-110,45,-70] [--json TIER.json] [--report r.json]

WHY: a glTF shape (morph target) may carry POSITION alone or POSITION and NORMAL. With POSITION alone the page moves the points and keeps
every point's normal as it stood at rest, so skin that a face turns (a lip pulled level, a lid shut) is lit as if it had not turned.
PER POINT of the draw `head` that a skin triangle uses (the triangles that own texels: TIER.json's fit.linings.trianglesThatOwnTexels, or
--json; the linings folded into the mouth are left out of the points and of the surface), in the head's frame (mm; y up):
  stored    the file's NORMAL at rest;
  shaded    what the page shades with: stored + the sum of weight x the shape's NORMAL where the shape has one, made one long
            (stored itself where no shape of the face has a NORMAL);
  turn      the angle between the surface's own normal at rest and under the face. The surface's own normal is the area-weighted mean of
            the triangles round every point standing at that place (glbedit.normals), at rest and with the face's POSITIONs laid;
  wanted    stored, turned by the smallest turn that takes the surface's own normal at rest onto the surface's own normal under the face;
  off       the angle between shaded and wanted.
SAID: how many points the face moves by 0.05 mm or more; of those how many are off by more than 5, 10, 20, 30 degrees, the largest and the
mean; the same inside --box (x0,y0,x1,y1 in mm at rest; default the lips' band); the mm2 (under the face) of the triangles whose three
points' mean off is over 10 degrees, in all and in the box; and which shapes of the face carry a NORMAL in the file.
What it does not say: how a px looks. It changes nothing.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--faces', default=''); ap.add_argument('--face', action='append'); ap.add_argument('--shapes', default=''); ap.add_argument('--name', default='face')
ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--json', default=''); ap.add_argument('--report', default=''); a = ap.parse_args()
J, B = glbio.load(a.head); mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
tj = a.json or a.head[:-4] + '.json'; own = json.load(open(tj))['fit']['linings']['trianglesThatOwnTexels'] if os.path.exists(tj) else len(T); TS = T[:own]
skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
N0 /= np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12); n0 = glbedit.normals(P0, TS); x0, y0, x1, y1 = [float(v) for v in a.box.split(',')]; mm = P0 * 1000
inbox = (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1)
faces = {a.name: json.loads(a.shapes)} if a.shapes else {k: v for k, v in json.load(open(a.faces)).items() if not a.face or k in a.face}
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
def said(off, moved, sel, area, toff):
    m = moved & sel; o = off[m]; tsel = sel[TS].all(1)
    return dict(pointsTheFaceMoves=int(m.sum()), **{'offOver%dDeg' % d: int((o > d).sum()) for d in (5, 10, 20, 30)}, largestOffDeg=round(float(o.max()), 1) if len(o) else None, meanOffDeg=round(float(o.mean()), 2) if len(o) else None,
                mm2OfTrianglesWhoseMeanOffIsOver10Deg=round(float(area[tsel & (toff > 10)].sum()), 1))
out = {}
for k, sh in faces.items():
    P1 = P0.copy(); dN = np.zeros_like(N0); carry = {}
    for s, w in sh.items():
        if s not in names or not w: continue
        t = pr['targets'][names.index(s)]; P1 += w * glbio.acc(J, B, t['POSITION']).astype(float); carry[s] = 'NORMAL' in t
        if 'NORMAL' in t: dN += w * glbio.acc(J, B, t['NORMAL']).astype(float)
    shaded = N0 + dN; shaded /= np.linalg.norm(shaded, axis=1, keepdims=True); n1 = glbedit.normals(P1, TS)
    ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    wanted = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_); wanted = np.where(s_ < 1e-9, N0, wanted)
    off = ang(shaded, wanted); turn = ang(n0, n1); moved = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05)
    area = np.linalg.norm(np.cross(P1[TS[:, 1]] - P1[TS[:, 0]], P1[TS[:, 2]] - P1[TS[:, 0]]), axis=1) / 2 * 1e6; toff = off[TS].mean(1)
    out[k] = dict(shapes=sh, shapesOfTheFaceThatCarryANormalInTheFile=carry, largestTurnOfTheSurfaceDeg=round(float(turn[moved].max()), 1) if moved.any() else None,
                  allOfTheHead=said(off, moved, np.ones(len(P0), bool), area, toff), inTheBox=said(off, moved, inbox, area, toff))
    print(k, json.dumps(out[k]['allOfTheHead']), '| box', json.dumps(out[k]['inTheBox']))
rep = dict(tool='pipeline/heads/donnie/tripo/shape_normals.py', head=os.path.basename(a.head), headSha256=hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), points=int(len(P0)), skinPoints=int(skin.sum()), skinTriangles=int(own), boxMm=[x0, y0, x1, y1],
           shapesInTheFile=len(names), shapesThatCarryANormal=int(sum('NORMAL' in t for t in pr.get('targets', []))), faces=out)
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)

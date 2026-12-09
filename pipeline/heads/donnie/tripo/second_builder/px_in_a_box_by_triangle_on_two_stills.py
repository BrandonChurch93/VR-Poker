#!/usr/bin/env python3
"""px_in_a_box_by_triangle_on_two_stills.py: a PRINT, read-only: what drew the px of one box on a standing still and on a trial
still of the same face, triangle by triangle, and what those triangles hold that differs between the two fitted head files.
Written for the readers' find on sheet m376 (a red-orange blot at the lip's right end on the trial). It changes nothing and
judges nothing; no bar is set on it.

    python3 -B second_builder/px_in_a_box_by_triangle_on_two_stills.py --standing A.glb --trial B.glb
        --face NAME=STANDING.png,STANDING.trace.json,TRIAL.png,TRIAL.trace.json,x0,y0,x1,y1 [--face ..] [--says ".."] --out r.json

The box is in the still's px, both edges inside; each trace is trace_box.py's of that still and that file (checked by sha256)
and must hold the box. For each still: the box's mean colour, its saturation (max less min over max of that mean) and Lum
(0.299, 0.587, 0.114); then for each draw and triangle row that drew px in the box: the px count, the mean colour drawn, the mean
colour of the head's own picture there (flat colour), the triangle's three point rows and their parts, and whether the triangle
holds a point row whose PAINT COORDINATES differ between the two files, whose rest place differs by more than 0.05 mm, or whose
normal turned by more than 1 degree. The two files must hold the same count of point rows. numpy and PIL.
"""
import argparse, collections, hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--standing', required=True); ap.add_argument('--trial', required=True); ap.add_argument('--face', action='append', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def head(glb):
    J, B = glbio.load(glb); m = [m for m in J['meshes'] if m['name'] == 'head'][0]; t = m['primitives'][0]['attributes']
    return glbio.acc(J, B, t['POSITION']).astype(float) * 1000, glbio.acc(J, B, t['NORMAL']).astype(float), glbio.acc(J, B, t['TEXCOORD_0']).astype(float)
Ps, Ns, Us = head(a.standing); Pt, Nt, Ut = head(a.trial); assert Ps.shape == Pt.shape, 'the files hold different counts of point rows'
ln = np.linalg.norm(Ns, axis=1) * np.linalg.norm(Nt, axis=1); ang = np.where(ln > 1e-9, np.degrees(np.arccos(np.clip((Ns * Nt).sum(1) / np.maximum(ln, 1e-9), -1, 1))), 0.0)
paint = set(np.nonzero(np.abs(Ut - Us).max(1) > 1e-6)[0].tolist()); moved = set(np.nonzero(np.linalg.norm(Pt - Ps, axis=1) > 0.05)[0].tolist()); turned = set(np.nonzero(ang > 1)[0].tolist())
def one(still, tj, glb, box):
    x0, y0, x1, y1 = box; t = json.load(open(tj)); assert t['still']['sha256'] == sha(still), 'the trace is not of that still'; assert t['head']['sha256'] == sha(glb), 'the trace is not of that file'
    im = np.asarray(Image.open(still).convert('RGB')).astype(float); c = im[y0:y1 + 1, x0:x1 + 1].reshape(-1, 3).mean(0); by = collections.defaultdict(list); n = 0
    for p in t['px']:
        x, y = p['at']
        if not (x0 <= x <= x1 and y0 <= y <= y1): continue
        n += 1; r = p.get('drawnByThatRule') or {}; by[(r.get('draw'), r.get('triangleRow'))].append((p['colour'], r.get('coloursOfTheHeadsOwnPictureThere'), r.get('points'), r.get('parts')))
    assert n == (x1 - x0 + 1) * (y1 - y0 + 1), 'the trace does not hold the box'; rows = []
    for (draw, tri), v in sorted(by.items(), key=lambda kv: -len(kv[1])):
        own = [q[1] for q in v if q[1] is not None]; pts = v[0][2] or []
        rows.append(dict(draw=draw, triangleRow=tri, px=len(v), meanColourDrawn=[round(float(z), 1) for z in np.mean([q[0] for q in v], 0)], meanColourOfTheHeadsOwnPicture=[round(float(z), 1) for z in np.mean(own, 0)] if own else None, points=pts, parts=v[0][3],
                         holdsAPaintCoordinateRowThatDiffers=sorted(set(pts) & paint) if draw == 'head' else None, holdsAMovedPoint=bool(set(pts) & moved) if draw == 'head' else None, holdsATurnedNormal=bool(set(pts) & turned) if draw == 'head' else None))
    return dict(still=os.path.basename(still), stillSha256=sha(still), meanColour=[round(float(z), 1) for z in c], saturation=round(float((c.max() - c.min()) / c.max()), 2), lum=round(float(0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]), 1), px=n,
                pxOnATriangleThatHoldsAPaintCoordinateRowThatDiffers=sum(r['px'] for r in rows if r['holdsAPaintCoordinateRowThatDiffers']), byDrawAndTriangle=rows)
faces = []
for f in a.face:
    name, v = f.split('=', 1); st, stj, tr, trj, x0, y0, x1, y1 = v.split(','); box = (int(x0), int(y0), int(x1), int(y1)); faces.append(dict(face=name, box=list(box), standing=one(st, stj, a.standing, box), trial=one(tr, trj, a.trial, box)))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/px_in_a_box_by_triangle_on_two_stills.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says,
               files=dict(standing=dict(file=os.path.basename(a.standing), sha256=sha(a.standing)), trial=dict(file=os.path.basename(a.trial), sha256=sha(a.trial)), pointRows=int(len(Ps)), paintCoordinateRowsThatDiffer=sorted(paint), rowsMovedOver005Mm=len(moved), rowsWhoseNormalTurnedOver1Deg=len(turned)),
               faces=faces, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()]))), open(a.out, 'w'), indent=1, allow_nan=False)
print('paint coordinate rows that differ', sorted(paint))
for f in faces:
    for k in ('standing', 'trial'):
        o = f[k]; print(f['face'], k, o['meanColour'], 'sat', o['saturation'], 'px', o['px'], 'on a triangle with a differing paint row', o['pxOnATriangleThatHoldsAPaintCoordinateRowThatDiffers'])
        for r in o['byDrawAndTriangle'][:6]: print('   ', r['draw'], r['triangleRow'], r['px'], 'drawn', r['meanColourDrawn'], 'own', r['meanColourOfTheHeadsOwnPicture'], r['points'], r['parts'], r['holdsAPaintCoordinateRowThatDiffers'], r['holdsAMovedPoint'], r['holdsATurnedNormal'])

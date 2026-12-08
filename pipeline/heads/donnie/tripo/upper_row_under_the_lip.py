#!/usr/bin/env python3
"""upper_row_under_the_lip.py: a READER (B3542 (3)): in a FITTED head file (the join's mouth fit: draws head, teeth_upper, teeth_lower), how far
the upper row of teeth reaches below the upper lip's lower edge, in a face. (reads only; numpy, glbedit)

    python3 -B upper_row_under_the_lip.py NAME=FITTED.glb [...] --face 'NAME=JSON' [...] [--half 10] [--out r.json]

By parts, in the head's own frame, mm, y up, within --half mm of x 0:
  the lip      the draw head's points that at rest stand in front (z within 12 mm of the foremost point of the band) and from the lips'
               line (the node `mouth`'s y) to 14 mm above it, and that jawOpen 1 lowers by less than 15 mm (so no point of the lower lip, which it lowers 36 mm and more): the upper lip's front. Its lower edge in a face = the lowest y of those
               points in that face (the draw's own shapes at the face's weights).
  the row      the draw teeth_upper's points (its own shapes at the face's weights, where it has the shape): the lowest y (the tips) and
               the highest y, and the foremost z.
  shows        tips' y under the lip's edge: lip's edge y minus tips' y, mm (over 0: that much of the row hangs below the lip's edge; 0 or
               under: the row ends above the edge, behind the lip).
A raw head file (no node `mouth`, no draw teeth_upper) is read for the lip alone, with the lips' line at --lips-line (-90.7, the fit's own
place of the node `mouth`); the row's numbers are then NaN.
It says where the two parts stand; it judges nothing and holds no bar."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('files', nargs='+'); ap.add_argument('--face', action='append', default=[]); ap.add_argument('--half', type=float, default=10.0); ap.add_argument('--lips-line', type=float, default=-90.7); ap.add_argument('--out', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); faces = [('rest', {})] + [(s.split('=', 1)[0], json.loads(s.split('=', 1)[1])) for s in a.face]; doc = dict(tool='pipeline/heads/donnie/tripo/upper_row_under_the_lip.py', halfWidthMm=a.half, files={})
for s in a.files:
    nm, p = s.split('=', 1); assert '/references/' not in os.path.abspath(p); J, B = glbedit.load(p); mouth = next((n for n in J['nodes'] if n.get('name') == 'mouth' and 'mesh' not in n and 'translation' in n), None); ly = mouth['translation'][1] * 1000 if mouth else a.lips_line; has = any(x['name'] == 'teeth_upper' for x in J['meshes'])
    def draw(name):
        m = glbedit.read(J, B, name); t = np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == name).get('translation') or [0, 0, 0], float) * 1000
        return np.asarray(m['P'], float) * 1000 + t, (np.asarray(m['S'], float) * 1000 if len(m.get('names') or []) else np.zeros((0, len(m['P']), 3))), list(m.get('names') or [])
    Ph, Sh, nh = draw('head'); Pt, St, nt = draw('teeth_upper') if has else (np.zeros((1, 3)) * np.nan, np.zeros((0, 1, 3)), []); band = (np.abs(Ph[:, 0]) <= a.half) & (Ph[:, 1] >= ly) & (Ph[:, 1] <= ly + 14); lip = band & (Ph[:, 2] >= Ph[band][:, 2].max() - 12) & (Sh[nh.index('jawOpen')][:, 1] > -15.0); tt = (np.abs(Pt[:, 0]) <= a.half) if has else np.ones(1, bool)
    e = dict(sha256=sha(p), hasTheDrawTeethUpper=has, lipsLineYmm=round(ly, 1), pointsOfTheLipsFront=int(lip.sum()), pointsOfTheRow=int(tt.sum()), shapesOfTheRow=nt, faces={})
    for fn, f in faces:
        at = lambda P, S, n: P + sum(w * S[n.index(k)] for k, w in f.items() if k in n)
        H = at(Ph, Sh, nh)[lip]; T = at(Pt, St, nt)[tt]; edge = float(H[:, 1].min()); tips = float(T[:, 1].min())
        e['faces'][fn] = dict(weights=f, lipsEdgeYmm=round(edge, 2), lipsEdgeMovedFromRestMm=round(edge - float(Ph[lip][:, 1].min()), 2), rowsTipsYmm=round(tips, 2), rowsTopYmm=round(float(T[:, 1].max()), 2), rowsForemostZmm=round(float(T[:, 2].max()), 2), lipsForemostZmm=round(float(H[:, 2].max()), 2), rowHangsBelowTheLipsEdgeMm=round(edge - tips, 2))
        print(nm, e['sha256'][:8], fn, '| lip edge y', e['faces'][fn]['lipsEdgeYmm'], '(moved', e['faces'][fn]['lipsEdgeMovedFromRestMm'], ') | row tips y', e['faces'][fn]['rowsTipsYmm'], 'top', e['faces'][fn]['rowsTopYmm'], '| row hangs below the edge', e['faces'][fn]['rowHangsBelowTheLipsEdgeMm'], 'mm')
    doc['files'][nm] = e
def clean(o):  # a file with no draw of the upper row has no number for it: null in the file, never NaN (NaN is not JSON)
    if isinstance(o, dict): return {k: clean(v) for k, v in o.items()}
    if isinstance(o, list): return [clean(v) for v in o]
    return None if isinstance(o, float) and o != o else o
if a.out: json.dump(clean(doc), open(a.out, 'w'), indent=1, allow_nan=False)

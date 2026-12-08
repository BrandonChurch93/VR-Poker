#!/usr/bin/env python3
"""face_sweep.py: two heads drawn by seat_pair.mjs in the same faces from one camera: where their stills differ, face by face (numpy, PIL; reads only).

    python3 face_sweep.py DIR BEFORE AFTER TIER [--box x0,y0,x1,y1] [--over 8] [--report r.json]

WHY (B1484 (3), B1491 (1)): a step that leaves rows of the skin undrawn at the mouth's corner opens the skin there in every face (corner_edges.py
counts the edges). What the seat then meets through the opening is counted here in every face, not guessed.
PER FACE (DIR/BEFORE.TIER.<face>.png against DIR/AFTER.TIER.<face>.png): the px inside --box where any of red, green, blue differs by more than
--over levels; of these, how many were pale before (Y over 100), how many are the hollow's black after (red + green + blue under 30), how many are
dark after without being black (30 to 150 summed), and how many are neither (anything paler, such as skin or the room met through a gap).
"""
import argparse, glob, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('before'); ap.add_argument('after'); ap.add_argument('tier'); ap.add_argument('--box', default='0,0,1280,720'); ap.add_argument('--over', type=int, default=8); ap.add_argument('--report'); a = ap.parse_args()
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; rows = []
for f in sorted(glob.glob(os.path.join(a.dir, f'{a.before}.{a.tier}.*.png'))):
    face = os.path.basename(f)[len(a.before) + len(a.tier) + 2:-4]
    if face.endswith('.noballs'): continue
    g = os.path.join(a.dir, f'{a.after}.{a.tier}.{face}.png')
    A = np.asarray(Image.open(f).convert('RGB')).astype(int)[y0:y1, x0:x1]; B = np.asarray(Image.open(g).convert('RGB')).astype(int)[y0:y1, x0:x1]
    d = np.abs(A - B).max(2) > a.over; ys, xs = np.nonzero(d); ya = (0.2126 * A[..., 0] + 0.7152 * A[..., 1] + 0.0722 * A[..., 2])[d]; sb = B.sum(2)[d]
    rows.append(dict(face=face, pxThatDiffer=int(d.sum()), palerThanY100Before=int((ya > 100).sum()), blackAfter=int((sb < 30).sum()), darkAfter=int(((sb >= 30) & (sb < 150)).sum()), neitherAfter=int((sb >= 150).sum()),
                     box=[int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0, int(ys.max()) + y0] if d.any() else None))
rep = dict(tool='pipeline/heads/donnie/tripo/face_sweep.py', dir=a.dir, before=a.before, after=a.after, tier=a.tier, box=[x0, y0, x1, y1], overLevels=a.over, faces=len(rows),
           facesThatDiffer=sum(1 for r in rows if r['pxThatDiffer']), pxThatDiffer=sum(r['pxThatDiffer'] for r in rows), blackAfter=sum(r['blackAfter'] for r in rows), darkAfter=sum(r['darkAfter'] for r in rows), neitherAfter=sum(r['neitherAfter'] for r in rows), table=rows)
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: v for k, v in rep.items() if k != 'table'}))
for r in rows:
    if r['pxThatDiffer']: print(' ', r['face'], r['pxThatDiffer'], 'pale before', r['palerThanY100Before'], '| after: black', r['blackAfter'], 'dark', r['darkAfter'], 'neither', r['neitherAfter'], r['box'])

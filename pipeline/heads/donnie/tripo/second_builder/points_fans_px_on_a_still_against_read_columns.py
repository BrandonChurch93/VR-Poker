#!/usr/bin/env python3
"""Where a still draws the triangles that hold some points, against the px columns a row reads there. By files, no draw.

B5557 (2) (a), a sum and no build: a normal changed at a point changes the light of the triangles that hold that point and of
no other px. So a row that reads px columns can move only if a column crosses those triangles on the picture. This places the
head's points under the still's face (the shapes and weights in the still's record), lays them into the room by the head node's
world matrix in that record, and onto the picture by the record's camera (place, aim, upright angle, px; three.js's
PerspectiveCamera: the angle is the upright one, up is +y). It prints each point's px, the px box of the triangles that hold
it (its fan), and for each column of lower_lip_on_the_page.json's tier and state: its x, the rows read (the lip's rows and
the skin rows under them), and whether that run of px crosses any fan's box grown by 1 px.
What it cannot say: what the px would read after a change; whether the picture's own draw hides a fan behind another piece.

  python3 -B second_builder/points_fans_px_on_a_still_against_read_columns.py --head donnie-head.film.glb --record R.json
      --points 3068,2996 --columns lower_lip_on_the_page.json --tier film --state laugh --says WORDS --out OUT.json
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, H)
import glbio
ap = argparse.ArgumentParser()
for k in ('--head', '--record', '--points', '--columns', '--tier', '--state', '--says', '--out'): ap.add_argument(k, required=True)
a = ap.parse_args()
git = lambda *c: subprocess.run(('git', '-C', H) + c, capture_output=True, text=True).stdout.strip()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rec = json.load(open(a.record)); pts = [int(v) for v in a.points.split(',')]
J, B = glbio.load(a.head); mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
P = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
used = {}
for s, w in rec['face']['shapes'].items():
    if s in names and w: P += w * glbio.acc(J, B, pr['targets'][names.index(s)]['POSITION']).astype(float); used[s] = w
hw = [v['hangsOnWorld'] for v in rec['eyeballsInTheRoom'].values() if v['hangsOn'] == 'donnie_head'][0]; M = np.array(hw, float).reshape(4, 4).T
W = P @ M[:3, :3].T + M[:3, 3]
cam = rec['camera']; c = np.array(cam['placeM'], float); f = np.array(cam['aimM'], float) - c; f /= np.linalg.norm(f)
r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); w_, h_ = rec['px']; t = np.tan(np.radians(cam['fovDeg']) / 2)
v = W - c; z = v @ f; X = (v @ r / z / (t * w_ / h_) + 1) / 2 * w_; Y = (1 - v @ u / z / t) / 2 * h_
rows = []; boxes = []
for i in pts:
    fan = T[(T == i).any(1)]; ids = np.unique(fan); b = [float(X[ids].min()), float(Y[ids].min()), float(X[ids].max()), float(Y[ids].max())]; boxes.append(b)
    rows.append(dict(point=i, px=[round(float(X[i]), 1), round(float(Y[i]), 1)], trianglesThatHoldIt=int(len(fan)), fansBoxPx=[round(q, 1) for q in b]))
doc = json.load(open(a.columns)); st = doc['tiers'][a.tier][a.state]; cols = []
for n, cc in st['columns'].items():
    x = cc['x']; y0, y1 = cc['lowerLipY'][0], cc['lowerLipY'][1] + st['skinRows']
    hit = [p for p, b in zip(pts, boxes) if b[0] - 1 <= x <= b[2] + 1 and not (y1 < b[1] - 1 or y0 > b[3] + 1)]
    dx = min(max(b[0] - x, x - b[2], 0) for b in boxes)
    cols.append(dict(column=n, x=x, rowsReadFromTo=[y0, y1], redderThanTheSkinBy=cc['greenOverRed']['redderThanTheSkinBy'], fansItCrosses=hit, leastPxAsideOfAnyFansBox=round(float(dx), 1)))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__), says=a.says,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').splitlines() if l.strip()])),
           head=dict(file=a.head, sha256=sha(a.head)), record=dict(file=a.record, sha256=sha(a.record), pngSha256=rec.get('pngSha256'), face=rec['face']['name'], camera=cam, px=rec['px']),
           shapesLaidOnTheHead=used, columnsFrom=dict(file=a.columns, sha256=sha(a.columns), tier=a.tier, state=a.state, picture=st.get('pictureSha256'), headSha256=doc['tiers'][a.tier].get('headSha256')),
           points=rows, columns=cols, columnsThatCrossAFan=sum(1 for q in cols if q['fansItCrosses']))
json.dump(out, open(a.out, 'w'), indent=1); open(a.out, 'a').write('\n')
for q in rows: print('point %5d px %7.1f %6.1f  fan %2d triangles, box x %.1f to %.1f, y %.1f to %.1f' % (q['point'], q['px'][0], q['px'][1], q['trianglesThatHoldIt'], q['fansBoxPx'][0], q['fansBoxPx'][2], q['fansBoxPx'][1], q['fansBoxPx'][3]))
for q in cols: print('column %-15s x %4d rows %d to %d  by %.3f  crosses fans of %s  least px aside %.1f' % (q['column'], q['x'], q['rowsReadFromTo'][0], q['rowsReadFromTo'][1], q['redderThanTheSkinBy'], q['fansItCrosses'] or 'none', q['leastPxAsideOfAnyFansBox']))
print('columns that cross a fan:', out['columnsThatCrossAFan'], 'of', len(cols), '; files differing', out['checkout']['filesThatDifferFromTheCommit'])

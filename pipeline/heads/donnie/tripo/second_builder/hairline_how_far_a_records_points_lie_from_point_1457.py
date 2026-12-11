#!/usr/bin/env python3
"""hairline_how_far_a_records_points_lie_from_point_1457.py: A READ BY ARITHMETIC: how far a forecast's moved points lie from the skin point 1457
(the sideburn's foot, where the rows of the pale rim, the wedge and the dash read their boxes). NO head file.
It reads the standing rough (--in; its head draw's places, mm), a forecast's float32 record (--places), one record of the rows' still (--still-record:
the x3 still, for the camera's place, its angle, the picture's height and the middle of the eyes in the room) and the row's line-by-line record
(--rows-record: the box and the foot's line y on this file). Printed: point 1457's place; px per mm at the head in that still (focal length over
the camera's distance to the middle of the eyes); the box in mm; how far the box reaches above and below the foot's line, in px and mm; for each
moved point on 1457's side of the head: how far it lies above 1457 (mm, along the head file's up) and its distance; the least of both; how many
lie within the box's reach above the foot, and within that reach and 5 mm more.
This is arithmetic along the head file's up, as if the head stood upright in the still; the head's own tilt in the still is not in it. It is no
reading of a picture. It names no bar. No file is changed, none written but --out.

    python3 -B hairline_how_far_a_records_points_lie_from_point_1457.py --in ROUGH.glb --places RECORD.json --still-record X3.record.json --rows-record pale_rim_line_by_line_26_3.json [--out r.json]
"""
import argparse, hashlib, json, math, os, struct, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--places', required=True); ap.add_argument('--still-record', dest='still', required=True); ap.add_argument('--rows-record', dest='rows', required=True); ap.add_argument('--point', type=int, default=1457); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__)); EPS = 1e-6
CT = {5126: ('f4', 4), 5123: ('u2', 2), 5125: ('u4', 4), 5121: ('u1', 1), 5120: ('i1', 1), 5122: ('i2', 2)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
class Glb:
    def __init__(s, p):
        s.f = open(p, 'rb').read(); jl = struct.unpack('<I', s.f[12:16])[0]; s.g = json.loads(s.f[20:20 + jl]); s.b0 = 20 + jl + 8
    def acc(s, i):
        A = s.g['accessors'][i]; dt, sz = CT[A['componentType']]; n = NC[A['type']]; c = A['count']; out = np.zeros((c, n))
        if 'bufferView' in A:
            bv = s.g['bufferViews'][A['bufferView']]; o = s.b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0); st = bv.get('byteStride', 0)
            if st and st != sz * n: out = np.frombuffer(s.f, dtype='u1', count=st * c, offset=o).reshape(c, st)[:, :sz * n].copy().view(dt).reshape(c, n).astype(np.float64)
            else: out = np.frombuffer(s.f, dtype=dt, count=c * n, offset=o).reshape(c, n).astype(np.float64)
        if 'sparse' in A:
            sp = A['sparse']; bi = s.g['bufferViews'][sp['indices']['bufferView']]; dti, _ = CT[sp['indices']['componentType']]; ix = np.frombuffer(s.f, dtype=dti, count=sp['count'], offset=s.b0 + bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(np.int64)
            bw = s.g['bufferViews'][sp['values']['bufferView']]; out = out.copy(); out[ix] = np.frombuffer(s.f, dtype=dt, count=sp['count'] * n, offset=s.b0 + bw.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(sp['count'], n)
        return out
G = Glb(a.inp); head = None
for n in G.g['nodes']:
    if 'mesh' not in n: continue
    off = np.array(n.get('translation', [0, 0, 0])) * 1000.0; m = G.g['meshes'][n['mesh']]
    for q in m['primitives']:
        if m['name'] == 'head': head = G.acc(q['attributes']['POSITION']) * 1000.0 + off
R = json.load(open(a.places)); assert sha(a.inp) == R['in']['sha256'], 'the --in file is not the file the record was counted on'
ST = json.load(open(a.still)); assert ST['head']['sha256'] == sha(a.inp), 'the still is not of the --in file'; RW = json.load(open(a.rows)); box = RW['box']
cam = np.array(ST['camera']['placeM'], float); fov = ST['camera']['fovDeg']; Hh = ST['format'][1]; mid = np.array(ST['asDrawn']['stillsOfThisView'][-1]['midOfTheEyesInTheRoomM'], float)
f = (Hh / 2) / math.tan(math.radians(fov) / 2); dist = float(np.linalg.norm(mid - cam)) * 1000.0; ppm = f / dist
P = head[a.point]; out = dict(point=a.point, placeMm=[round(float(v), 1) for v in P], pxPerMmAtTheHeadInTheStill=round(ppm, 3), camerasDistanceToTheMiddleOfTheEyesMm=round(dist, 1), box=box, boxMm=[round((box[2] - box[0]) / ppm, 1), round((box[3] - box[1]) / ppm, 1)], footsLineY={}, moved=[])
for dr in ('ss', 'gl'):
    fy = RW['drawers'][dr]['file']['footsLineY']; assert RW['drawers'][dr]['file']['headSha256'] == sha(a.inp); out['footsLineY'][dr] = dict(y=fy, boxReachesAboveItPx=fy - box[1], aboveItMm=round((fy - box[1]) / ppm, 1), belowItPx=box[3] - fy, belowItMm=round((box[3] - fy) / ppm, 1))
reach = max(v['aboveItMm'] for v in out['footsLineY'].values())
for m_ in R['theMovedPointsOfTheHeadDraw']:
    p = head[m_['point']]
    if p[0] * P[0] <= 0: continue
    out['moved'].append(dict(point=m_['point'], aboveThePointMm=round(float(p[1] - P[1]), 1), distanceMm=round(float(np.linalg.norm(p - P)), 1), moveMm=round(float(np.linalg.norm(m_['moveMm'])), 3)))
out['moved'].sort(key=lambda r_: r_['aboveThePointMm']); ab = [r_['aboveThePointMm'] for r_ in out['moved']]
out['movedPointsOnThatSide'] = len(ab); out['movedPointsOnTheOtherSideOrTheMiddle'] = len(R['theMovedPointsOfTheHeadDraw']) - len(ab); out['leastAboveThePointMm'] = min(ab) if ab else None; out['leastDistanceMm'] = min(r_['distanceMm'] for r_ in out['moved']) if ab else None
out['boxReachAboveTheFootMm'] = reach; out['movedPointsWithinThatReach'] = int(sum(v <= reach for v in ab)); out['movedPointsWithinThatReachAnd5MmMore'] = int(sum(v <= reach + 5 for v in ab))
print({k: v for k, v in out.items() if k != 'moved'}); print('the 10 lowest:', out['moved'][:10])
if a.out:
    HERE = os.path.dirname(os.path.abspath(__file__)); git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/hairline_how_far_a_records_points_lie_from_point_1457.py', says=a.says,
                   checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain', '-uno').splitlines() if l.strip()])),
                   **{'in': dict(path=a.inp, sha256=sha(a.inp))}, places=dict(file=os.path.basename(a.places), sha256=sha(a.places)), stillRecord=dict(file=os.path.basename(a.still), sha256=sha(a.still), camera=ST['camera']), rowsRecord=dict(file=os.path.basename(a.rows), sha256=sha(a.rows)), **out), open(a.out, 'w'), indent=1)

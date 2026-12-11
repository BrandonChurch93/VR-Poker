#!/usr/bin/env python3
"""shape_normal_rows_over_5_degrees_in_boxes_of_rest_places_for_named_shapes.py: B6551 (4), a READER by file and by sum, no make.
Run from the folder above with PYTHONPATH=. :

    python3 -B second_builder/shape_normal_rows_over_5_degrees_in_boxes_of_rest_places_for_named_shapes.py \
        --glb HEAD.glb --tier-json HEAD.json [--shapes a,b,c] [--box NAME=x0,y0,x1,y1 ...] --out r.json

The rule is that of shape_normal_rows_over_5_degrees_by_group_and_targets_that_carry_a_normal.py (af1c8c244), word for word in
its lines: a row is a skin point (a point of the head's triangles that own texels, whose rest normal is not 0) that a shape
moves and whose surface that shape alone at weight 1 turns by over 5 degrees. NEW HERE: the rows are counted by where the
point RESTS: in all of the skin and in each --box (mm, x and y of the rest place; defaults: the lips' box and its two ends, as
my records of 3:45 PM name them). --shapes defaults to F1.33's 14 at its peak. Bytes by my sum: 14 a row (three floats and an
index of 2 bytes) and 5 a row (three signed bytes and an index of 2 bytes, my z1's kind). The JSON words of new accessors are
not summed. For a head NOT FITTED (its json says how many triangles own texels). It changes nothing, makes no head file,
judges nothing and calls nothing MET."""
import argparse, hashlib, json, os, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--tier-json', required=True); ap.add_argument('--shapes')
ap.add_argument('--box', action='append'); ap.add_argument('--out', required=True); a = ap.parse_args()
J, B = glbio.load(a.glb); size = os.path.getsize(a.glb)
mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float)
T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
own = json.load(open(a.tier_json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6; n0 = glbedit.normals(P0, TS)
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
pair = lambda b: [b + 'Left', b + 'Right']
laugh = ['jawOpen'] + pair('mouthSmile') + pair('cheekSquint') + pair('mouthLowerDown') + pair('mouthUpperUp') + pair('browOuterUp') + ['browInnerUp'] + pair('eyeBlink')
shapes = a.shapes.split(',') if a.shapes else laugh
boxes = {'the lips box': [-45, -110, 45, -70], 'the -x end': [-40, -100, -20, -78], 'the +x end': [20, -100, 40, -78]}
if a.box: boxes = {b.split('=')[0]: [float(v) for v in b.split('=')[1].split(',')] for b in a.box}
mm = P0 * 1000; inb = {k: (mm[:, 0] >= v[0]) & (mm[:, 0] <= v[2]) & (mm[:, 1] >= v[1]) & (mm[:, 1] <= v[3]) for k, v in boxes.items()}
per = {}
for s in shapes:
    d = glbio.acc(J, B, pr['targets'][names.index(s)]['POSITION']).astype(float); n1 = glbedit.normals(P0 + d, TS)
    row = skin & (np.linalg.norm(d, axis=1) > 1e-9) & (ang(n0, n1) > 5)
    per[s] = {'all of the skin': int(row.sum()), **{k: int((row & m).sum()) for k, m in inb.items()}}
tot = {k: sum(per[s][k] for s in shapes) for k in ['all of the skin'] + list(boxes)}
out = {'tool': os.path.basename(__file__), 'head': {'file': os.path.basename(a.glb), 'sha256': hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), 'bytes': size, 'underTenMillion': 10_000_000 - size, 'points': int(len(P0)), 'skinPoints': int(skin.sum())},
       'shapes': shapes, 'boxesMm': boxes, 'skinPointsThatRestInEachBox': {k: int((skin & m).sum()) for k, m in inb.items()}, 'rowsByShape': per,
       'rowsInAll': tot, 'bytesAt14ARow': {k: v * 14 for k, v in tot.items()}, 'bytesAt5ARow': {k: v * 5 for k, v in tot.items()}}
print(out['head']['sha256'][:8], size, 'B, under ten million', 10_000_000 - size, '| shapes', len(shapes), '| skin points resting in each box', out['skinPointsThatRestInEachBox'])
print('  rows', tot); print('  bytes at 14', out['bytesAt14ARow']); print('  bytes at 5', out['bytesAt5ARow'])
json.dump(out, open(a.out, 'w'), indent=1); print('wrote', a.out)

#!/usr/bin/env python3
"""rows_and_bytes_of_a_row_on_every_shape_in_a_box_by_sum_no_file_made.py (second builder; Dec 12, after B6776):
a READER BY SUM. NO head file is made, no trial; the only file written is its own record (--out). Run from the folder above:

    PYTHONPATH=. python3 -B second_builder/rows_and_bytes_of_a_row_on_every_shape_in_a_box_by_sum_no_file_made.py \\
        --head TIER.glb --json TIER.json [--box=-45,-110,45,-70] [--bar 10000000] --out r.json

A NEW FILE; no reader of mine is changed. A ROW here is what my sums by sum give a shape IN MEMORY (those lines are copied from
my each_shape_alone_at_named_weights_with_its_own_row_by_sum_no_file_made.py): a skin point the shape moves whose surface the
shape alone at weight 1 turns by over 5 degrees. For every shape of the draw `head` it counts those rows on the whole head and
in --box of rest places, and says the bytes at 14 B a row (floats: 12 of the value, 2 of the index; the first builder's count)
and at 5 B a row (signed bytes: 3 of the value, 2 of the index; STATED from my z1 record), against the file's bytes and --bar.
The JSON words of new accessors are NOT summed. It supposes no cause, judges nothing and calls nothing MET."""
import argparse, hashlib, json, os, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True); ap.add_argument('--box', default='-45,-110,45,-70')
ap.add_argument('--bar', type=int, default=10000000); ap.add_argument('--out', required=True); a = ap.parse_args()
J, B = glbio.load(a.head); mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
own = json.load(open(a.json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
n0 = glbedit.normals(P0, TS); x0, y0, x1, y1 = [float(v) for v in a.box.split(',')]; mm = P0 * 1000
inbox = (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1)
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
per = {}; tw = 0; tb = 0
for i, s in enumerate(names):
    d = glbio.acc(J, B, pr['targets'][i]['POSITION']).astype(float); ns = glbedit.normals(P0 + d, TS)
    keep = skin & (np.linalg.norm(d, axis=1) > 1e-9) & (ang(n0, ns) > 5); w = int(keep.sum()); b = int((keep & inbox).sum()); per[s] = dict(rowsOnTheWholeHead=w, rowsInTheBox=b); tw += w; tb += b
size = os.path.getsize(a.head); room = a.bar - size; vis = sum(v['rowsInTheBox'] for k, v in per.items() if k.startswith('viseme_'))
cost = lambda rows: dict(rows=rows, bytesAsFloatsAt14=rows * 14, bytesAsSignedBytesAt5=rows * 5, floatsGoUnderTheBar=bool(rows * 14 <= room), signedBytesGoUnderTheBar=bool(rows * 5 <= room))
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', head=os.path.basename(a.head), headSha256=hashlib.sha256(open(a.head, 'rb').read()).hexdigest(),
           headBytes=size, bar=a.bar, roomUnderTheBar=room, boxMm=[x0, y0, x1, y1], shapesRead=len(names), shapesWithARowInTheBox=sum(1 for v in per.values() if v['rowsInTheBox']),
           aRowOnEveryShapeOnTheWholeHead=cost(tw), aRowOnEveryShapeInTheBox=cost(tb), theVisemesInTheBox=cost(vis), notSummed='the JSON words of the new accessors', byShape=per)
json.dump(out, open(a.out, 'w'), indent=1)
print(out['headSha256'][:8], 'bytes', size, 'room', room, 'shapes', len(names), 'with a row in the box', out['shapesWithARowInTheBox'])
print('whole', json.dumps(out['aRowOnEveryShapeOnTheWholeHead'])); print('box', json.dumps(out['aRowOnEveryShapeInTheBox'])); print('visemes in box', json.dumps(out['theVisemesInTheBox']))

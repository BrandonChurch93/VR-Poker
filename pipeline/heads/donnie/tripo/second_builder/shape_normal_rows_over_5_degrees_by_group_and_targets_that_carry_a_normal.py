#!/usr/bin/env python3
"""shape_normal_rows_over_5_degrees_by_group_and_targets_that_carry_a_normal.py: B6551 (4), a READER by files, no make.
Run from the folder above with PYTHONPATH=. :

    python3 -B second_builder/shape_normal_rows_over_5_degrees_by_group_and_targets_that_carry_a_normal.py \
        --glb HEAD.glb [--tier-json HEAD.json] [--names RECORD.json] --out r.json

ALWAYS: for every draw of the file, how many targets it has and how many of them carry a NORMAL.
WITH --tier-json (a head file NOT FITTED, whose json says how many of the head's triangles own texels = the skin): BY MY SUM
what a NORMAL would add for a group of shapes: a row is a skin point a shape moves whose surface that shape alone at weight 1
turns by over 5 degrees (the rule of shape_normal_rows_and_bytes_by_my_sum.py, e99e2e6e8, which is the first builder's
normals_into_shapes.py's rule as its words say it; neither tool is run), at 14 bytes a row (12 of the value, 2 of the index).
GROUPS: laugh = F1.33's 14 shapes at its peak; smile = the mouthSmile and cheekSquint pairs; blink = the eyeBlink pair; speech =
"speechNames" of --names (a record of shapes_by_group_that_move_skin_by_the_mouth_and_the_eyes_on_a_fitted_file.py); the four
together, each shape once; all of the file. Against the file's bytes and 10,000,000. The JSON words of new accessors are not
summed. It changes nothing, judges nothing and calls nothing MET."""
import argparse, hashlib, json, os, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--tier-json'); ap.add_argument('--names'); ap.add_argument('--out', required=True)
a = ap.parse_args()
J, B = glbio.load(a.glb); size = os.path.getsize(a.glb)
out = {'tool': os.path.basename(__file__), 'head': {'file': os.path.basename(a.glb), 'sha256': hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), 'bytes': size, 'underTenMillion': 10_000_000 - size}, 'draws': []}
for m in J['meshes']:
    for k, p in enumerate(m['primitives']):
        t = p.get('targets', [])
        out['draws'].append({'mesh': m.get('name'), 'primitive': k, 'targets': len(t), 'targetsThatCarryANormal': sum('NORMAL' in x for x in t)})
print(out['head']['sha256'][:8], size, 'B; draws', len(out['draws']), '; targets', sum(d['targets'] for d in out['draws']), '; that carry a NORMAL', sum(d['targetsThatCarryANormal'] for d in out['draws']))
if a.tier_json:
    mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
    P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float)
    T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
    own = json.load(open(a.tier_json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
    skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6; n0 = glbedit.normals(P0, TS)
    ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
    def rows(s):
        d = glbio.acc(J, B, pr['targets'][names.index(s)]['POSITION']).astype(float); n1 = glbedit.normals(P0 + d, TS)
        return int((skin & (np.linalg.norm(d, axis=1) > 1e-9) & (ang(n0, n1) > 5)).sum())
    per = {s: rows(s) for s in names}
    pair = lambda b: [b + 'Left', b + 'Right']
    laugh = ['jawOpen'] + pair('mouthSmile') + pair('cheekSquint') + pair('mouthLowerDown') + pair('mouthUpperUp') + pair('browOuterUp') + ['browInnerUp'] + pair('eyeBlink')
    groups = {'laugh': laugh, 'smile': pair('mouthSmile') + pair('cheekSquint'), 'blink': pair('eyeBlink')}
    if a.names: groups['speech'] = json.load(open(a.names))['speechNames']
    four = sorted(set(sum(groups.values(), [])))
    out['skinPoints'] = int(skin.sum()); out['perShapeRowsOver5Deg'] = per; out['groups'] = {}
    for g, ss in list(groups.items()) + [('the four together', four), ('all of the file', names)]:
        have = [s for s in ss if s in names]; r = sum(per[s] for s in have)
        out['groups'][g] = {'shapes': len(ss), 'inTheFile': len(have), 'rowsOver5Deg': r, 'bytesAt14ARow': r * 14, 'underTenMillionAfter': 10_000_000 - size - r * 14}
        print('  ', g, json.dumps(out['groups'][g]))
json.dump(out, open(a.out, 'w'), indent=1); print('wrote', a.out)

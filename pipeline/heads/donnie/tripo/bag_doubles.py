#!/usr/bin/env python3
"""bag_doubles.py: named outward-wound doubles of the head's own bag are not drawn (numpy).

    python3 bag_doubles.py --glb TIER.glb --out OUT.glb --bag 8721:9163 --rows 8967,8969,.. [--report x.json]

WHY (B1838 (5), MEASURED with corner_black.py --bag on the rough head of 3a673d34, the widest speech shape from the seat, 26.3 handed to
the page's camera): beside the left mouth corner the head's own bag (the dark bag hung behind the lips on the rough tier) is the first
thing drawn on 166 px with the seen skin of the lower lip's corner 0.02 to 6.66 mm behind it: a black wedge beside the lips. The bag's
triangles are held twice, once wound each way (open_normals.py --do bag-double), because the skin's material is one-sided; the rows met
there are all of the second, outward-wound half. From inside the lips' opening the eye meets the first half's triangles; the second half
is met only from outside the bag, which at this corner means where the bag stands outside the skin.
WHAT IT DOES: each named row's three corners become its first corner, so the row has no area in any face and is not drawn. It stops unless
every named row lies in the second half of --bag A:B and one row of the first half holds the same three points (its partner wound the
other way, which stays as it was). No point, place, normal, shape, colour, texel or count changes; the rows keep their numbers.
WHAT IT DOES NOT DO: the bag still stands outside the skin there (no point moves); in a face that folds one of these partners away from
the eye inside the opening, the eye looks through that triangle as it did before the doubling.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--bag', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--report')
a = ap.parse_args(); rows = [int(v) for v in a.rows.split(',')]; b0, b1 = [int(v) for v in a.bag.split(':')]; half = (b1 - b0) // 2
before = open(a.glb, 'rb').read(); J, B = glbio.load(a.glb); mi, pr = glbio.mesh(J, B, 'head'); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3); was = {}; partners = {}
if (b1 - b0) % 2: sys.exit('the bag does not hold an even count of rows')
for r in rows:
    if not (b0 + half <= r < b1): sys.exit('row %d is not in the bag\'s second half' % r)
    pt = [q for q in range(b0, b0 + half) if sorted(T[q].tolist()) == sorted(T[r].tolist())]
    if len(pt) != 1: sys.exit('row %d has %d partners in the bag\'s first half' % (r, len(pt)))
    partners[str(r)] = pt[0]
    if len(set(T[r].tolist())) != 3: sys.exit('row %d is already without area' % r)
    was[str(r)] = T[r].tolist(); T[r] = T[r][0]
glbio.put(J, B, pr['indices'], T.reshape(-1, 1)); glbio.save(a.out, J, B); after = open(a.out, 'rb').read()
rep = dict(tool='bag_doubles.py', file=os.path.basename(a.out), sha256Before=hashlib.sha256(before).hexdigest(), bagRows=[b0, b1], rows=rows, cornersBefore=was, partnersThatStay=partners,
           bytesThatDiffer=int(sum(1 for x, y in zip(before, after) if x != y)) if len(before) == len(after) else None, pointsPlacesNormalsShapesColoursTexelsCounts='as they were', bytes=len(after), sha256=hashlib.sha256(after).hexdigest())
print(json.dumps(rep))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)

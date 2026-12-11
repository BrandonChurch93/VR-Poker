#!/usr/bin/env python3
"""disc_through_the_skin_at_one_look_beside_the_files_rest.py: a READER of one record, lid_looks_on_the_file.json. No run of
lid_looks.py, no draw, no head file read. It changes nothing, judges nothing and calls nothing MET.

    python3 -B disc_through_the_skin_at_one_look_beside_the_files_rest.py --record ../lid_looks_on_the_file.json --look up --out r.json

For each tier and ball it copies, key for key, the record's discThroughTheSkin (lid_looks.py's words: the places where the ball
shows although a plain ball of the white's own radius about the ball's middle would be hidden there by the skin) at three
readings: the file's rest (look 'rest', lidsAtRest), the look with the lids at rest, the look with the page's lids. Nothing is
summed or held to a bar; no row holds discThroughTheSkin to one."""
import argparse, hashlib, json
ap = argparse.ArgumentParser(); ap.add_argument('--record', required=True); ap.add_argument('--look', required=True); ap.add_argument('--out', required=True)
a = ap.parse_args(); raw = open(a.record, 'rb').read(); doc = json.loads(raw); each = []
for tier in ('film', 'rough'):
    L = doc['tiers'][tier]['looks']
    for ball in ('eyeball_R', 'eyeball_L'):
        each.append(dict(tier=tier, ball=ball, look=a.look, theFilesRest=L['rest']['lidsAtRest'][ball]['discThroughTheSkin'],
                         theLookWithTheLidsAtRest=L[a.look]['lidsAtRest'][ball]['discThroughTheSkin'], theLookWithThePagesLids=L[a.look]['pagesLids'][ball]['discThroughTheSkin']))
out = dict(tool='disc_through_the_skin_at_one_look_beside_the_files_rest.py', record=dict(file=a.record, sha256=hashlib.sha256(raw).hexdigest()),
           heads={t: doc['tiers'][t]['headSha256'] for t in ('film', 'rough')}, look=a.look, each=each)
json.dump(out, open(a.out, 'w'), indent=1)
for r in each:
    for k in ('theFilesRest', 'theLookWithTheLidsAtRest', 'theLookWithThePagesLids'): print(r['tier'], r['ball'], k, json.dumps(r[k])[:230])

#!/usr/bin/env python3
"""chin_rows_of_the_record_by_pose.py: a READER of one record, chin_before_the_body_on_the_page.json. No page, no draw, no head file
read. It changes nothing, judges nothing and calls nothing MET.

    python3 -B chin_rows_of_the_record_by_pose.py --record ../chin_before_the_body_on_the_page.json --out r.json

For each tier, every row of the record as it stands: the pose, the fov handed to setCamera, the head's degrees below level as the
row says them, the px of the chin's box seen, and the row's count as shapes.test.mjs takes it (countedOfTheBodysSkin where the
row holds one, else counted), with its two parts (bodyDrawnFirst; headsSkinFirstWithTheBodyLessThanLeastBehind) and the count
against every draw (counted). Then sums by tool: by face (the pose's name ends widestSpeech or laughPeak), by the pose's look
(the name before '+'; a name with no '+' is the frame's own pitch) and by fov."""
import argparse, hashlib, json
ap = argparse.ArgumentParser(); ap.add_argument('--record', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
raw = open(a.record, 'rb').read(); doc = json.loads(raw); out = dict(tool='chin_rows_of_the_record_by_pose.py', record=dict(file=a.record, sha256=hashlib.sha256(raw).hexdigest()), tiers={})
for tier in ('rough', 'film'):
    r = doc['readings'][tier]; rows = []; by = dict(face={}, look={}, fov={})
    for x in r['rows']:
        n = x['countedOfTheBodysSkin'] if x.get('countedOfTheBodysSkin') is not None else x['counted']
        face = 'laughPeak' if x['pose'].endswith('laughPeak') else 'widestSpeech'; look = x['pose'].split('+')[0] if '+' in x['pose'] else "the frame's own pitch"
        rows.append(dict(pose=x['pose'], fovDeg=x['fovDeg'], headDegBelowLevel=x['headDegBelowLevel'], pxOfTheChinsBoxSeen=x['pxOfTheChinsBoxSeen'], theRowsCount=n,
                         bodyDrawnFirst=x['bodyDrawnFirst'], headsSkinFirstWithTheBodyLessThanLeastBehind=x['headsSkinFirstWithTheBodyLessThanLeastBehind'], countedAgainstEveryDraw=x['counted']))
        for k, v in (('face', face), ('look', look), ('fov', str(x['fovDeg']))): by[k][v] = by[k].get(v, 0) + n
    out['tiers'][tier] = dict(headSha256=r['headSha256'], checkoutCommit=r['checkout'].get('commit'), leastMm=r['leastMm'], rows=rows, sumOfTheRowsCount=sum(q['theRowsCount'] for q in rows), sumBy=by)
    print(tier, r['headSha256'][:8], 'sum', out['tiers'][tier]['sumOfTheRowsCount'], by)
    for q in rows: print('   ', q['pose'], q['fovDeg'], 'deg below level', q['headDegBelowLevel'], 'box px', q['pxOfTheChinsBoxSeen'], 'count', q['theRowsCount'], '=', q['bodyDrawnFirst'], '+', q['headsSkinFirstWithTheBodyLessThanLeastBehind'], '| every draw', q['countedAgainstEveryDraw'])
json.dump(out, open(a.out, 'w'), indent=1)

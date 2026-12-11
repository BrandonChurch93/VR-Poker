#!/usr/bin/env python3
"""lower_lid_rows_at_one_look_beside_the_files_rest.py: a READER of one record, lid_looks_on_the_file.json. No run of lid_looks.py,
no draw, no head file read. It changes nothing, judges nothing and calls nothing MET.

    python3 -B lower_lid_rows_at_one_look_beside_the_files_rest.py --record ../lid_looks_on_the_file.json --look up --out r.json

For each tier and each ball, three readings side by side, each put to the row's own three lines as they stand in shapes.test.mjs
(ownStep.greatestStepMm under 0.5; fromHisPaintedLine.columnsHalfAMmOrMore empty; fromHisPaintedLine.atMostMm under 0.5):
  the file's rest (look 'rest', reading lidsAtRest: no ball turned, no shape laid);
  the look with the lids at rest (the ball turned, no shape laid);
  the look with the page's lids (the ball turned and the look's own shapes laid; the reading the row of B1971 (3) holds).
For each it writes the step, where it is, the columns at 0.5 mm or more by name, the most from his painted line and where, and
whether any of the three lines fails. It then says, for the look's columns at 0.5 mm or more with the page's lids, what the SAME
column reads at the file's rest and at the look with the lids at rest (from everyHalfMm, when the record holds that column)."""
import argparse, hashlib, json
ap = argparse.ArgumentParser(); ap.add_argument('--record', required=True); ap.add_argument('--look', required=True); ap.add_argument('--out', required=True)
a = ap.parse_args(); raw = open(a.record, 'rb').read(); doc = json.loads(raw)
def cell(x):
    s, b = x['ownStep'], x['fromHisPaintedLine']
    cols = list(b['columnsHalfAMmOrMore'])
    return dict(greatestStepMm=s['greatestStepMm'], stepAtMmFromTheBallsMiddle=s['atMmFromTheBallsMiddle'], columnsHalfAMmOrMore=cols, columnsRead=b['columnsRead'],
                atMostMmFromHisPaintedLine=b['atMostMm'], thereAtMmFromTheBallsMiddle=b['atMmFromTheBallsMiddle'],
                fails=bool(not s['greatestStepMm'] < 0.5 or len(cols) > 0 or not b['atMostMm'] < 0.5))
def at(x, col):
    e = x['fromHisPaintedLine']['everyHalfMm']   # a dict: the column's name ('-12.0' ... '+5.0' or '5.0') to mm from his painted line
    for k in (col, col.lstrip('+'), '+' + col.lstrip('+')):
        if k in e: return e[k]
    return None
each = []
for tier in ('film', 'rough'):
    L = doc['tiers'][tier]['looks']
    for ball in ('eyeball_R', 'eyeball_L'):
        rest, lr, pl = L['rest']['lidsAtRest'][ball], L[a.look]['lidsAtRest'][ball], L[a.look]['pagesLids'][ball]
        row = dict(tier=tier, ball=ball, look=a.look, theFilesRest=cell(rest), theLookWithTheLidsAtRest=cell(lr), theLookWithThePagesLids=cell(pl))
        row['theLooksColumnsAtTheOtherTwo'] = [dict(column=c, atTheFilesRest=at(rest, c), atTheLookWithTheLidsAtRest=at(lr, c), atTheLookWithThePagesLids=at(pl, c)) for c in row['theLookWithThePagesLids']['columnsHalfAMmOrMore']]
        each.append(row)
out = dict(tool='lower_lid_rows_at_one_look_beside_the_files_rest.py', record=dict(file=a.record, sha256=hashlib.sha256(raw).hexdigest()),
           heads={t: doc['tiers'][t]['headSha256'] for t in ('film', 'rough')}, look=a.look, everyHalfMmKind=type(doc['tiers']['film']['looks']['rest']['lidsAtRest']['eyeball_R']['fromHisPaintedLine'].get('everyHalfMm')).__name__, each=each)
json.dump(out, open(a.out, 'w'), indent=1)
for r in each:
    f = lambda c: (c['greatestStepMm'], c['columnsHalfAMmOrMore'], c['atMostMmFromHisPaintedLine'], 'FAILS' if c['fails'] else 'holds')
    print(r['tier'], r['ball'], '| rest', f(r['theFilesRest']), '| look, lids at rest', f(r['theLookWithTheLidsAtRest']), '| look, page lids', f(r['theLookWithThePagesLids']))
    for c in r['theLooksColumnsAtTheOtherTwo']: print('    column', c['column'], '| rest', str(c['atTheFilesRest'])[:90], '| look, lids at rest', str(c['atTheLookWithTheLidsAtRest'])[:90], '| page lids', str(c['atTheLookWithThePagesLids'])[:90])

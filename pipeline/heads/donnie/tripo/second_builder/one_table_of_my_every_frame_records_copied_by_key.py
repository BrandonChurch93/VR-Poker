#!/usr/bin/env python3
"""one_table_of_my_every_frame_records_copied_by_key.py (second builder; Dec 11, after B6729): read only; it lays nothing and reads no head.

    python3 -B one_table_of_my_every_frame_records_copied_by_key.py --row "LABEL=RECORD.json" [--row ..] --out O.json --md O.md

It copies, key by key, the counts of my every-frame off-by-point records into one table (a json and a markdown table), one row a record;
a key a record does not hold is written as "not in the record". It adds two columns by subtraction: A's sum of points over 10 less B's,
and that as a share in 100 of A's. It computes nothing else, judges nothing and calls nothing MET."""
import argparse, json
ap = argparse.ArgumentParser(); ap.add_argument('--row', action='append', required=True); ap.add_argument('--out', required=True); ap.add_argument('--md', required=True); g = ap.parse_args()
KEYS = (('framesThatMoveTheBox', 'frames that move the box'), ('framesWhereBReadsFewerOver10ThanA', 'frames B fewer over 10'), ('framesWhereTheTwoCountsOver10AreEqual', 'frames the same'),
        ('framesWhereBReadsMoreOver10ThanA', 'frames B more over 10'), ('framesWith1OrMorePointsFurtherOffOnBByOver10Deg', 'frames 1+ further off on B'), ('framesWith15OrMore', 'frames 15+'),
        ('framesWith50OrMore', 'frames 50+'), ('framesWith80OrMore', 'frames 80+'), ('greatestFurtherOffOnBByOver10DegInAFrame', 'most in a frame'), ('filesWithAFrameOf15OrMore', 'files with a 15+ frame'),
        ('framesWithAPointOver90OnA', 'frames a point over 90 on A'), ('framesWithAPointOver90OnB', 'frames a point over 90 on B'), ('sumOfOver10OnAOverTheFrames', 'sum over 10 on A'),
        ('sumOfOver10OnBOverTheFrames', 'sum over 10 on B'))
rows = []
for spec in g.row:
    label, path = spec.split('=', 1); r = json.load(open(path)); row = dict(label=label, record=path)
    for k, _ in KEYS: row[k] = r.get(k, 'not in the record')
    a, b = row['sumOfOver10OnAOverTheFrames'], row['sumOfOver10OnBOverTheFrames']
    if isinstance(a, int) and isinstance(b, int): row['sumOnALessSumOnB'] = a - b; row['thatIn100OfSumOnA'] = round(100 * (a - b) / a, 1)
    else: row['sumOnALessSumOnB'] = row['thatIn100OfSumOnA'] = 'not in the record'
    rows.append(row)
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/one_table_of_my_every_frame_records_copied_by_key.py', rows=rows), open(g.out, 'w'), indent=1)
cols = [('label', 'B is')] + list(KEYS) + [('sumOnALessSumOnB', 'A less B'), ('thatIn100OfSumOnA', 'in 100 of A')]
fmt = lambda v: format(v, ',') if isinstance(v, int) else str(v)
with open(g.md, 'w') as f:
    f.write('| ' + ' | '.join(c[1] for c in cols) + ' |\n|' + '---|' * len(cols) + '\n')
    for r in rows: f.write('| ' + ' | '.join(fmt(r[c[0]]) for c in cols) + ' |\n')
    f.write('\nRecords, row by row:\n\n'); [f.write('- %s: `%s`\n' % (r['label'], r['record'])) for r in rows]
print('rows', len(rows))

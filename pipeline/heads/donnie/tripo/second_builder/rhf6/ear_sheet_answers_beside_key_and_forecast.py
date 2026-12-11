#!/usr/bin/env python3
"""ear_sheet_answers_beside_key_and_forecast.py: a READER of answers (second builder; B6157 (3) to (5)). It reads no head file
and no picture, changes nothing, names nothing and places nothing.

    python3 -B ear_sheet_answers_beside_key_and_forecast.py --answers ANSWERS.json --key KEY.json [--out r.json]

THIS FILE HOLDS NO LINE OF THE KEY. Which cell holds which file, which row is the one picture twice, which is a row again and
which has its sides changed are read from KEY.json at run time; KEY.json is given by path and is in no pushed file until the
clerk has written that both readers have ended (B6157 (4)). Run it only after that.

ANSWERS.json is the builder's transcription of what the clerk sends, row by row, nothing added:
  {"readers": [{"name": "...", "rows": {"1": {"q1": "yes" | "no" | null, "boxes": [[x0, x1, y0, y1], ...],
     "q2": {"A": [x, y], "B": [x, y]}, "q3": {"A": [y, x], "B": [y, x]}, "q4": {"A": w, "B": w}, "q5": w}, ...}}, ...]}
A value a reader did not give is null or left out and is printed as "unread".

It lays beside each row: the forecast pushed BEFORE the sheet went (rhf6/EAR_SHEET_FORECAST_BEFORE_IT_GOES.md at ee66239fc),
copied here by pair, and says HELD, MISSED or UNREAD by the answers alone:
  Q1 at 26.3, 1 to 1: every reader "no".   Q1 at 13.3, 1 to 1: at least one "yes" with a box that overlaps the measured box.
  Q1 at 13.3, every px 3 by 3: every reader "yes", each with a box that overlaps.   Q2, Q3, Q4: the two cells' numbers
  within 1 px of each other (3 px on the 3 by 3 row), in every number a reader gave.
The row with one picture twice: forecast "no". A row that stands twice (again, or with its sides changed): the reader's Q1
the same both times. A reader who answers otherwise there is said so, and each count is printed a second time without him.
The closing line worded in the forecast: if on every 1 to 1 row of a real pair both readers answer Q1 "no", B3311 closes it.
"""
import json, sys
a = sys.argv[1:]; g = lambda k: a[a.index(k) + 1] if k in a else None
ans = json.load(open(g('--answers'))); key = json.load(open(g('--key'))); out = g('--out')
# the measured boxes in the cell's own px, x0, x1, y0, y1, as written in the forecast file (by pair, in no order of the sheet)
BOX = {('rest', 'gl', '26.3', 1): (85, 115, 31, 104), ('rest', 'ss', '26.3', 1): (84, 115, 31, 115), ('widest', 'gl', '26.3', 1): (80, 113, 32, 119),
       ('widest', 'ss', '26.3', 1): (80, 114, 32, 119), ('rest', 'gl', '13.3', 1): (120, 183, 43, 212), ('rest', 'ss', '13.3', 1): (120, 183, 43, 211),
       ('widest', 'gl', '13.3', 1): (112, 180, 45, 219), ('widest', 'ss', '13.3', 1): (112, 180, 46, 220), ('rest', 'gl', '13.3', 3): (60, 251, 9, 518)}
def pair(says): return ('widest' if 'the widest speech' in says else 'rest', 'ss' if 'the handed drawer' in says else 'gl', '26.3' if 'setCamera 26.3' in says else '13.3', 3 if '3 by 3' in says else 1)
def overlaps(b, m): return b is not None and len(b) == 4 and b[0] <= m[1] and b[1] >= m[0] and b[2] <= m[3] and b[3] >= m[2]
readers = ans['readers']; names = [r['name'] for r in readers]; rows = key['rows']; byRow = {r['row']: r for r in rows}
def q(rd, row): return (rd.get('rows') or {}).get(str(row)) or {}
def q1(rd, row): v = q(rd, row).get('q1'); return v.lower() if isinstance(v, str) else None
# readers who answer the one picture twice "yes", or a row that stands twice unlike
said = {n: [] for n in names}
for rd in readers:
    for r in rows:
        if r['null'] and q1(rd, r['row']) == 'yes': said[rd['name']].append('row %d (one picture twice) answered yes' % r['row'])
        if (r['again'] or r['turned']) and None not in (q1(rd, r['row']), q1(rd, r['ofRowInTheSheet'])) and q1(rd, r['row']) != q1(rd, r['ofRowInTheSheet']):
            said[rd['name']].append('rows %d and %d (one pair twice) answered unlike' % (r['ofRowInTheSheet'], r['row']))
def near(rd, row, tol):
    """Q2, Q3, Q4: every number given, A beside B; returns (given, greatest difference, within)"""
    d = []; x = q(rd, row)
    for k in ('q2', 'q3'):
        v = x.get(k) or {}; A, B = v.get('A'), v.get('B')
        if A and B: d += [abs(A[i] - B[i]) for i in (0, 1) if A[i] is not None and B[i] is not None]
    v = x.get('q4') or {}
    if v.get('A') is not None and v.get('B') is not None: d.append(abs(v['A'] - v['B']))
    return (len(d), max(d) if d else None, (max(d) <= tol) if d else None)
def read(rds):
    res = []; realNo = realRows = 0
    for r in rows:
        p = pair(r['says']); m = BOX[p]; tol = 3 if p[3] == 3 else 1; a1 = [q1(rd, r['row']) for rd in rds]
        ov = [any(overlaps(b, m) for b in (q(rd, r['row']).get('boxes') or [])) for rd in rds]
        if None in a1 or not rds: h1 = 'UNREAD'
        elif r['null']: h1 = 'HELD' if all(v == 'no' for v in a1) else 'MISSED'
        elif p[3] == 3: h1 = 'HELD' if all(a1[i] == 'yes' and ov[i] for i in range(len(rds))) else 'MISSED'
        elif p[2] == '26.3': h1 = 'HELD' if all(v == 'no' for v in a1) else 'MISSED'
        else: h1 = 'HELD' if any(a1[i] == 'yes' and ov[i] for i in range(len(rds))) else 'MISSED'
        nr = [near(rd, r['row'], tol) for rd in rds]; given = sum(x[0] for x in nr)
        h2 = 'UNREAD' if given == 0 else ('HELD' if all(x[2] for x in nr if x[0]) else 'MISSED')
        if not r['null'] and p[3] == 1: realRows += 1; realNo += (None not in a1 and bool(rds) and all(v == 'no' for v in a1))
        res.append(dict(row=r['row'], draws=r['says'], onePictureTwice=r['null'], standsTwiceWithRow=r.get('ofRowInTheSheet'), sidesChanged=r['turned'],
                        cellsLeftToRight=[c['kind'] for c in r['cellsFromLeftToRightAfterTheLeftPicture']], measuredBoxInCellPx=None if r['null'] else list(m),
                        q1=dict(zip([rd['name'] for rd in rds], a1)), q1YesWithABoxThatOverlaps=dict(zip([rd['name'] for rd in rds], ov)), q1Forecast=h1,
                        q2q3q4=dict(numbersGiven=given, greatestDifferenceAToBPx=max([x[1] for x in nr if x[0]], default=None), withinPx=tol, forecast=h2)))
    return dict(readers=[rd['name'] for rd in rds], rows=res, q1=dict((k, sum(x['q1Forecast'] == k for x in res)) for k in ('HELD', 'MISSED', 'UNREAD')),
                q2q3q4=dict((k, sum(x['q2q3q4']['forecast'] == k for x in res)) for k in ('HELD', 'MISSED', 'UNREAD')),
                theClosingLine=dict(oneToOneRowsOfARealPair=realRows, ofThemEveryReaderAnsweredNo=realNo, readsAsWorded=bool(rds) and len(rds) >= 2 and realNo == realRows))
def show(t, R):
    print(t, R['readers'])
    for x in R['rows']:
        print('  row %2d %-62s %s | Q1 %s box overlaps %s %s | Q2 to Q4 %s given, greatest %s px (within %d) %s' % (x['row'], x['draws'][6:68], '/'.join(x['cellsLeftToRight']),
              ['unread' if v is None else v for v in x['q1'].values()], ['yes' if v else 'no' for v in x['q1YesWithABoxThatOverlaps'].values()], x['q1Forecast'],
              x['q2q3q4']['numbersGiven'], x['q2q3q4']['greatestDifferenceAToBPx'], x['q2q3q4']['withinPx'], x['q2q3q4']['forecast']))
    print('  Q1 forecast:', R['q1'], '| Q2 to Q4 forecast:', R['q2q3q4']); c = R['theClosingLine']
    print('  the closing line: 1 to 1 rows of a real pair %d; every reader "no" on %d; reads as worded: %s' % (c['oneToOneRowsOfARealPair'], c['ofThemEveryReaderAnsweredNo'], 'yes' if c['readsAsWorded'] else 'no'))
if ans.get('madeUp'): print('THESE ANSWERS ARE MADE UP TO TRY THE READER; no reader gave them')
allR = read(readers); show('all readers', allR)
for n in names: print('  said of %s: %s' % (n, said[n] or 'nothing'))
kept = [rd for rd in readers if not said[rd['name']]]; keptR = read(kept) if len(kept) != len(readers) else None
if keptR: show('without the readers said of above', keptR)
if out: json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/ear_sheet_answers_beside_key_and_forecast.py', says='the two readers answers beside the key and the forecast pushed before the sheet went; names nothing, places nothing', madeUp=bool(ans.get('madeUp')), sheetSha256=key.get('sheetSha256'), allReaders=allR, saidOfAReader=said, withoutTheReadersSaidOf=keptR), open(out, 'w'), indent=1)

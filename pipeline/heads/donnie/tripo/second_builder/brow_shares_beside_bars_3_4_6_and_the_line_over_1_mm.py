#!/usr/bin/env python3
"""brow_shares_beside_bars_3_4_6_and_the_line_over_1_mm.py: a READER of reports (second builder; B6162 (5)). It reads no head
file, changes nothing and builds nothing.

    python3 -B brow_shares_beside_bars_3_4_6_and_the_line_over_1_mm.py REPORT.json [REPORT.json ...] [--out r.json]

For each rule of each report of the brow arithmetic tools (counts in memory on the standing rough) it lays side by side, each
with its numbers (his left, his right):
  bar 3  cells where his front stands before the rough's by over 3 mm: not more than 790 and 448;
  bar 4  points moved outside the boxes 0 and the greatest move not over 3.00 mm (the counts of triangles, points, draws and
         bytes are a file's and are not read here);
  bar 6  by its counted lines alone: seat 26.3 his nearer by over 3 mm fewer than 986 and 603 px; the rough nearer by over
         3 mm 0 and 0 at 26.3 and at 13.3 (its px over 8 need a still and are not read here);
  the line over 1 mm (worded at 8dc3a612c, the lead's to make a bar): seat px over 1 mm from his file either way not more
         than the same report's "standing" reads, at 26.3 and at 13.3, each brow alone (four cells).
MET or NOT MET is said per bar by these numbers alone; "all four" is MET when each of the four is. The bars' numbers are
written here as b5 words them; the line's numbers are read from each report's own "standing".
"""
import json, sys
args = sys.argv[1:]; out = None
if '--out' in args: i = args.index('--out'); out = args[i + 1]; args = args[:i] + args[i + 2:]
L, R = 'browHisLeft', 'browHisRight'; BAR3 = (790, 448); BAR4MM = 3.00; BAR6 = (986, 603); res = {}
def seat(v):
    o = {}
    for k, sv in v['fromTheSeatPx'].items(): o[k.split(' at ')[-1]] = sv
    return o
def w(ok): return 'MET' if ok else 'NOT MET'
for p in args:
    d = json.load(open(p)); rules = d['rules']; st = seat(rules['standing']); res[p.split('/')[-1]] = rr = dict(capMm=d.get('capMm'), rules={})
    line = {a: tuple(st[a][b]['hisNearerOver1mm'] + st[a][b]['oursNearerOver1mm'] for b in (L, R)) for a in ('26.3', '13.3')}
    rr['theLineOver1mmNotMoreThan'] = {a: list(line[a]) for a in line}
    print(p.split('/')[-1][:110]); print('  cap %s mm; the line over 1 mm: 26.3 not more than %d, %d; 13.3 not more than %d, %d' % ((d.get('capMm'),) + line['26.3'] + line['13.3']))
    for nm, v in rules.items():
        if nm == 'standing': continue
        fc = v['fromTheFrontCells']; s = seat(v)
        b3 = tuple(fc[b]['hisBeforeOursOver3mm'] for b in (L, R)); ok3 = all(b3[i] <= BAR3[i] for i in (0, 1))
        outside = v['pointsMovedOutsideTheBrowsBoxes']; great = v['greatestMoveMm']; ok4 = outside == 0 and great <= BAR4MM
        h263 = tuple(s['26.3'][b]['hisNearerOver3mm'] for b in (L, R)); o3 = {a: tuple(s[a][b]['oursNearerOver3mm'] for b in (L, R)) for a in ('26.3', '13.3')}
        ok6 = all(h263[i] < BAR6[i] for i in (0, 1)) and all(x == 0 for a in o3 for x in o3[a])
        e1 = {a: tuple(s[a][b]['hisNearerOver1mm'] + s[a][b]['oursNearerOver1mm'] for b in (L, R)) for a in ('26.3', '13.3')}
        cells = {a + (' his left', ' his right')[i]: dict(reads=e1[a][i], notMoreThan=line[a][i], reads_=w(e1[a][i] <= line[a][i])) for a in ('26.3', '13.3') for i in (0, 1)}
        okL = all(c['reads_'] == 'MET' for c in cells.values()); nMet = sum(c['reads_'] == 'MET' for c in cells.values())
        rr['rules'][nm] = dict(bar3=dict(cells=list(b3), notMoreThan=list(BAR3), reads=w(ok3)),
                               bar4=dict(pointsMovedOutsideTheBoxes=outside, greatestMoveMm=great, notOverMm=BAR4MM, reads=w(ok4)),
                               bar6ByItsCountedLines=dict(seat263HisNearerOver3=list(h263), fewerThan=list(BAR6), oursNearerOver3={a: list(o3[a]) for a in o3}, reads=w(ok6)),
                               theLineOver1mm=dict(cells=cells, cellsMetOfFour=nMet, reads=w(okL)), allFour=w(ok3 and ok4 and ok6 and okL))
        print('  %-10s bar 3 %d, %d %s | bar 4 %d; %s mm %s | bar 6 %d, %d; ours %d, %d; %d, %d %s | line 26.3 %d, %d; 13.3 %d, %d (%d of 4) %s | all four %s' % (
            nm, b3[0], b3[1], w(ok3), outside, great, w(ok4), h263[0], h263[1], o3['26.3'][0], o3['26.3'][1], o3['13.3'][0], o3['13.3'][1], w(ok6),
            e1['26.3'][0], e1['26.3'][1], e1['13.3'][0], e1['13.3'][1], nMet, w(okL), w(ok3 and ok4 and ok6 and okL)))
    rr['rulesThatMeetAllFour'] = [nm for nm, x in rr['rules'].items() if x['allFour'] == 'MET']
    print('  rules that meet all four: %d %s' % (len(rr['rulesThatMeetAllFour']), rr['rulesThatMeetAllFour']))
if out: json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/brow_shares_beside_bars_3_4_6_and_the_line_over_1_mm.py', says='counts in memory on the standing rough laid beside bars 3, 4, 6 (its counted lines) and the line over 1 mm; a reader of reports; nothing built', reports=res), open(out, 'w'), indent=1)

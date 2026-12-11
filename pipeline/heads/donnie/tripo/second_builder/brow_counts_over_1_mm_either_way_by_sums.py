#!/usr/bin/env python3
"""brow_counts_over_1_mm_either_way_by_sums.py: a READER of reports (second builder; B6157 (6)). It changes nothing and judges nothing.

    python3 -B brow_counts_over_1_mm_either_way_by_sums.py REPORT.json [REPORT.json ...] [--out r.json]

The brow arithmetic tools count, per rule and per brow, the front cells and the seat's px where his file stands before ours by
over 1 mm and over 3 mm, and where ours stands before his by over 1 mm and over 3 mm. Their bars read the over 3 mm counts alone.
This reader ADDS, for each rule of each report: the cells and the px that stand over 1 mm from his EITHER WAY (his before ours
plus ours before his) and the same over 3 mm, and each sum's difference from the same report's "standing". Sums alone, of the
tools' own numbers; it reads no head file. A sum over 1 mm either way that grows says: more of the brow stands over 1 mm from his
file than before, though fewer stand over 3 mm.
"""
import json, sys
args = sys.argv[1:]; out = None
if '--out' in args: i = args.index('--out'); out = args[i + 1]; args = args[:i] + args[i + 2:]
L, R = 'browHisLeft', 'browHisRight'; res = {}
def sums(v):
    fc = v['fromTheFrontCells']; o = {'cells': {b: dict(over1EitherWay=fc[b]['hisBeforeOursOver1mm'] + fc[b]['oursBeforeHisOver1mm'], over3EitherWay=fc[b]['hisBeforeOursOver3mm'] + fc[b]['oursBeforeHisOver3mm']) for b in (L, R)}}
    for k, sv in v['fromTheSeatPx'].items(): o['seat ' + k.split(' at ')[-1]] = {b: dict(over1EitherWay=sv[b]['hisNearerOver1mm'] + sv[b]['oursNearerOver1mm'], hisNearerOver1=sv[b]['hisNearerOver1mm'], oursNearerOver1=sv[b]['oursNearerOver1mm'], over3EitherWay=sv[b]['hisNearerOver3mm'] + sv[b]['oursNearerOver3mm']) for b in (L, R)}
    return o
for p in args:
    rules = json.load(open(p))['rules']; base = sums(rules['standing']); res[p.split('/')[-1]] = rr = {}
    for nm, v in rules.items():
        s = sums(v); rr[nm] = s; grew = 0; cellsN = 0
        for where in s:
            for b in (L, R): s[where][b]['over1EitherWayLessStanding'] = s[where][b]['over1EitherWay'] - base[where][b]['over1EitherWay']; cellsN += 1; grew += s[where][b]['over1EitherWayLessStanding'] > 0
        s['countsOfSixWhoseOver1EitherWayGrew'] = grew
        print(nm.ljust(32), ' | '.join('%s L %d (%+d) R %d (%+d)' % (w, s[w][L]['over1EitherWay'], s[w][L]['over1EitherWayLessStanding'], s[w][R]['over1EitherWay'], s[w][R]['over1EitherWayLessStanding']) for w in s if w != 'countsOfSixWhoseOver1EitherWayGrew'), '| grew in', grew, 'of', cellsN)
if out: json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/brow_counts_over_1_mm_either_way_by_sums.py', says='over 1 mm from his either way: cells and seat px, per rule, and the difference from standing; sums of the tools numbers', reports=res), open(out, 'w'), indent=1)

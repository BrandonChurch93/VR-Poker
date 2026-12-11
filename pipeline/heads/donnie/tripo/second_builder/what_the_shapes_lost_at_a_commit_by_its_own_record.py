#!/usr/bin/env python3
"""what_the_shapes_lost_at_a_commit_by_its_own_record.py: a READER of one key of one committed json, read out of git. No head file
read, no make. It changes nothing, judges nothing and calls nothing MET.

    python3 -B what_the_shapes_lost_at_a_commit_by_its_own_record.py --commit 9e58ce90f --out r.json   (run at the repo's root)

Reads pipeline/heads/donnie/tripo/donnie-head.rough.json as it stood at --commit (git show) and its key shapesPositionsAlone
(targets_no_normals.py's report): the in and out files as the record names them, the shapes that carried a NORMAL entry before and
after, mostApartFromTheFileRead as it stands, and from lostByShape, by tool: how many shapes had 1 point or more with a normal
addition; the sum of those points; the five shapes with the most points, each with its largestTurnDeg and meanTurnOfThosePointsDeg;
the largest largestTurnDeg among shapes with 1 point or more, and its shape; how many shapes with 0 points say a largestTurnDeg
over 0 (a number the record gives for them; this reader does not say what it means)."""
import argparse, json, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('--commit', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
P = 'pipeline/heads/donnie/tripo/donnie-head.rough.json'
full = subprocess.check_output(['git', 'rev-parse', a.commit]).decode().strip()
r = json.loads(subprocess.check_output(['git', 'show', f'{full}:{P}']))['shapesPositionsAlone']; L = r['lostByShape']
has = {k: v for k, v in L.items() if v['pointsWithANormalAddition'] > 0}
top = sorted(has.items(), key=lambda kv: -kv[1]['pointsWithANormalAddition'])[:5]
big = max(has.items(), key=lambda kv: kv[1]['largestTurnDeg'])
out = dict(tool='what_the_shapes_lost_at_a_commit_by_its_own_record.py', commit=full, file=P, key='shapesPositionsAlone', recordsTool=r['tool'],
           **{k: r[k] for k in ('in', 'out', 'shapes', 'shapesThatCarriedANormalEntry', 'shapesThatCarryOneAfter', 'mostApartFromTheFileRead')},
           shapesWithAPointOrMore=len(has), shapesWithNone=len(L) - len(has), pointsWithANormalAdditionInAll=sum(v['pointsWithANormalAddition'] for v in L.values()),
           theFiveWithTheMostPoints=[dict(shape=k, **v) for k, v in top], theLargestTurnAmongShapesWithAPoint=dict(shape=big[0], **big[1]),
           shapesWithNoPointThatSayATurnOver0=sum(1 for v in L.values() if v['pointsWithANormalAddition'] == 0 and v['largestTurnDeg'] > 0))
json.dump(out, open(a.out, 'w'), indent=1)
print({k: v for k, v in out.items() if k not in ('tool', 'theFiveWithTheMostPoints', 'mostApartFromTheFileRead', 'in', 'out')})
for t in out['theFiveWithTheMostPoints']: print('  ', t)

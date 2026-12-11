#!/usr/bin/env python3
"""records_of_a_copy_beside_the_folders.py (second builder, Dec 10): a read by files, no draw.

For each named json record that lies both in a private copy of the folder and in the folder itself, walk
both and say, leaf by leaf, where they part: how many leaves are numbers in both and differ, the greatest
difference and its path, how many leaves are words in both and differ, how many paths stand in one alone.
Leaves under a key named in --apart (the checkout's own words, hashes, names, times) are counted apart and
not among the values. It judges nothing and changes nothing; it writes valid JSON.
"""
import argparse, json, os, sys
ap = argparse.ArgumentParser(); ap.add_argument('--copy', required=True); ap.add_argument('--folder', required=True); ap.add_argument('--names', required=True)
ap.add_argument('--apart', default='checkout,sha256,file,glb,name,when,at,says,still,stills,record,commit,tool,toolSha256,in,out,made,report,fitReport,raw,fitted,path,from,jobs,drawnFrom,picture,trace,json')
ap.add_argument('--report', default=''); a = ap.parse_args()
APART = set(a.apart.split(','))
def walk(o, path, apart, out):
    if isinstance(o, dict):
        for k, v in o.items(): walk(v, path + '/' + str(k), apart or (k in APART), out)
    elif isinstance(o, list):
        for i, v in enumerate(o): walk(v, path + '/' + str(i), apart, out)
    else: out[path] = (o, apart)
rep = {'tool': 'pipeline/heads/donnie/tripo/second_builder/records_of_a_copy_beside_the_folders.py', 'copy': a.copy, 'folder': a.folder, 'keysCountedApart': sorted(APART), 'records': {}}
for n in a.names.split(','):
    fc, ff = os.path.join(a.copy, n), os.path.join(a.folder, n)
    if not (os.path.exists(fc) and os.path.exists(ff)): rep['records'][n] = {'there': [os.path.exists(fc), os.path.exists(ff)]}; continue
    A, B = {}, {}; walk(json.load(open(fc)), '', False, A); walk(json.load(open(ff)), '', False, B)
    both = [p for p in A if p in B]; num = []; words = []; apart = 0
    for p in both:
        (x, ax), (y, ay) = A[p], B[p]
        if x == y: continue
        if ax or ay: apart += 1; continue
        if isinstance(x, (int, float)) and isinstance(y, (int, float)) and not isinstance(x, bool) and not isinstance(y, bool): num.append((abs(x - y), p, x, y))
        else: words.append((p, str(x)[:60], str(y)[:60]))
    num.sort(reverse=True)
    files = [v[0] for p, v in A.items() if p.endswith('/filesThatDifferFromTheCommit')]
    rep['records'][n] = {'leavesInBoth': len(both), 'inTheCopyAlone': len([p for p in A if p not in B]), 'inTheFolderAlone': len([p for p in B if p not in A]),
        'valuesThatAreNumbersAndDiffer': len(num), 'theGreatestSix': [{'path': p, 'copy': x, 'folder': y} for _, p, x, y in num[:6]],
        'valuesThatAreWordsAndDiffer': len(words), 'theFirstFour': [{'path': p, 'copy': x, 'folder': y} for p, x, y in words[:4]],
        'leavesDifferingUnderTheKeysCountedApart': apart, 'filesThatDifferFromTheCommitInTheCopysRecord': files}
s = json.dumps(rep, indent=1)
if a.report: open(a.report, 'w').write(s + '\n')
for n, r in rep['records'].items(): print(n, {k: v for k, v in r.items() if k not in ('theGreatestSix', 'theFirstFour')})

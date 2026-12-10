#!/usr/bin/env python3
"""suite_rows_two_files_by_name.py --a NAME=ROWS.json --b NAME=ROWS.json --says WORDS --out O.json [--keep N]
A read by files: two rows files of suite_rows.py (the same suite on two folders), row by row BY NAME. Each row stands in one of
three states in each file: pass, red by value (failedByValue), red with no reading of this file (failedWithNoReadingOfThisFile).
Said: the count of every pair of states; the rows whose state differs, by name with both files' words; and the rows red by
value in both whose words differ once the folder's own path, a fitted file's name and every "expected N to be +0" count of a
record are set aside
(so two copies that say the same thing of two folders are not counted as differing). It judges nothing."""
import argparse, json, os, re, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--says', required=True); ap.add_argument('--out', required=True); ap.add_argument('--keep', type=int, default=400); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(('git', '-C', H) + c, capture_output=True, text=True).stdout.strip()
def read(p):
    d = json.load(open(p)); st = {}
    for r in d['failedByValue']: st.setdefault(key(r['name']), []).append(('red by value', r['says'], r['name']))
    for r in d['failedWithNoReadingOfThisFile']: st.setdefault(key(r['name']), []).append(('red, no reading', r['says'], r['name']))
    for n in d['passedRows']: st.setdefault(key(n if isinstance(n, str) else n['name']), []).append(('pass', '', n if isinstance(n, str) else n['name']))
    return d, st
key = lambda n: re.sub(r'/dev/shm/x/fold\.[A-Za-z0-9]+|/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo', 'FOLDER', n)
plain = lambda s: re.sub(r'fitted file [0-9a-f]{8}', 'fitted file X', re.sub(r'expected \d+ to be \+0', 'expected N to be +0', key(s)))
an, apath = a.a.split('=', 1); bn, bpath = a.b.split('=', 1); da, A = read(apath); db, B = read(bpath)
pairs = {}; differ = []; words = []; onlyA = [k for k in A if k not in B]; onlyB = [k for k in B if k not in A]
for k in A:
    if k not in B: continue
    for i, x in enumerate(A[k]):
        y = B[k][i] if i < len(B[k]) else None
        if y is None: continue
        pairs[x[0] + ' | ' + y[0]] = pairs.get(x[0] + ' | ' + y[0], 0) + 1
        if x[0] != y[0]: differ.append({'name': x[2][:400], an: x[0], bn: y[0], an + 'Says': x[1][:300], bn + 'Says': y[1][:300]})
        elif x[0] == 'red by value' and plain(x[1]) != plain(y[1]): words.append({'name': x[2][:400], an + 'Says': x[1][:400], bn + 'Says': y[1][:400]})
out = {'tool': 'suite_rows_two_files_by_name.py', 'says': a.says, 'checkout': {'commit': git('rev-parse', 'HEAD'), 'filesThatDifferFromTheCommit': len([l for l in git('status', '--porcelain').splitlines() if l.strip()])},
       'a': {an: apath, 'rows': da['rows'], 'failed': da['failed']}, 'b': {bn: bpath, 'rows': db['rows'], 'failed': db['failed']}, 'statesAThenB': pairs, 'namesInAAlone': len(onlyA), 'namesInBAlone': len(onlyB),
       'rowsWhoseStateDiffers': len(differ), 'rowsRedByValueInBothWhoseWordsDiffer': len(words), 'stateDiffers': differ[:a.keep], 'wordsDiffer': words[:a.keep]}
json.dump(out, open(a.out, 'w'), indent=1)
print(an, da['rows'], 'rows', da['failed'], 'red;', bn, db['rows'], 'rows', db['failed'], 'red; names in a alone', len(onlyA), 'in b alone', len(onlyB)); print('states a | b:', json.dumps(pairs))
print('state differs:', len(differ)); [print('  -', x['name'][:170], '|', x[an], '->', x[bn]) for x in differ[:30]]
print('red by value in both, words differ:', len(words)); [print('  -', x['name'][:150], '\n      ', an, x[an + 'Says'][:150], '\n      ', bn, x[bn + 'Says'][:150]) for x in words[:30]]

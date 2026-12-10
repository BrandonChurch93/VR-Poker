#!/usr/bin/env python3
"""suite_rows_every_red_value_two_folders_by_name.py: a READER of two prints of
suite_rows_every_red_value_of_each_row_with_its_source_line.py (one of a trial's copy, one of the base line's), row by row by name.
It changes nothing and judges nothing.

    python3 -B second_builder/suite_rows_every_red_value_two_folders_by_name.py --a NAME=A.json --b NAME=B.json [--says TEXT] --out O.json

WHY: suite_rows_two_files_by_name.py (mine) compared each row's FIRST red line and took every `expected N to be +0` for a count of
files that differ from a commit, so it wrote such lines as the same words whatever N was. Many rows count px against a bar of 0 in
those very words. So a px count that differed between a trial and the base line was not said (trial u1, mailed 12:11 AM, Dec 10).
HOW A LINE IS CLASSED, by the text of the test file's line that made it (never by the message):
    files count   the source line holds `filesThatDifferFromTheCommit`
    which file    the message compares two sha256 or says `no reading of`, `no still of`, `is not of this head file`, `ENOENT`
    value         every other line
ROWS are paired by name with the folder's path and a head's sha256 in the name masked. Within a row, lines are paired by their
source line's number and their order under it. WRITTEN: for each row with a VALUE line that stands in one print alone, or in both
with other words: the row's name, the source line and both sayings; counts of those rows; and the same for `files count` and
`which file` lines as counts alone.
WHAT IT CANNOT SAY: which of two differing values is nearer its bar (the source line is written beside them for that), or whether
anyone sees the difference.
"""
import argparse, hashlib, json, os, re, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', *c], capture_output=True, text=True, cwd=H).stdout; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
mask = lambda n: re.sub(r'sha256 [0-9a-f]{8,}', 'sha256 X', re.sub(r'/dev/shm/x/fold\.[A-Za-z0-9]+|/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo', 'FOLDER', n))
def kind(says, source):
    if source and 'filesThatDifferFromTheCommit' in source: return 'files count'
    if re.search(r"expected '[0-9a-f]{20,}[^']*' to be '[0-9a-f]{20,}", says) or re.search(r'no reading of|no still of|is not of this head file|is not read yet|ENOENT|not made with', says): return 'which file'
    return 'value'
def read(p):
    d = json.load(open(p)); rows = {}
    for x in d['everyRow']:
        seen = {}; ls = []
        for says, n, q in zip(x['lines'], x['at'], x['source']):
            i = seen.get(n, 0); seen[n] = i + 1; ls.append(dict(key=(n, i), says=mask(says), testFileLine=n, source=q, kind=kind(says, q)))
        rows.setdefault(mask(x['name']), []).append(dict(name=x['name'], state=x['state'], lines=ls))
    return d, rows
an, ap_ = a.a.split('=', 1); bn, bp = a.b.split('=', 1); da, A = read(ap_); db, B = read(bp)
out_rows = []; counts = {k: dict(rowsWithALineInAAlone=0, rowsWithALineInBAlone=0, rowsWithALineInBothWhoseWordsDiffer=0) for k in ('value', 'files count', 'which file')}
for k in A:
    for i, x in enumerate(A[k]):
        if k not in B or i >= len(B[k]): continue
        y = B[k][i]; la = {l['key']: l for l in x['lines']}; lb = {l['key']: l for l in y['lines']}; found = []
        for key in sorted(set(la) | set(lb), key=lambda t: (t[0] or 0, t[1])):
            p, q = la.get(key), lb.get(key)
            if p and q and p['says'] == q['says']: continue
            l = p or q; found.append(dict(kind=l['kind'], testFileLine=l['testFileLine'], source=l['source'], **{an: p['says'] if p else None, bn: q['says'] if q else None}))
        for kd in counts:
            f = [z for z in found if z['kind'] == kd]
            if any(z[bn] is None for z in f): counts[kd]['rowsWithALineInAAlone'] += 1
            if any(z[an] is None for z in f): counts[kd]['rowsWithALineInBAlone'] += 1
            if any(z[an] is not None and z[bn] is not None for z in f): counts[kd]['rowsWithALineInBothWhoseWordsDiffer'] += 1
        v = [z for z in found if z['kind'] == 'value']
        if v: out_rows.append(dict(name=x['name'][:420], **{an + 'State': x['state'], bn + 'State': y['state']}, valueLinesThatDiffer=v))
doc = dict(tool='pipeline/heads/donnie/tripo/second_builder/suite_rows_every_red_value_two_folders_by_name.py', says=a.says,
           checkout=dict(commit=git('rev-parse', 'HEAD').strip(), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').splitlines() if l.strip()])),
           a={an: os.path.basename(ap_), 'sha256': sha(ap_), 'film': da['film'], 'rough': da['rough'], 'rows': da['rows'], 'failed': da['failed']},
           b={bn: os.path.basename(bp), 'sha256': sha(bp), 'film': db['film'], 'rough': db['rough'], 'rows': db['rows'], 'failed': db['failed']},
           namesInAAlone=len([k for k in A if k not in B]), namesInBAlone=len([k for k in B if k not in A]), aIsNamed=an, bIsNamed=bn,
           countsByKindOfLine=counts, rowsWithAValueLineThatDiffers=len(out_rows), rows=out_rows)
json.dump(doc, open(a.out, 'w'), indent=1)
print(f"names in {an} alone {doc['namesInAAlone']}, in {bn} alone {doc['namesInBAlone']}; rows with a value line that differs {len(out_rows)}; by kind {json.dumps(counts)}")
for r in out_rows:
    print(r['name'][8:150]); 
    for z in r['valueLinesThatDiffer']: print(f"   line {z['testFileLine']} | {an}: {str(z[an])[16:80]} | {bn}: {str(z[bn])[16:80]}")

#!/usr/bin/env python3
"""SCRATCH gatecmp.py <vitest json A> <vitest json B> [nameA nameB]: two runs of the unit gate (vitest --reporter=json) row by row:
counts, rows red in B and green in A, rows green in B and red in A, rows lost and gained with their marks, rows red in both. Reads the two files alone."""
import json, sys
def rd(p):
    d = json.load(open(p)); r = {}
    for f in d['testResults']:
        n = f['name'].split('/tests/')[-1]
        for a in f['assertionResults']: r[(n, a['fullName'])] = a['status']
    return r, d
(a, da), (b, db) = rd(sys.argv[1]), rd(sys.argv[2]); na, nb = (sys.argv[3:5] + ['A', 'B'])[:2]
cnt = lambda r: {s: sum(1 for v in r.values() if v == s) for s in sorted(set(r.values()))}
for n, r, d in ((na, a, da), (nb, b, db)): print(f'{n}: {len(r)} rows {cnt(r)}; files {len(d["testResults"])}; failed files {d.get("numFailedTestSuites")}')
sh = lambda k: f'   tests/{k[0]} > {k[1][:150]}'
for title, pick in ((f'red on {nb}, green on {na}', lambda k: b.get(k) == 'failed' and a.get(k) == 'passed'), (f'green on {nb}, red on {na}', lambda k: b.get(k) == 'passed' and a.get(k) == 'failed'),
                    (f'in {na}, not in {nb} (lost)', lambda k: k in a and k not in b), (f'in {nb}, not in {na} (gained)', lambda k: k in b and k not in a),
                    (f'other change of mark', lambda k: k in a and k in b and a[k] != b[k] and {a[k], b[k]} != {'passed', 'failed'}), ('red on both', lambda k: a.get(k) == 'failed' and b.get(k) == 'failed')):
    ks = sorted(k for k in set(a) | set(b) if pick(k)); print(f'{title}: {len(ks)}'); [print(sh(k) + (f'  [{a.get(k)} -> {b.get(k)}]' if ('other' in title or 'not in' in title) else '')) for k in ks]

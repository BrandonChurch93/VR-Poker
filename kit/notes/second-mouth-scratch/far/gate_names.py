#!/usr/bin/env python3
"""gate_names.py <gate json before> <gate json after>: the names of the rows that fail in each, and the rows that passed before and do not pass after (a reading aid)."""
import sys, json
def rows(p):
    g = json.load(open(p)); out = {}
    for f in g['testResults']:
        for a in f['assertionResults']: out[f['name'].split('/tests/')[-1] + ' :: ' + a['fullName']] = a['status']
    return g, out
ga, A = rows(sys.argv[1]); gb, B = rows(sys.argv[2])
for n, (g, R) in (('before', (ga, A)), ('after', (gb, B))): print(f"{n}: {g['numFailedTests']} failed | {g['numPassedTests']} passed | {g['numPendingTests']} pending | {g['numTodoTests']} todo of {g['numTotalTests']}; statuses {sorted({s: list(R.values()).count(s) for s in set(R.values())}.items())}")
turned = [k for k in A if A[k] == 'passed' and B.get(k) != 'passed']; print('passed before, not passing after:', len(turned)); [print('   ', k[:300], '->', B.get(k)) for k in turned]
gained = [k for k in A if A[k] == 'failed' and B.get(k) == 'passed']; print('failed before, passing after:', len(gained)); [print('   ', k[:300]) for k in gained]
print('rows only before:', len(set(A) - set(B)), '; rows only after:', len(set(B) - set(A)))
fa = sorted(k for k in A if A[k] == 'failed'); fb = sorted(k for k in B if B[k] == 'failed'); print('the same failing names:', fa == fb)

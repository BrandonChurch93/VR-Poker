#!/usr/bin/env python3
"""gsum.py <vitest json> [<vitest json to compare with>]: a gate's json in short: the totals, each failed row (file, row's name, first line of the message),
the tally of the faces.* files alone, and, with a second json, the rows whose outcome differs between the two."""
import sys, json
def rows(p):
    r = json.load(open(p)); o = {}
    for f in r['testResults']:
        for a in f['assertionResults']: o[(f['name'].split('/tests/')[-1], a['fullName'])] = (a['status'], (a.get('failureMessages') or [''])[0].split('\n')[0][:230])
    return r, o
r, o = rows(sys.argv[1])
print(sys.argv[1], 'files', len(r['testResults']), 'tests', r['numTotalTests'], 'passed', r['numPassedTests'], 'failed', r['numFailedTests'], 'pending/todo', r['numPendingTests'], r.get('numTodoTests'))
fa = [v[0] for k, v in o.items() if k[0].startswith('faces.')]; print(' faces.* files alone:', len({k[0] for k in o if k[0].startswith('faces.')}), 'files,', {s: fa.count(s) for s in set(fa)})
for k, v in o.items():
    if v[0] == 'failed': print(' FAILED', k[0], '|', k[1][:200], '|', v[1])
if len(sys.argv) > 2:
    r2, o2 = rows(sys.argv[2]); d = [(k, o.get(k, ('absent',))[0], o2.get(k, ('absent',))[0]) for k in sorted(set(o) | set(o2)) if o.get(k, ('absent',))[0] != o2.get(k, ('absent',))[0]]
    print(' rows differing from', sys.argv[2], ':', len(d))
    for k, a, b in d: print('  ', k[0], '|', k[1][:200], '|', a, 'here,', b, 'there')

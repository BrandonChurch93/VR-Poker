#!/usr/bin/env python3
"""gatecmp.py <vitest json a> <vitest json b>: the tests failed in each run and the ones failed in one alone (the fitted pair against the control)."""
import sys, json
def failed(p):
    j = json.load(open(p)); out = {}
    for f in j['testResults']:
        for a in f['assertionResults']:
            if a['status'] == 'failed': out[f['name'].split('/tests/')[-1] + ' > ' + a['title']] = (a.get('failureMessages') or [''])[0].split('\n')[0][:150]
    return j, out
ja, a = failed(sys.argv[1]); jb, b = failed(sys.argv[2])
for n, (j, x) in (('a', (ja, a)), ('b', (jb, b))): print(n, 'files', j['numTotalTestSuites'], 'tests', j['numTotalTests'], 'failed', j['numFailedTests'], 'passed', j['numPassedTests'], 'pending', j.get('numPendingTests'), 'todo', j.get('numTodoTests'))
for k in sorted(set(a) | set(b)): print(('BOTH ' if k in a and k in b else 'A ONLY ' if k in a else 'B ONLY ') + k[:150] + ' | ' + (a.get(k) or b.get(k)))

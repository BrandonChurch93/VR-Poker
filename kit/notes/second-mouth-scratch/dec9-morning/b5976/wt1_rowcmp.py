#!/usr/bin/env python3
"""SCRATCH wt1_rowcmp.py: bar (g) of the trial wt1 (B5976 (4c)), row by row from vitest's own json reports: /tmp/t2d/rows.wr1base (bcbbbe7c as it lies) against
/tmp/t2d/rows.wt1 (the trial's fit and film file laid in). Printed: the counts, and every row whose state differs."""
import json, sys
tot = 0
for f in ('pipeline.mouth.bytes', 'scene.donnie.mouth-inside', 'scene.donnie.mouth-tone'):
    st = []
    for lab in ('wr1base', 'wt1'):
        d = json.load(open('/tmp/t2d/rows.%s/%s.json' % (lab, f))); st.append({a['fullName']: (a['status'], (a.get('failureMessages') or [''])[0].split('\n')[0][:260]) for t in d['testResults'] for a in t['assertionResults']})
    a, b = st; cnt = lambda s: '%d passed, %d failed of %d' % (sum(1 for v in s.values() if v[0] == 'passed'), sum(1 for v in s.values() if v[0] == 'failed'), len(s))
    turned = [k for k in a if a[k][0] == 'passed' and b.get(k, ('gone',))[0] != 'passed']; back = [k for k in a if a[k][0] == 'failed' and b.get(k, ('gone',))[0] == 'passed']; tot += len(turned)
    print('%s: base %s; trial %s; green on the base and red on the trial: %d; red on the base and green on the trial: %d' % (f, cnt(a), cnt(b), len(turned), len(back)))
    for k in turned: print('   TURNED RED: %s :: %s' % (k[-170:], b.get(k, ('gone', 'the row is gone'))[1]))
    for k in back: print('   turned green: %s' % k[-170:])
    for k in a:
        if a[k][0] == 'failed' and b.get(k, ('gone',))[0] == 'failed' and a[k][1] != b[k][1]: print('   red on both, the message differs: %s :: base %s :: trial %s' % (k[-120:], a[k][1][-200:], b[k][1][-200:]))
print('bar (f): rows green on the base and red on the trial, in all: %d' % tot)

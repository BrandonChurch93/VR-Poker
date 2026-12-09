#!/usr/bin/env python3
"""red_rows_by_name.py: a suite_rows.py json of a trial against the one of the standing pair, the red rows BY NAME (a reader's helper).

    python3 -B red_rows_by_name.py --trial TRIAL.rows.json --standing STANDING.rows.json --out NAMES.txt [--c0 TRIAL_WITH_THE_LEAF_AT_0.rows.json]

It writes, one row's name a line, numbered: (A) red by value on the trial and passing on the standing pair; (B) red by value on both;
(C) red on the trial with no reading of the trial's file, and for each whether it is red on the standing pair. With --c0 (the same
folder read with the clean-checkout leaf set to 0) each (A) line says whether it passes there. It changes nothing and judges nothing."""
import argparse, hashlib, json
ap = argparse.ArgumentParser(); ap.add_argument('--trial', required=True); ap.add_argument('--standing', required=True); ap.add_argument('--out', required=True); ap.add_argument('--c0'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
T = json.load(open(a.trial)); S = json.load(open(a.standing)); C = json.load(open(a.c0)) if a.c0 else None
sred = set(S['failedRows']); spass = set(S['passedRows']); cpass = set(C['passedRows']) if C else None
bv = [r['name'] for r in T['failedByValue']]; nr = [r['name'] for r in T['failedWithNoReadingOfThisFile']]
A = [n for n in bv if n in spass]; B = [n for n in bv if n in sred]; X = [n for n in bv if n not in spass and n not in sred]
L = ['Red rows by name. Trial rough %s film %s: %d rows, %d red (%d by value, %d with no reading of the trial).' % (T['rough'][:8], T['film'][:8], T['rows'], T['failed'], len(bv), len(nr)),
     'Standing rough %s film %s: %d rows, %d red.' % (S['rough'][:8], S['film'][:8], S['rows'], S['failed']),
     'trial json sha256 %s; standing json sha256 %s%s' % (sha(a.trial), sha(a.standing), ('; leaf-at-0 json sha256 ' + sha(a.c0)) if C else ''), '',
     '(A) red by value on the trial, passing on the standing pair: %d%s' % (len(A), (' (%d of them pass with the clean-checkout leaf at 0)' % sum(n in cpass for n in A)) if C else '')]
L += ['A%d %s%s' % (i + 1, n, ('  [leaf at 0: ' + ('passes' if n in cpass else 'red') + ']') if C else '') for i, n in enumerate(A)]
L += ['', '(B) red by value on the trial and red on the standing pair: %d' % len(B)] + ['B%d %s' % (i + 1, n) for i, n in enumerate(B)]
if X: L += ['', '(X) red by value on the trial, not a row of the standing json: %d' % len(X)] + ['X%d %s' % (i + 1, n) for i, n in enumerate(X)]
L += ['', '(C) red on the trial with no reading of the trial\'s file: %d' % len(nr)] + ['C%d %s  [standing: %s]' % (i + 1, n, 'red' if n in sred else 'passes' if n in spass else 'no such row') for i, n in enumerate(nr)]
open(a.out, 'w').write('\n'.join(L) + '\n'); print(a.out, 'A', len(A), 'B', len(B), 'X', len(X), 'C', len(nr), 'C red on standing', sum(n in sred for n in nr))

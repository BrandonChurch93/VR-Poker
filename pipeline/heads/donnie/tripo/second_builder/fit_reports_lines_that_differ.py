#!/usr/bin/env python3
"""fit_reports_lines_that_differ.py: a PRINT, read-only (B4673: the mouth's piece's fit read on a trial): the lines of two reports
of the join's pipeline/mouth/fit_mouth.py that differ. It changes nothing and judges nothing.

    python3 -B second_builder/fit_reports_lines_that_differ.py --standing A.fit.json --trial B.fit.json [--says ".."] --out r.json

Each report is laid out as lines (the path of keys to a leaf, and the leaf); lists of numbers are leaves. The lines 'in',
'inSha256' and 'after.bytes' are named apart, as they differ by the file alone. PRINTED: both reports' sha256, the lines in all,
the lines that differ with both leaves, the lines in one report alone, and BY NAME from the trial's report: restLipsClosed's
largestMoveMm, movedOverOneMillimetre and columnsWithASlitLeft, lipLoop's points and closed, throughTheFlesh's rest and smile
points, after's triangles, points and bytes.
"""
import argparse, hashlib, json, os, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('--standing', required=True); ap.add_argument('--trial', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def lines(d, p=''):
    o = {}
    if isinstance(d, dict):
        for k, v in d.items(): o.update(lines(v, p + ('.' if p else '') + str(k)))
    elif isinstance(d, list) and any(isinstance(x, (dict, list)) for x in d):
        for i, v in enumerate(d): o.update(lines(v, p + '[%d]' % i))
    else: o[p] = d
    return o


A = lines(json.load(open(a.standing))); B = lines(json.load(open(a.trial))); apart = ('in', 'inSha256', 'after.bytes'); dif = {k: dict(standing=A[k], trial=B[k]) for k in A if k in B and A[k] != B[k] and k not in apart}
g = lambda k: B.get(k); here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
o = dict(tool='pipeline/heads/donnie/tripo/second_builder/fit_reports_lines_that_differ.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, standing=dict(file=os.path.basename(a.standing), sha256=sha(a.standing)), trial=dict(file=os.path.basename(a.trial), sha256=sha(a.trial)),
         linesInAll=len(set(A) | set(B)), linesThatDiffer=len(dif), differing=dif, inTheStandingAlone=sorted(set(A) - set(B)), inTheTrialAlone=sorted(set(B) - set(A)), namedApart={k: dict(standing=A.get(k), trial=B.get(k)) for k in apart},
         byName={k: g(k) for k in ('restLipsClosed.largestMoveMm', 'restLipsClosed.movedOverOneMillimetre', 'restLipsClosed.columnsWithASlitLeft', 'restLipsClosed.skinPointsMoved', 'lipLoop.points', 'lipLoop.closed', 'lipLoop.openEdgesOfTheSkin', 'throughTheFlesh.rest.points', 'throughTheFlesh.smile.points', 'throughTheFlesh.laugh.points', 'after.triangles', 'after.points', 'after.bytes')},
         checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(o, open(a.out, 'w'), indent=1, allow_nan=False); print('lines', o['linesInAll'], 'differ', o['linesThatDiffer'], 'alone', len(o['inTheStandingAlone']), len(o['inTheTrialAlone'])); print(o['byName'])
for k, v in list(dif.items())[:40]: print(k, str(v['standing'])[:60], '|', str(v['trial'])[:60])

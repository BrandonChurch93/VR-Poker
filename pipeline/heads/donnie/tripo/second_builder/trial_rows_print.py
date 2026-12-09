#!/usr/bin/env python3
"""trial_rows_print.py: a PRINT of how a TRIAL pair's rows stand beside the standing pair's (B4495), from two outputs of
suite_rows.py: --standing (the folder as it stands) and --trial (suite_rows.py --dir on a scratch folder OUTSIDE the tree that
holds the trial's two head files and whichever readings were made anew for them). Of the rows that pass on the standing pair it
lists which pass in the trial's folder, which fail there by value, and which have no reading of the trial's files yet (the test's
own message says the reading is of another head file or another fitted file, or there is none). It also lists rows red on
standing that pass in the trial's folder. It runs no test, moves no bar, changes no file but --out and judges nothing.

    python3 -B second_builder/trial_rows_print.py --standing sr.json --trial sr.trial.json [--made "reading file" ...] --says ".." --out r.json"""
import argparse, hashlib, json, os, re, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('--standing', required=True); ap.add_argument('--trial', required=True); ap.add_argument('--made', action='append', default=[]); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(('git', '-C', here) + c, capture_output=True, text=True).stdout.strip(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
s = json.load(open(a.standing)); t = json.load(open(a.trial)); none = re.compile(r"no reading of|no still of|is not of this head file|is not read yet|ENOENT|not made with|expected '[0-9a-f]{20,}[^']*' to be '[0-9a-f]{20,}")
nm = lambda n: n.replace(t['folderRead'], s['folderRead'])  # a row's name may carry the folder read
ps, fs = set(s['passedRows']), set(s['failedRows']); state = {nm(n): 'pass' for n in t['passedRows']}
for r in t['failedByValue'] + t['failedWithNoReadingOfThisFile']: state[nm(r['name'])] = 'no reading of the trial\'s files yet' if none.search(r['says']) else 'fails by value'
says = {nm(r['name']): r['says'].split('\n')[0][:300] for r in t['failedByValue'] + t['failedWithNoReadingOfThisFile']}
def split(names): return {k: sorted(n for n in names if state.get(n) == k) for k in ('pass', 'fails by value', "no reading of the trial's files yet")}
p, f = split(ps), split(fs)
doc = dict(tool='pipeline/heads/donnie/tripo/second_builder/trial_rows_print.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, how=__doc__.split('\n    python3')[0],
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').splitlines() if l.strip()])),
           standing=dict(film=s['film'], rough=s['rough'], folderRead=s['folderRead'], rows=s['rows'], passed=s['passed'], failed=s['failed']), trial=dict(film=t['film'], rough=t['rough'], folderRead=t['folderRead'], rows=t['rows']),
           readingsMadeAnewForTheTrial=a.made,
           rowsThatPassOnStanding=dict(count=len(ps), passInTheTrialsFolder=len(p['pass']), failByValueInTheTrialsFolder=len(p['fails by value']), noReadingOfTheTrialsFilesYet=len(p["no reading of the trial's files yet"])),
           rowsOfTheTrialsFolderWithNoRowOfThatNameOnStanding=sorted(n for n in state if n not in ps and n not in fs),
           rowsRedOnStanding=dict(count=len(fs), passInTheTrialsFolder=len(f['pass']), failByValueInTheTrialsFolder=len(f['fails by value']), noReadingOfTheTrialsFilesYet=len(f["no reading of the trial's files yet"])),
           passOnStandingFailByValueInTheTrialsFolder=[dict(name=n, says=says[n]) for n in p['fails by value']], redOnStandingPassInTheTrialsFolder=f['pass'],
           passOnStandingPassInTheTrialsFolder=p['pass'], passOnStandingNoReadingOfTheTrialsFilesYet=p["no reading of the trial's files yet"])
json.dump(doc, open(a.out, 'w'), indent=1); print(json.dumps(dict(rowsThatPassOnStanding=doc['rowsThatPassOnStanding'], rowsRedOnStanding=doc['rowsRedOnStanding'])))
for r in doc['passOnStandingFailByValueInTheTrialsFolder']: print('pass on standing, fails by value:', r['name'][:150], '||', r['says'][:150])
for n in f['pass']: print('red on standing, passes:', n[:200])

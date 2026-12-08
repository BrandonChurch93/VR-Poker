#!/usr/bin/env python3
"""suite_rows.py: runs this folder's test file (shapes.test.mjs) as it stands and writes every row's name and state (B3407 (2)).

    python3 -B pipeline/heads/donnie/tripo/suite_rows.py --out ROWS.json [--dir FOLDER] [--before ROWS_BEFORE.json]

--dir FOLDER: the test file reads the head files and the readings of FOLDER (DONNIE_HEAD_DIR) in place of this folder's.
--before: a ROWS.json written by this tool; said then: the rows red now that are not red there, and the rows red there that are not
red now, by name. Each failed row is written with the first line of its failure and told apart: 'the reading in the folder is of
another head file, or there is none' (the row compares a reading's sha256 with the head file's and they differ, or the reading is
missing) or 'by value' (a number against its bar). A row's name is taken up to its first 'sha256 ' or to 200 letters when names are set side by side, since some rows
carry the file's sha256 in their name. It judges nothing."""
import argparse, hashlib, json, os, re, subprocess, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--dir'); ap.add_argument('--before'); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(os.path.join(H, '../../../..')); D = os.path.abspath(a.dir) if a.dir else H; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
t = tempfile.mktemp(suffix='.json'); env = dict(os.environ, **({'DONNIE_HEAD_DIR': D} if a.dir else {}))
subprocess.run(['npx', 'vitest', 'run', 'pipeline/heads/donnie/tripo/shapes.test.mjs', '--reporter=json', '--outputFile=' + t], cwd=root, env=env, capture_output=True, text=True)
r = json.load(open(t)); os.remove(t); clean = lambda m: re.sub(r'\x1b\[[0-9;]*m', '', m).strip().split('\n')[0][:400]
rows = [dict(name=x['fullName'], state=x['status'], says=clean((x.get('failureMessages') or [''])[0])) for f in r['testResults'] for x in f['assertionResults']]
def why(m):   # a failure is told apart by its first line alone
    if re.search(r"expected '[0-9a-f]{20,}[^']*' to be '[0-9a-f]{20,}", m) or re.search(r'no reading of this|no still of this|is not of this head file|is not read yet|ENOENT|not made with', m): return 'the reading in the folder is of another head file, or there is none'
    return 'by value'
key = lambda n: re.split(r'sha256 ', n)[0][:200]
doc = dict(tool='pipeline/heads/donnie/tripo/suite_rows.py', testFile=dict(file='pipeline/heads/donnie/tripo/shapes.test.mjs', sha256=sha(os.path.join(H, 'shapes.test.mjs'))), folderRead=os.path.relpath(D, root) if D.startswith(root) else D,
           rough=sha(os.path.join(D, 'donnie-head.rough.glb')), film=sha(os.path.join(D, 'donnie-head.film.glb')), rows=len(rows), failed=r['numFailedTests'], passed=r['numPassedTests'], other=r['numTotalTests'] - r['numFailedTests'] - r['numPassedTests'],
           failedByWhy={k: sum(1 for x in rows if x['state'] == 'failed' and why(x['says']) == k) for k in ('the reading in the folder is of another head file, or there is none', 'by value')},
           failedByValue=[dict(name=x['name'], says=x['says']) for x in rows if x['state'] == 'failed' and why(x['says']) == 'by value'], failedWithNoReadingOfThisFile=[dict(name=x['name'], says=x['says']) for x in rows if x['state'] == 'failed' and why(x['says']) != 'by value'],
           failedRows=[x['name'] for x in rows if x['state'] == 'failed'], passedRows=[x['name'] for x in rows if x['state'] == 'passed'])
if a.before:
    b = json.load(open(a.before)); was = {key(n) for n in b['failedRows']}; now = {key(n) for n in doc['failedRows']}
    doc['against'] = dict(rough=b['rough'], film=b['film'], folderRead=b['folderRead'], failed=b['failed'], passed=b['passed'], rows=b['rows'], redNowNotRedThere=[n for n in doc['failedRows'] if key(n) not in was], redThereNotRedNow=[n for n in b['failedRows'] if key(n) not in now])
json.dump(doc, open(a.out, 'w'), indent=1)
print('rough', doc['rough'][:8], 'film', doc['film'][:8], 'rows', doc['rows'], 'failed', doc['failed'], 'passed', doc['passed'], 'other', doc['other'], '| red now not there:', len(doc.get('against', {}).get('redNowNotRedThere', [])), '| red there not now:', [n[-90:] for n in doc.get('against', {}).get('redThereNotRedNow', [])])

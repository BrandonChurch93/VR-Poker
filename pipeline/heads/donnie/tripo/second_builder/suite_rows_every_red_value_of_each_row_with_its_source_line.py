#!/usr/bin/env python3
"""suite_rows_every_red_value_of_each_row_with_its_source_line.py: a READER of this folder's rows. It changes no row, no bar and no file of the repo.

    python3 -B pipeline/heads/donnie/tripo/second_builder/suite_rows_every_red_value_of_each_row_with_its_source_line.py --dir FOLDER --rows ROWS.json
        [--says TEXT] --out OUT.json                                                                      (run from the repo's root)

WHY: a row of shapes.test.mjs often holds several comparisons (one for each column, cut or drawer). When the first of them is
red the row stops there, so its print (suite_rows.py's `says`) carries the FIRST red value alone; the others are not said, red or
not. Row 3 of my list was mailed as "1.297 against 1.29" for that reason while two more of its values stood further over. This
reader says, for every row, each of its red comparisons.

HOW: a copy of shapes.test.mjs is written beside it as shapes.every_red_value_2.scratch.test.mjs with each `expect(` made
`expect.soft(` (vitest's own: a soft comparison that fails marks the row red and the row goes on to its next line). vitest is run
on that copy alone with DONNIE_HEAD_DIR = FOLDER, as suite_rows.py runs the true file, and the copy is removed again (also when
the run fails). The true test file is not touched; the copy is never committed.
THIS IS suite_rows_every_red_value_of_each_row.py (5c8858c90) with one thing more: each red line carries the line of the test file
that made it (its number and its text, from vitest's own trace; the copy has the true file's line numbers), so that a red line
`expected N to be +0` can be told apart: a count of files that differ from a commit (a record) or a count of px against a bar of 0
(a value). The first reader stays as it is, since a number of it was mailed.
WHAT IS WRITTEN: for each row its state and every failure's first line; the rows with more than one red line by name; and, against
--rows (a ROWS.json of suite_rows.py on the same folder), whether any row's state differs here (it must not: a soft comparison
changes how far a row reads, not whether it is red), and whether each row's first line is the one that ROWS.json holds.
WHAT IT CANNOT SAY: a line that is not a comparison (a thrown error after a red comparison, e.g. a reading that is missing) is
written as it comes and marked `notAComparison`; such a line may be the consequence of going on past a red line.
"""
import argparse, hashlib, json, os, re, subprocess, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--dir', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); root = os.path.abspath(os.path.join(H, '../../../..')); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
git = lambda *c: subprocess.run(['git', *c], capture_output=True, text=True, cwd=root).stdout
checkout = dict(commit=git('rev-parse', 'HEAD').strip(), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').splitlines() if l.strip()]))
src = open(os.path.join(H, 'shapes.test.mjs')).read(); n = src.count('expect('); copy = os.path.join(H, 'shapes.every_red_value_2.scratch.test.mjs'); t = tempfile.mktemp(suffix='.json')
try:
    open(copy, 'w').write(src.replace('expect(', 'expect.soft('))
    subprocess.run(['npx', 'vitest', 'run', 'pipeline/heads/donnie/tripo/shapes.every_red_value_2.scratch.test.mjs', '--reporter=json', '--outputFile=' + t], cwd=root, env=dict(os.environ, DONNIE_HEAD_DIR=os.path.abspath(a.dir)), capture_output=True, text=True)
finally:
    if os.path.exists(copy): os.remove(copy)
r = json.load(open(t)); os.remove(t); clean = lambda m: re.sub(r'\x1b\[[0-9;]*m', '', m).strip().split('\n')[0][:400]
SRC = src.split('\n')
def at(m):
    k = re.search(r'shapes\.every_red_value_2\.scratch\.test\.mjs:(\d+):\d+', re.sub(r'\x1b\[[0-9;]*m', '', m)); return int(k.group(1)) if k else None
rows = [dict(name=x['fullName'], state=x['status'], lines=[clean(m) for m in (x.get('failureMessages') or [])], at=[at(m) for m in (x.get('failureMessages') or [])]) for f in r['testResults'] for x in f['assertionResults']]
for x in rows: x['source'] = [SRC[n - 1].strip()[:260] if n else None for n in x['at']]
b = json.load(open(a.rows)); first = {x['name']: x['says'] for k in ('failedByValue', 'failedWithNoReadingOfThisFile') for x in b[k]}; passed = set(b['passedRows'])
state = lambda nm: 'passed' if nm in passed else 'failed' if nm in first else None
differ = [dict(name=x['name'], here=x['state'], inRows=state(x['name'])) for x in rows if state(x['name']) != x['state']]
firstDiffers = [dict(name=x['name'], here=x['lines'][0] if x['lines'] else None, inRows=first[x['name']]) for x in rows if x['name'] in first and (not x['lines'] or x['lines'][0] != first[x['name']])]
isCmp = lambda m: m.startswith('AssertionError')
many = [dict(name=x['name'], redLines=len(x['lines']), firstLineInRows=first.get(x['name']), lines=[dict(says=m, notAComparison=not isCmp(m), testFileLine=n, source=q) for m, n, q in zip(x['lines'], x['at'], x['source'])]) for x in rows if len(x['lines']) > 1]
doc = dict(tool='pipeline/heads/donnie/tripo/second_builder/suite_rows_every_red_value_of_each_row_with_its_source_line.py', says=a.says, checkout=checkout,
           testFile=dict(file='pipeline/heads/donnie/tripo/shapes.test.mjs', sha256=sha(os.path.join(H, 'shapes.test.mjs')), comparisonsMadeSoftInTheCopy=n),
           folderRead=os.path.abspath(a.dir), rough=sha(os.path.join(a.dir, 'donnie-head.rough.glb')), film=sha(os.path.join(a.dir, 'donnie-head.film.glb')),
           rowsFile=dict(file=os.path.basename(a.rows), sha256=sha(a.rows), rows=b['rows'], failed=b['failed'], passed=b['passed'], rough=b.get('rough'), film=b.get('film')),
           rows=len(rows), failed=sum(x['state'] == 'failed' for x in rows), passed=sum(x['state'] == 'passed' for x in rows),
           rowsWhoseStateDiffersFromTheRowsFile=differ, rowsWhoseFirstLineDiffersFromTheRowsFile=firstDiffers,
           redRowsWithOneRedLine=sum(1 for x in rows if len(x['lines']) == 1), redRowsWithMoreThanOneRedLine=len(many), redLinesInAll=sum(len(x['lines']) for x in rows), redLinesWithNoSourceLineFound=sum(1 for x in rows for n in x['at'] if n is None),
           rowsWithMoreThanOneRedLine=many, everyRow=rows)
json.dump(doc, open(a.out, 'w'), indent=1)
print(f"rows {doc['rows']} red {doc['failed']} pass {doc['passed']} (rows file: {b['rows']}, {b['failed']}, {b['passed']}); state differs {len(differ)}; first line differs {len(firstDiffers)}; red rows with one red line {doc['redRowsWithOneRedLine']}, with more {len(many)}; red lines in all {doc['redLinesInAll']} (no source line found for {doc['redLinesWithNoSourceLineFound']}); comparisons made soft {n}")

#!/usr/bin/env python3
"""red_rows_nearest_their_bars_by_every_red_value.py: a READER of one print of
suite_rows_every_red_value_of_each_row_with_its_source_line.py. It changes nothing and judges nothing.

    python3 -B second_builder/red_rows_nearest_their_bars_by_every_red_value.py --print P.json [--within 0.10] [--says TEXT] --out O.json

WHY: I named rows "nearest their bars" by each row's first red value (0.0577 against 0.060; 1.297 against 1.29). A row stops at its
first red comparison, so that was wrong for a row with more red values behind (row 3: 1.445 against 1.29 behind 1.297). This reads
every red line of every red row.
WHAT IS READ of a red line, from its words alone: `expected X to be less than or equal to B`, `greater than or equal to`,
`less than`, `greater than`, `to be close to B`, `to be B` with X and B numbers. Its distance is |X - B|, and as a part of the bar
|X - B| / |B| where B is not 0 (a bar of 0 has no such part: the distance alone is written). A line is classed as the two-folder
reader classes it: `files count` and `which file` (records) by the source line and the message, else `value`; a value line whose
words hold no two numbers is `not a number against a bar`.
WHAT IS WRITTEN: for every red row with a value line: its value lines (X, bar, relation, distance, part of the bar) and the row's
GREATEST part of the bar; the rows whose every value line is a number against a bar that is not 0 and whose greatest part is
--within (0.10) or less, nearest first; and counts: rows red by record alone, rows with a bar of 0, rows with a line that is not a
number against a bar.
WHAT IT CANNOT SAY: what would move a value, whether a bar is right, or whether a comparison that was not reached (a thrown error
before it) would be red.
"""
import argparse, hashlib, json, os, re, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('--print', dest='p', required=True); ap.add_argument('--within', type=float, default=0.10); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', *c], capture_output=True, text=True, cwd=H).stdout; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
NUM = r'(-?\d+(?:\.\d+)?(?:e-?\d+)?)'
def kind(says, source):
    if source and 'filesThatDifferFromTheCommit' in source: return 'files count'
    if re.search(r"expected '[0-9a-f]{20,}[^']*' to be '[0-9a-f]{20,}", says) or re.search(r'no reading of|no still of|is not of this head file|is not read yet|ENOENT|not made with', says): return 'which file'
    return 'value'
def number(says):
    m = re.search(r'expected ' + NUM + r' to be (less than or equal to|greater than or equal to|less than|greater than|close to|\+?)\s*' + NUM + r'(?:\s|$|,)', says)
    if not m: return None
    x = float(m.group(1)); b = float(m.group(3)); d = abs(x - b)
    return dict(value=x, bar=b, relation=m.group(2) or 'equal to', distance=round(d, 6), partOfTheBar=round(d / abs(b), 4) if b else None)
d = json.load(open(a.p)); rows = []; recordAlone = 0
for x in d['everyRow']:
    if x['state'] != 'failed': continue
    ls = [dict(says=s, testFileLine=n, source=q, kind=kind(s, q)) for s, n, q in zip(x['lines'], x['at'], x['source'])]; v = [l for l in ls if l['kind'] == 'value']
    if not v: recordAlone += 1; continue
    for l in v: l['read'] = number(l['says'])
    nums = [l['read'] for l in v]; allNum = all(nums); zero = any(n and n['bar'] == 0 for n in nums)
    rows.append(dict(name=x['name'][:420], valueLines=len(v), recordLines=len(ls) - len(v), everyValueLineIsANumberAgainstABar=allNum, aBarIs0=zero,
                     greatestPartOfTheBar=max(n['partOfTheBar'] for n in nums) if allNum and not zero else None,
                     lines=[dict(says=l['says'][:200], testFileLine=l['testFileLine'], **(l['read'] or {'notANumberAgainstABar': True})) for l in v]))
near = sorted([r for r in rows if r['greatestPartOfTheBar'] is not None and r['greatestPartOfTheBar'] <= a.within], key=lambda r: r['greatestPartOfTheBar'])
doc = dict(tool='pipeline/heads/donnie/tripo/second_builder/red_rows_nearest_their_bars_by_every_red_value.py', says=a.says,
           checkout=dict(commit=git('rev-parse', 'HEAD').strip(), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').splitlines() if l.strip()])),
           print=dict(file=os.path.basename(a.p), sha256=sha(a.p), film=d['film'], rough=d['rough'], rows=d['rows'], failed=d['failed']), within=a.within,
           redRows=d['failed'], redByRecordAlone=recordAlone, redRowsWithAValueLine=len(rows), ofThemWithABarOf0=sum(r['aBarIs0'] for r in rows),
           ofThemWithALineThatIsNotANumberAgainstABar=sum(not r['everyValueLineIsANumberAgainstABar'] for r in rows),
           ofThemEveryLineANumberAgainstABarNot0=sum(r['greatestPartOfTheBar'] is not None for r in rows), rowsWithinByTheirGreatestPart=len(near),
           nearestFirst=[dict(name=r['name'], greatestPartOfTheBar=r['greatestPartOfTheBar'], lines=r['lines']) for r in near], everyRedRowWithAValueLine=rows)
json.dump(doc, open(a.out, 'w'), indent=1)
print(f"red rows {doc['redRows']}: by record alone {recordAlone}, with a value line {len(rows)} (a bar of 0: {doc['ofThemWithABarOf0']}; a line not a number against a bar: {doc['ofThemWithALineThatIsNotANumberAgainstABar']}; every line a number against a bar not 0: {doc['ofThemEveryLineANumberAgainstABarNot0']}); within {a.within}: {len(near)}")
for r in near: print(f"  {r['greatestPartOfTheBar']:.4f} | {re.sub('^Donnie.s ', '', r['name'])[:120]} | " + '; '.join(f"{l['value']} {l['relation'][:7]} {l['bar']}" for l in r['lines'])[:120])

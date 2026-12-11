#!/usr/bin/env python3
"""numbers_of_a_papers_lines_sought_in_json_records.py: a CHECK of a paper's numbers against json records. Reads only.

    python3 -B numbers_of_a_papers_lines_sought_in_json_records.py --paper P.md --from-line N [--to-line M] --records a.json b.json ...
        [--least 100] --out r.json

Every number written in the paper's lines N to M (digits with or without thousands' commas, with or without a decimal part) that
is --least or more, or has a decimal part: is it a leaf of one of the records (a number, or a number inside a string leaf), to
the digits the paper writes (a paper's 28.0 holds a record's 28.04)? Left out: numbers inside a word (a hash, a file's name, a
commit), clock times (h:mm), and a number that follows "B" as a ruling's name (B6580). Prints the count found, and each number
found in NO record with its line, for a reading by eye: a number not found may be a sum of mine, a bar, a line number or a
number from git; the tool cannot say which. It says nothing of whether a found number stands by the right words."""
import argparse, json, re
ap = argparse.ArgumentParser(); ap.add_argument('--paper', required=True); ap.add_argument('--from-line', type=int, required=True); ap.add_argument('--to-line', type=int)
ap.add_argument('--records', nargs='+', required=True); ap.add_argument('--least', type=float, default=100.0); ap.add_argument('--out', required=True); a = ap.parse_args()
NUM = re.compile(r'(?<![\w.,:/-])(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?![\w/:-]|\.\d|,\d)')
leaves = []
def walk(v):
    if isinstance(v, bool): return
    if isinstance(v, (int, float)): leaves.append(float(v))
    elif isinstance(v, str):
        for m in re.finditer(r'(?<![\w.])\d+(?:\.\d+)?(?![\w])', v): leaves.append(float(m.group(0)))
    elif isinstance(v, dict):
        for x in v.values(): walk(x)
    elif isinstance(v, list):
        for x in v: walk(x)
for r in a.records: walk(json.load(open(r)))
import numpy as np
L = np.array(sorted(set(leaves)))
lines = open(a.paper).read().split('\n'); to = a.to_line or len(lines)
seen, found, missing = 0, 0, []
for n in range(a.from_line, to + 1):
    s = lines[n - 1]
    for m in NUM.finditer(s):
        whole, dec = m.group(1).replace(',', ''), m.group(2) or ''
        v = float(whole + dec)
        if v < a.least and not dec: continue
        tol = 0.5 * 10 ** (-(len(dec) - 1)) if dec else 0.5
        seen += 1
        i = np.searchsorted(L, v); near = min((abs(L[j] - v) for j in (i - 1, i) if 0 <= j < len(L)), default=1e30)
        if near <= tol + 1e-9: found += 1
        else: missing.append(dict(line=n, number=m.group(0), text=s.strip()[:90]))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/numbers_of_a_papers_lines_sought_in_json_records.py', paper=a.paper, fromLine=a.from_line, toLine=to,
           records=len(a.records), leaves=int(len(L)), least=a.least, numbersRead=seen, foundInARecord=found, foundInNone=len(missing), notFound=missing)
json.dump(out, open(a.out, 'w'), indent=1)
print('numbers read', seen, 'found in a record', found, 'found in none', len(missing))
for x in missing: print(x['line'], x['number'], '|', x['text'][:70])

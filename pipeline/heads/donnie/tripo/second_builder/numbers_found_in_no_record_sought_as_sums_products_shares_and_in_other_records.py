#!/usr/bin/env python3
"""numbers_found_in_no_record_sought_as_sums_products_shares_and_in_other_records.py: a second CHECK, on the numbers that
numbers_of_a_papers_lines_sought_in_json_records.py found in no record. Reads only.

    python3 -B numbers_found_in_no_record_sought_as_sums_products_shares_and_in_other_records.py --check c.json --paper P.md
        --other-records-under DIR --not-under DIR/second_builder/b6437 [--near 8] --out r.json

For each number of c.json's notFound, in this order, the first that holds:
  product  it is x * 14, x * 12 or x * 5 for a number x written within --near lines of it in the paper;
  sum      it is x + y or x - y (x, y written within --near lines; or one of them 10,000,000 or the film's spare 90,224);
  share    the paper writes it with a decimal part and it is 100 * x / y or x / y, to the digits written, x and y within --near lines;
  other    it is a leaf of a json record under --other-records-under that is not under --not-under (up to 3 files named);
  none     none of these: left for a reading by eye.
A product, sum or share that holds may hold by chance (many numbers stand near each other); "other" may too (many records). The
tool says how a number COULD have come about from what is written near it, not how it did. It changes nothing."""
import argparse, json, re, os, itertools
ap = argparse.ArgumentParser(); ap.add_argument('--check', required=True); ap.add_argument('--paper', required=True); ap.add_argument('--other-records-under', required=True)
ap.add_argument('--not-under', required=True); ap.add_argument('--near', type=int, default=8); ap.add_argument('--out', required=True); a = ap.parse_args()
NUM = re.compile(r'(?<![\w.,:/-])(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?![\w/:-]|\.\d|,\d)')
lines = open(a.paper).read().split('\n')
def nums(n0, n1):
    out = set()
    for n in range(max(1, n0), min(len(lines), n1) + 1):
        for m in NUM.finditer(lines[n - 1]): out.add(float(m.group(1).replace(',', '') + (m.group(2) or '')))
    return out
where = {}
def walk(v, f):
    if isinstance(v, bool): return
    if isinstance(v, (int, float)): where.setdefault(round(float(v), 6), set()).add(f)
    elif isinstance(v, str):
        for m in re.finditer(r'(?<![\w.])\d+(?:\.\d+)?(?![\w])', v): where.setdefault(round(float(m.group(0)), 6), set()).add(f)
    elif isinstance(v, dict):
        for x in v.values(): walk(x, f)
    elif isinstance(v, list):
        for x in v: walk(x, f)
files = 0; skip = os.path.abspath(a.not_under)
for d, _, fs in os.walk(a.other_records_under):
    if os.path.abspath(d).startswith(skip): continue
    for f in sorted(fs):
        if f.endswith('.json'):
            try: walk(json.load(open(os.path.join(d, f))), os.path.relpath(os.path.join(d, f), a.other_records_under)); files += 1
            except Exception: pass
import numpy as np
K = np.array(sorted(where)); C = json.load(open(a.check)); rows = []; tally = {}
for x in C['notFound']:
    s = x['number']; dec = len(s.split('.')[1]) if '.' in s else 0; v = float(s.replace(',', '')); tol = 0.5 * 10 ** (-dec) + 1e-9 if dec else 1e-9
    near = sorted(nums(x['line'] - a.near, x['line'] + a.near) - {v}); how, by = 'none', None
    for k in (14, 12, 5):
        for y in near:
            if not dec and abs(y * k - v) < 1e-6 and y > 1: how, by = 'product', f'{y:g} * {k}'; break
        if by: break
    if not by and not dec:
        pool = near + [10000000.0, 90224.0]
        for y, z in itertools.permutations(pool, 2):
            if y >= z and (abs(y + z - v) < 1e-6 or abs(y - z - v) < 1e-6) and z > 0: how, by = 'sum', f'{y:g} {"+" if abs(y + z - v) < 1e-6 else "-"} {z:g}'; break
    if not by and dec:
        for y, z in itertools.permutations(near, 2):
            if z > 0 and (abs(100 * y / z - v) <= tol or abs(y / z - v) <= tol): how, by = 'share', f'{y:g} / {z:g}'; break
    if not by:
        i = np.searchsorted(K, v); hit = [K[j] for j in (i - 1, i) if 0 <= j < len(K) and abs(K[j] - v) <= (tol if dec else 0.5)]
        if hit: how, by = 'other', sorted(where[hit[0]])[:3]
    tally[how] = tally.get(how, 0) + 1; rows.append(dict(line=x['line'], number=s, how=how, by=by, text=x['text']))
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__), check=a.check, paper=a.paper, near=a.near, otherRecordsRead=files, tally=tally, rows=rows), open(a.out, 'w'), indent=1)
print('numbers', len(rows), 'tally', tally, 'other records read', files)
for r in rows:
    if r['how'] == 'none': print(r['line'], r['number'], '|', r['text'][:66])

"""rows79.py: B5244 (4), bar (a): the rows of tests/faces.head.vince.test.ts under the reads of gate79.sh (and, beside, the read jr2.VT90R of 11:02 AM on
7a0b7d32's tree with the new pins), row by row. Usage: rows79.py <label=vitest json> ...   Files alone."""
import sys, json, re
runs = []
for a in sys.argv[1:]:
    lab, p = a.split('=', 1); j = json.load(open(p)); rows = {}
    for f in j['testResults']:
        for t in f['assertionResults']:
            rows[t['fullName']] = (t['status'], (t.get('failureMessages') or [''])[0])
    runs.append((lab, rows))
for lab, rows in runs:
    st = [s for s, _ in rows.values()]
    print(f"{lab}: rows {len(st)}, green {st.count('passed')}, red {st.count('failed')}, skipped {len(st) - st.count('passed') - st.count('failed')}")
names = []
for _, rows in runs:
    for n in rows:
        if n not in names: names.append(n)
print()
for n in names:
    sts = [rows.get(n, ('absent', ''))[0] for _, rows in runs]
    if all(s == 'passed' for s in sts): continue
    print('ROW:', n[:230])
    for (lab, rows), s in zip(runs, sts):
        m = rows.get(n, ('', ''))[1]; m = re.sub(r'\x1b\[[0-9;]*m', '', m).split('\n')[0][:420]
        print(f"   {lab}: {s}" + (f" | {m}" if m else ''))
print()
for lab, rows in runs:
    for n, (s, m) in rows.items():
        if 'as the pair before moved it' in n and 'film' in n:
            print(f"(a) {lab}: {s} | {n[:200]}")

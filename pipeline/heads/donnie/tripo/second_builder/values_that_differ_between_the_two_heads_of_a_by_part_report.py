#!/usr/bin/env python3
"""values_that_differ_between_the_two_heads_of_a_by_part_report.py REPORT.json [REPORT.json ..] [--out r.json]: a read of reports
that a by-part reader wrote for TWO heads (head_against_brandons_file_by_part.py, brandons_file_against_a_head_by_part.py: a list
"heads" of two). It walks both heads' values and prints every path whose value differs, with both values, and counts them by the
PART the path names (the name after "parts"), or, where the path names no part, by its first two names. Paths that name the file (name, path, file, sha256, bytes) are left out
and said. It changes no reader, reads no head file and writes none. It says nothing of how a head looks. json alone.
"""
import json, sys
args = [x for x in sys.argv[1:]]; out = None
if '--out' in args: i = args.index('--out'); out = args[i + 1]; del args[i:i + 2]
LEFT = ('name', 'path', 'file', 'sha256', 'bytes')
def walk(a, b, p, rows):
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)):
            if not p and k in LEFT: continue
            walk(a.get(k), b.get(k), p + [str(k)], rows)
    elif isinstance(a, list) and isinstance(b, list) and len(a) == len(b) and any(isinstance(x, (dict, list)) for x in a):
        for i, (x, y) in enumerate(zip(a, b)): walk(x, y, p + [str(i)], rows)
    elif a != b: rows.append(('/'.join(p), a, b))
res = {}
for f in args:
    d = json.load(open(f)); h = d['heads']; assert len(h) == 2, 'the report does not hold two heads'; rows = []; walk(h[0], h[1], [], rows); by = {}
    for p, x, y in rows: q = p.split('/'); k = ('part ' + q[q.index('parts') + 1]) if 'parts' in q[:-1] else 'no part: ' + '/'.join(q[:2]); by[k] = by.get(k, 0) + 1
    print(f.split('/')[-1], ': heads', [x.get('name') for x in h], '; values that differ', len(rows), '; by part', json.dumps(by))
    for p, x, y in rows: print('  ', p, ':', json.dumps(x)[:60], '->', json.dumps(y)[:60])
    res[f.split('/')[-1]] = dict(heads=[x.get('name') for x in h], valuesThatDiffer=len(rows), byPart=by, rows=[dict(path=p, first=x, second=y) for p, x, y in rows])
if out: json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/values_that_differ_between_the_two_heads_of_a_by_part_report.py', leftOut=list(LEFT), reports=res), open(out, 'w'), indent=1)

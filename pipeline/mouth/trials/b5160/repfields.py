"""repfields.py <report a.json> <report b.json>: every field that differs between two fits' reports, by its path, a's value then b's."""
import json, sys
a, b = [json.load(open(f)) for f in sys.argv[1:3]]
def walk(x, y, p=''):
    if isinstance(x, dict) and isinstance(y, dict):
        for k in sorted(set(x) | set(y)):
            if k not in x or k not in y: print('IN ONE ALONE', p + '/' + k, json.dumps(x.get(k, y.get(k)))[:600]); continue
            walk(x[k], y[k], p + '/' + k)
    elif isinstance(x, list) and isinstance(y, list) and len(x) == len(y) and len(x) < 200:
        for i, (u, v) in enumerate(zip(x, y)): walk(u, v, p + f'[{i}]')
    elif x != y: print(f"{p}: {json.dumps(x)[:120]} -> {json.dumps(y)[:120]}")
walk(a, b)

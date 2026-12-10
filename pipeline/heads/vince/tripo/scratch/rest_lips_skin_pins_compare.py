#!/usr/bin/env python3
"""rest_lips_skin_pins_compare.py <standing shape_pins.points.json> <new shape_pins.points.json>
Reads P1 and P2 of rest_lips_skin_film.pins.bar.txt / .p2.txt: every line of the two records side by side; "rest" taken apart into
rows of 12 B a point, "moves" into rows of 8 B a point; the rows that differ are named. Reads only; writes nothing."""
import json, base64, os, sys
import numpy as np
T, N = sys.argv[1:3]
a = json.load(open(T)); b = json.load(open(N))
print('bytes standing', os.path.getsize(T), 'new', os.path.getsize(N))
print('keys equal', list(a.keys()) == list(b.keys()))
for k in a:
    if k in ('film', 'rough'): continue
    print(k, 'equal' if a[k] == b[k] else 'DIFFERS')
for t in ('film', 'rough'):
    for k in a[t]:
        if k in ('rest', 'moves'):
            w = 12 if k == 'rest' else 8
            x = np.frombuffer(base64.b64decode(a[t][k]), np.uint8).reshape(-1, w); y = np.frombuffer(base64.b64decode(b[t][k]), np.uint8).reshape(-1, w)
            d = np.nonzero((x != y).any(1))[0]; print(t, k, 'rows', len(x), len(y), 'differ', len(d), d.tolist()[:10])
            if k == 'rest' and len(d):
                xa = x.view('<f4'); ya = y.view('<f4')
                for i in d: print('   ', i, xa[i].tolist(), ya[i].tolist(), 'mm', float(np.linalg.norm((ya[i] - xa[i]).astype(float)) * 1000))
        else: print(t, k, a[t][k], b[t][k], 'equal' if a[t][k] == b[t][k] else 'DIFFERS')

#!/usr/bin/env python3
"""sheet_b4871_rows.py OUT.json: the rows of the one sheet of B4871 (2) for sheet_rows_by_an_even_lot_enlarged.py: the standing
rough (fitted 6d6ee6fb) against the carried kind f1p (fitted 9e450e77), the carried hold and the closed smile, from the seat at
setCamera 70, gl, each 1 to 1 (the cut 657,330 to 957,570) and with every px 3 by 3 (the cut 757,440 to 857,520, the mouth), a copy
of F3 at the left of every row (not in the lot), and ONE null row: which of the four rows it repeats and which of the two files
stands in both its cells are drawn here by os.urandom. OUT.json goes outside the repo (it tells the lot's kinds)."""
import json, os, sys
W = '/dev/shm/rr3/w/'; L = {'still': '/tmp/ap/F3.png', 'box': [1650, 400, 1950, 640], 'says': 'a copy of F3 (the approved picture, copied to /tmp), not in the lot'}
F = {'standing': 'w7F', 'f1p': 'f1pF'}; rows = []
for face, name in (('hold', 'the carried hold'), ('smile', 'the closed smile')):
    for times, box in ((1, [657, 330, 957, 570]), (3, [757, 440, 857, 520])):
        rows.append(dict(says='rough, %s, setCamera 70, the camera at the seat, %s' % (name, '1 to 1' if times == 1 else 'every px 3 by 3'), box=box, times=times, face=face, left=L,
                         cells={k: '%s%s.rough.%s.70.png' % (W, v, face) for k, v in F.items()}))
r = rows[os.urandom(1)[0] % 4]; k = sorted(F)[os.urandom(1)[0] % 2]
rows.append(dict(says=r['says'], box=r['box'], times=r['times'], face=r['face'], left=L, null=True, cells={k: r['cells'][k], k + 'Again': r['cells'][k]}))
json.dump(rows, open(sys.argv[1], 'w'), indent=1); print('rows', len(rows), 'written; the null row is not printed')

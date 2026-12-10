#!/bin/bash
# SCRATCH make111.sh <trial stills' dir> <out dir> <key file> (B5736): sheet s111, Donnie, film, the base (1b847a62) beside mn1 by lot, four rows:
# the laugh's peak close; one spoken frame close; one same-picture row (the base's laugh close in both cells); one sides-changed row (the laugh close
# row again, its cells turned about). The copy of the approved laughing mouth stands at the left of the three laugh rows alone, outside the lot.
# The rows' order by lot (os.urandom), the lot of the cells anew for every row. The key goes to <key file> (never pushed, to the lead alone).
set -e; T=$1; O=$2; K=$3; B=/tmp/s104/sheet/st
/usr/local/bin/python3 -B - "$T" "$O" "$B" <<'PY'
import json, os, sys
T, O, B = sys.argv[1:4]; close = [642, 443, 962, 661]
left = dict(still='/tmp/don/f3copy.png', box=[1640, 440, 1960, 658], says='the copy of the approved laughing mouth (R4 F3), cut 1640,440 to 1960,658, at its own px')
la = dict(says="film, the laugh's peak, close at 26.3 degrees from the seat", box=close, times=1, left=left, stills=[T + '/mn1_film_laugh_seat26.3.png', B + '/base_film_laugh_seat26.3.png'])
sp = dict(says='film, one spoken frame (A6.79 frame 171), close at 26.3 degrees from the seat', box=close, times=1, stills=[T + '/mn1_film_spoken_seat26.3.png', B + '/base_film_spoken_seat26.3.png'])
sa = dict(says="film, the laugh's peak, close: one picture in both cells", box=close, times=1, left=left, stills=[B + '/base_film_laugh_seat26.3.png'] * 2)
ch = dict(la, says="film, the laugh's peak, close: a row of this sheet again, its two cells turned about", isChanged=True)
rows = [la, sp, sa, ch]; rnd = os.urandom(16)
for i in range(3, 0, -1):
    j = int.from_bytes(rnd[i * 4:i * 4 + 4], 'big') % (i + 1); rows[i], rows[j] = rows[j], rows[i]
for r in rows:
    if r.pop('isChanged', None): r['sidesChangedOf'] = rows.index(la)
json.dump(rows, open(O + '/rows111.json', 'w'), indent=1)
PY
/usr/local/bin/python3 -B /tmp/s111/lot_sheet_mn1.py --rows $O/rows111.json --heads 2 --key $K --out $O/s111.png --says "s111 by B5736: Donnie, film, one page with two head files laid under it: the laugh's peak close and one spoken frame close; four rows of two cells, A the left cell of the two and B the right; in three rows a third picture stands at the far left, outside the two" | /usr/local/bin/python3 -c "import json,sys; d=json.loads(sys.stdin.read()); print(d['out'], d['px'], d['rows'])"
sha256sum $O/s111.png | cut -c1-64; sha256sum $K | cut -c1-64

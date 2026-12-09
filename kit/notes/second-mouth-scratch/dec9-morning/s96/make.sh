#!/bin/bash
# SCRATCH make.sh: sheet s96 (B5300 (4)(c)) from the 18 stills: eight pairs (the first still of each pair's row is the scratch tree's), one row with one head drawn twice apart,
# that row's place among the nine by lot (os.urandom); A is the left cell, B the right; the tree at A in exactly four of the eight, which rows by lot. Key to /tmp/keys (never pushed).
set -e; D=/tmp/s96
/usr/local/bin/python3 -B - <<'PY'
import json, os
D='/tmp/s96/st/'; close=[642,443,962,661]; seat=[660,341,980,559]; rows=[]
for tier in ('film','rough'):
    for look, word, v, box, vw in (('laugh',"the laugh's peak",'26.3',close,'close at 26.3 degrees from the seat'), ('laugh',"the laugh's peak",'70',seat,'from the seat at 70 degrees'), ('hold',"the laugh's hold (laughHold_k60)",'26.3',close,'close at 26.3 degrees from the seat'), ('spoken','one spoken frame (A6.79 frame 171)','26.3',close,'close at 26.3 degrees from the seat')):
        rows.append(dict(says='%s, %s, %s' % (tier, word, vw), box=box, times=1, stills=[D+'tree_%s_%s_seat%s.png' % (tier, look, v), D+'tip_%s_%s_seat%s.png' % (tier, look, v)]))
tw=dict(oneHeadTwice=True, says="film, the laugh's hold from the seat at 70 degrees: the row twice, one film head drawn twice apart", box=seat, times=1, stills=[D+'twa_film_hold_seat70.png', D+'twb_film_hold_seat70.png'])
rows.insert(int.from_bytes(os.urandom(4),'big') % 9, tw)
json.dump(rows, open('/tmp/s96/rows96.json','w'), indent=1)
PY
/usr/local/bin/python3 -B /tmp/s94/lot_sheet_bal.py --rows $D/rows96.json --heads 2 --first-at-left-in 4 --columns-are-page-commits --key /tmp/keys/s96.KEY.json --out $D/s96.png --says "s96 by B5300 (4)(c): Donnie, film and rough, two trees each drawn in its own checkout with its own head file, at the frames of sheet s92: the laugh's peak close and from the seat, the laugh's hold, one spoken frame; nine rows of two cells, A the left cell and B the right" | /usr/local/bin/python3 -c "import json,sys; d=json.loads(sys.stdin.read()); print(d['out'], d['px'], d['rows'])"
sha256sum $D/s96.png | cut -c1-64; sha256sum /tmp/keys/s96.KEY.json | cut -c1-64

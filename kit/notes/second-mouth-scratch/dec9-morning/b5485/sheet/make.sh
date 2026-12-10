#!/bin/bash
# SCRATCH make.sh: sheet s104 (B5485 (4)) from the 12 stills: five pairs (the first still of each pair's row is the trial's), one row with one head drawn twice apart,
# that row's place among the six by lot (os.urandom); A is the left cell, B the right; the trial at A in 2 or 3 of the five (which number by lot, which rows by lot). Key to /tmp/keys (never pushed).
set -e; D=/tmp/s104/sheet
/usr/local/bin/python3 -B - <<'PY'
import json, os
D='/tmp/s104/sheet/st/'; close=[642,443,962,661]; seat=[660,341,980,559]; rows=[]
for look, word, v, box, vw in (('laugh',"the laugh's peak",'26.3',close,'close at 26.3 degrees from the seat'), ('laugh',"the laugh's peak",'70',seat,'from the seat at 70 degrees'), ('hold',"the laugh's hold (laughHold_k60)",'26.3',close,'close at 26.3 degrees from the seat'), ('hold',"the laugh's hold (laughHold_k60)",'70',seat,'from the seat at 70 degrees'), ('spoken','one spoken frame (A6.79 frame 171)','26.3',close,'close at 26.3 degrees from the seat')):
    rows.append(dict(says='film, %s, %s' % (word, vw), box=box, times=1, stills=[D+'cf1_film_%s_seat%s.png' % (look, v), D+'base_film_%s_seat%s.png' % (look, v)]))
tw=dict(oneHeadTwice=True, says="film, the laugh's hold from the seat at 70 degrees: the row twice, one film head drawn twice apart", box=seat, times=1, stills=[D+'twa_film_hold_seat70x.png', D+'twb_film_hold_seat70x.png'])
rows.insert(int.from_bytes(os.urandom(4),'big') % 6, tw)
json.dump(rows, open('/tmp/s104/sheet/rows104.json','w'), indent=1)
open('/tmp/s104/sheet/nleft','w').write(str(2 + int.from_bytes(os.urandom(4),'big') % 2))
PY
/usr/local/bin/python3 -B /tmp/s94/lot_sheet_bal.py --rows $D/rows104.json --heads 2 --first-at-left-in $(cat $D/nleft) --key /tmp/keys/s104.KEY.json --out $D/s104.png --says "s104 by B5485 (4): Donnie, film, one page with two head files laid under it, at the frames of sheet s96: the laugh's peak close and from the seat, the laugh's hold close and from the seat, one spoken frame; six rows of two cells, A the left cell and B the right" | /usr/local/bin/python3 -c "import json,sys; d=json.loads(sys.stdin.read()); print(d['out'], d['px'], d['rows'])"
rm -f $D/nleft
sha256sum $D/s104.png | cut -c1-64; sha256sum /tmp/keys/s104.KEY.json | cut -c1-64

#!/bin/bash
# SCRATCH make.sh: sheet s115 (B5995 (4c), B5999 (4), (6)): Donnie, rough rows alone; the trial wr2's rough (89529eaa) beside the base's rough (695d329a), on
# bcbbbe7c's page. Five pairs (the first still of a pair's row is the trial's): the laugh's peak close and from the seat, the laugh's hold close and from the
# seat, one spoken frame close. One row the same head twice (the hold close, the base's file drawn two times). One row that shows the spoken frame close again
# with its sides changed (that row is chosen, not by lot: B5999 (4) wants the spoken frame close before the readers). The seven rows' order by lot (os.urandom).
# The trial at A in 3 or 4 of the 6 rows that hold two files (which number by lot, which rows by lot), drawn again until the row shown again stands with its
# sides changed. A copy of F3's laughing mouth from /tmp at the far left, not in the lot, cut away from the file that is pushed. Key and rows to /tmp/keys
# (never pushed, never mailed to the clerk).
set -e; D=/tmp/s115/sheet
/usr/local/bin/python3 -B - <<'PY'
import json, os
def r(n): return int.from_bytes(os.urandom(4), 'big') % n
close=[642,443,962,661]; seat=[660,341,980,559]; rows=[]; S='/tmp/l18/str/'
L=dict(still='/tmp/don/f3copy.png', box=[1640,440,1960,658], says='copy of F3, laugh, at its own px, the same cut in every row')
for look, word, v, box, vw in (('laugh',"the laugh's peak",'26.3',close,'close at 26.3 degrees from the seat'), ('laugh',"the laugh's peak",'70',seat,'from the seat at 70 degrees'), ('hold',"the laugh's hold (laughHold_k60)",'26.3',close,'close at 26.3 degrees from the seat'), ('hold',"the laugh's hold (laughHold_k60)",'70',seat,'from the seat at 70 degrees'), ('spoken','one spoken frame (A6.79 frame 171)','26.3',close,'close at 26.3 degrees from the seat')):
    rows.append(dict(name='rough %s %s' % (look, v), says='rough, %s, %s' % (word, vw), box=box, times=1, left=L, stills=[S+'wr2_rough_%s_seat%s.png' % (look, v), S+'base_rough_%s_seat%s.png' % (look, v)]))
again = dict(rows[4]); again['shownAgainWithSidesChanged'] = again['name']
twice = dict(name='twice rough hold 26.3', oneHeadTwice=True, says="rough, the laugh's hold (laughHold_k60), close at 26.3 degrees from the seat", box=close, times=1, left=L, stills=[S+'twb_rough_hold_seat26.3.png', S+'base_rough_hold_seat26.3.png'])
rows += [again, twice]
for i in range(len(rows) - 1, 0, -1):
    j = r(i + 1); rows[i], rows[j] = rows[j], rows[i]
json.dump(rows, open('/tmp/keys/s115.rows.json', 'w'), indent=1); open('/tmp/keys/s115.n.txt','w').write(str(3 + r(2)))
PY
n=0; N=$(cat /tmp/keys/s115.n.txt)
while true; do n=$((n+1))
  /usr/local/bin/python3 -B /tmp/s94/lot_sheet_bal.py --rows /tmp/keys/s115.rows.json --heads 2 --first-at-left-in $N --key /tmp/keys/s115.KEY.json --out $D/s115.withcopy.png --says "s115 by B5995 (4c): Donnie, one page with two rough head files laid under it: the laugh's peak and the laugh's hold close and from the seat, one spoken frame close; seven rows of two cells, A the left cell and B the right; a copy of F3's laughing mouth at the far left, not in the lot" > $D/make.out
  /usr/local/bin/python3 -B - <<'PY' && break
import json, sys
rows = json.load(open('/tmp/keys/s115.rows.json')); k = json.load(open('/tmp/keys/s115.KEY.json'))['lotAsPlacesInRowsJsonRowByRow']
a = [i for i, r in enumerate(rows) if r.get('shownAgainWithSidesChanged')][0]; o = [i for i, r in enumerate(rows) if r['name'] == rows[a]['name'] and i != a][0]
sys.exit(0 if k[a] != k[o] else 1)
PY
done
# the same drawing with the copy's column cut away: the one file that is pushed
/usr/local/bin/python3 -B -c "
from PIL import Image
im=Image.open('$D/s115.withcopy.png'); assert im.size[0]==972; im.crop((326,0,972,im.size[1])).save('$D/s115.png'); print(im.size, Image.open('$D/s115.png').size)"
echo "draws of the lot $n"; /usr/local/bin/python3 -c "import json; d=json.load(open('$D/make.out')); print(d['out'], d['px'], d['rows'])"
sha256sum $D/s115.png $D/s115.withcopy.png | cut -c1-64; sha256sum /tmp/keys/s115.KEY.json | cut -c1-64; ls -l $D/s115.png $D/s115.withcopy.png | awk '{print $5}'

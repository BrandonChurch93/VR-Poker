#!/bin/bash
# reread_eye_page.sh TIER : the eyes' page readings of this folder's TIER head file, read again from the stills of reread_eye_stills.sh
# (E, the stills; M, the marked copies and their reports; O, where the readings are written: copies of this folder's jsons, to be read
# against the jsons as they stand and then laid over them). It draws nothing and judges nothing.
T=$1; D=$(cd "$(dirname "$0")" && pwd); cd $D; E=${EDIR:-/tmp/rr/e}; M=${MDIR:-/tmp/rr/m}; O=${ODIR:-/tmp/rr/o2}; mkdir -p $O
for f in pupil_on_the_page lid_edge_on_the_page lid_edge_on_the_page_26_3 ring_parted_on_the_page_26_3; do [ -f $O/$f.json ] || cp $f.json $O/$f.json; done
say() { echo "$T $1 exit $2 $(date -u +%T)" >> $O/done.txt; }
python3 pupil_row.py --tier $T --mark-report $M/mk.$T.json --look $E/n17.$T.png,$E/mk17.$T.png --cards $E/cards17.$T/mk.$T.rest.png --reader /tmp/read_eye_ring.py --keep-other-tiers --out $O/pupil_on_the_page.json > $O/pupil.$T.log 2>&1; say pupil_row $?
python3 lid_edge.py $E/n17.$T.png $E/wb17.$T.png --mark-report $M/wb.$T.json --report $O/lid_edge.$T.json > $O/lid_edge.$T.log 2>&1; say lid_edge $?
python3 -c "
import json; p='$O/lid_edge_on_the_page.json'; d=json.load(open(p)); d['tiers']['$T']=json.load(open('$O/lid_edge.$T.json')); json.dump(d,open(p,'w'),indent=1)"; say lid_edge_laid $?
python3 lid_page_rows.py --tier $T --mark-report $M/wb.$T.json --held $E/n26.$T.png,$E/wb26.$T.png --cards $E/cards26.$T/named.$T.rest.png,$E/cards26.$T/wb.$T.rest.png --blink $E/blink26.$T/named.$T.blink.png,$E/blink26.$T/wb.$T.blink.png --out $O/lid_edge_on_the_page_26_3.json > $O/lid26.$T.log 2>&1; say lid_page_rows $?
python3 ring_parted.py --tier $T --named $E/n26.$T.png --marked $E/wb26.$T.png --mark-report $M/wb.$T.json --out $O/ring_parted_on_the_page_26_3.json > $O/ring_parted.$T.log 2>&1; say ring_parted $?
rm -rf __pycache__; echo "eye page $T done $(date -u +%T)" >> $O/done.txt

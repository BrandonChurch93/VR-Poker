#!/bin/bash
# the mouth on the page, read again: lips_on_the_page.py, lower_lip_colour.py, mustache_on_the_page.py, lower_lip_top_band.py on the rest and the laugh stills of each tier's own head file; trace_box.py for doubled_rows_cover.py's page reading
# page.sh [TIER ..] ; --mustache-mm is each tier's mustache's rest width of mustache_seen_at_the_laugh.json (paint_front.py): film 111.75, rough 111.25
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; cd $D; P=${PDIR:-/tmp/rr/p}; S=${SDIR:-/tmp/rr/s}
run() { t=$1; n=$1.$2; g=donnie-head.$t.glb; mm=111.25; [ $t = film ] && mm=111.75
  python3 lips_on_the_page.py --still $S/$n.png --glb $g --mustache-mm $mm --out $P/lips3.$n.json > $P/lips3.$n.log 2>&1; echo "lips $n exit $? $(date -u +%T)" >> $P/done.txt
  python3 lower_lip_colour.py --picture $S/$n.png --lips $P/lips3.$n.json --out $P/llc.$n.json > $P/llc.$n.log 2>&1; echo "llc $n exit $? $(date -u +%T)" >> $P/done.txt
  python3 mustache_on_the_page.py --still $S/$n.png --glb $g --lips $P/lips3.$n.json --keep $P/mu.$n.npz --out $P/mu.$n.json > $P/mu.$n.log 2>&1; echo "mu $n exit $? $(date -u +%T)" >> $P/done.txt
  python3 lower_lip_top_band.py --still $S/$n.png --glb $g --lips $P/lips3.$n.json --out $P/band.$n.json > $P/band.$n.log 2>&1; echo "band $n exit $? $(date -u +%T)" >> $P/done.txt
  if [ $2 = laugh ] && [ ! -s $P/pairs.$t.trace.json ]; then b=750,610,830,665; [ $t = rough ] && b=670,490,770,565
    python3 trace_box.py --still $S/$n.png --glb $g --box $b --out $P/pairs.$t.trace.json > $P/pairs.$t.trace.log 2>&1; echo "pairs trace $t exit $? $(date -u +%T)" >> $P/done.txt; fi; }
for t in ${@:-rough film}; do run $t rest & run $t laugh & done; wait; rm -rf $D/__pycache__; echo "page done again $(date -u +%T)" >> $P/done.txt

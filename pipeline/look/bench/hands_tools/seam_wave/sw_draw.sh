#!/bin/bash
# sw_draw.sh: on the scratch build that is checked out, one process at a time: the page's corners (dump.mjs) of each tier, then the two
# stills from the seat at rest, frame 400 (parts3.mjs with nothing fed: as it stands, and the same again as its own null).
S=/tmp/wp/seam; T=/tmp/wp/thr2; cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -f $S/sw_draw.done; mkdir -p $S/dp_build
echo "head $(git rev-parse HEAD) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $S/sw_draw.log
for t in rough film; do
  node /tmp/wp/hemr/dump.mjs $t $S/dp_build/dump_$t.json >> $S/sw_draw.log 2>&1; echo "dump $t exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $S/sw_draw.log
done
for t in rough film; do
  rm -rf $S/os_$t; node $T/parts3.mjs $t 400 $S/os_$t >> $S/sw_draw.log 2>&1; echo "still $t exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $S/sw_draw.log
  { echo "the same draw twice: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py $S/os_$t/as_it_stands.png $S/os_$t/after_all_back.png 2>&1 | tail -n 1 | cut -c1-200)"
    echo "the build against the standing tree's kept still: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py $S/os_$t/as_it_stands.png $T/of_$t/as_it_stands.png 2>&1 | tail -n 1 | cut -c1-200)"
    echo "the build against the page read's still (the rings slid on the page, 18:55 MT Dec 10): $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py $S/os_$t/as_it_stands.png $T/of_$t/flat.png 2>&1 | tail -n 1 | cut -c1-200)"; } > $S/t_px_$t.txt
  grep -q "the same draw twice: .*differ at all 0;" $S/t_px_$t.txt && rm -f $S/os_$t/after_all_back.png
done
rm -rf /tmp/wp/rib/__pycache__; touch $S/sw_draw.done

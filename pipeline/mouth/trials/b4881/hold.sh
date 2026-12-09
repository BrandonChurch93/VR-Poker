#!/bin/bash
# hold.sh: B4881 (2), the ONE trial more: the jaw's reading held in the recipe (jawHeld, film alone) at the numbers 1b57c7d04's fit read from 7396dda57's
# film; run as the one fit over Sal's head's new pair 12462df04 (/tmp/salB/in4). Then the same pair fitted without the hold (the fit branch's own tool and
# recipe at c48b27190), the hold without the turn (for r2), and laugh_strip on each. One fit at a time.
T=/tmp/salB/hold/tools; O=/tmp/salB/hold; H=12462df04b42f1ed643d1d90c858ee2ed434d1f0; I=/tmp/salB/in4; rm -f $O/hold.done
fit() { python3 $1/fit_mouth_first.py --man sal --tier $2 --in $I/sal-head.$2.glb --out $3/sal-head.$2.glb --fit $4 --report $3/sal.$2.json --from $H > $3/fit.$2.log 2>&1; echo "$5 $2 rc $? $(date +%T) $(sha256sum $3/sal-head.$2.glb | cut -c1-64) $(stat -c %s $3/sal-head.$2.glb) B"; }
fit $T film $O/pair $O/sal.hold.json hold
fit $T rough $O/pair $O/sal.hold.json hold
fit /tmp/wtsr1/pipeline/mouth film $O/nohold /tmp/wtsr1/pipeline/mouth/fit/sal.json nohold
fit /tmp/wtsr1/pipeline/mouth rough $O/nohold /tmp/wtsr1/pipeline/mouth/fit/sal.json nohold
fit $T film $O/noturn $O/sal.hold.noturn.json hold-noturn
cd /tmp/wtsr1; for d in pair nohold; do python3 pipeline/mouth/laugh_strip.py $O/$d $O/laughstrip.$d.json > $O/laughstrip.$d.txt 2>&1; echo "laugh_strip $d rc $? $(date +%T)"; done
echo done > $O/hold.done

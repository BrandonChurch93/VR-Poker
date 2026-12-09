#!/bin/bash
# draw.sh: B4829 (2), the trial's stills: Sal's rough, the laugh's peak (F1.03 f124, night.first) at 13.3 (seat6), 26.3 (seat) and from the seat (seat1),
# lit and flat part colours, of the base (7076a4db7's pair, /tmp/salB/hold/pair, teethLift 2.5) and of the trial (/tmp/salB/lift/pair, 3.5). One draw at a time.
O=/tmp/salB/lift; rm -f $O/draw.done
for l in lift_base lift_fit; do echo '{}' > /tmp/mi/loop.$l.rough.json; done
g() { echo "guard load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') disk $(df -m / | tail -1 | awk '{print $4}') $(date +%T)"; }
g; /tmp/mi/slot.sh bash /tmp/mi/partsdraw.sh take rough lift_base /tmp/salB/hold/pair seat6,seat,seat1 mend
g; /tmp/mi/slot.sh bash /tmp/mi/partsdraw.sh take rough lift_fit $O/pair seat6,seat,seat1 mend
g; echo done > $O/draw.done

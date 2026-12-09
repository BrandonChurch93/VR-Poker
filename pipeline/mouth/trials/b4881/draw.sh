#!/bin/bash
# draw.sh: B4881 (5), the stills of the one sheet: Sal's one fit with the hold (7076a4db7's pair, /tmp/salB/hold/pair) and the same pair fitted without
# the hold (/tmp/salB/hold/nohold): the laugh's peak (F1.03 f124, night.first) at 13.3 degrees upright (seat6), from the seat (seat1) and, for the null row,
# at 26.3 degrees upright (seat), film; rough at 13.3 and from the seat ONCE (the two rough files are the same bytes, d08309c413c3). One draw at a time.
O=/tmp/salB/hold; rm -f $O/draw.done
for l in hold_fit hold_ctl; do echo '{}' > /tmp/mi/loop.$l.film.json; echo '{}' > /tmp/mi/loop.$l.rough.json; done
g() { echo "guard load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') disk $(df -m / | tail -1 | awk '{print $4}') $(date +%T)"; }
g; /tmp/mi/slot.sh bash /tmp/mi/partsdraw.sh take film hold_fit $O/pair seat6,seat1,seat mend
g; /tmp/mi/slot.sh bash /tmp/mi/partsdraw.sh take film hold_ctl $O/nohold seat6,seat1,seat mend
g; /tmp/mi/slot.sh bash /tmp/mi/partsdraw.sh take rough hold_fit $O/pair seat6,seat1 mend
echo done > $O/draw.done

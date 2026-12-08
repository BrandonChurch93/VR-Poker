#!/bin/bash
# idchain.sh: B3951, the id print of m260's prints 2, 4, 5 on f7bf99f0d's pair at p9: the take's close and seat cells with the head painted by maskloop.py
# (skin grey, upper row red, lower row green, gums yellow, tongue magenta, hollow white, the lip loop orange, the skin seen from behind cyan).
export RU2SET=p9
for t in rough film; do out=$(/tmp/mi/slot.sh /tmp/mi/ru2draw.sh take $t id /tmp/salID 2>&1); echo "$out"; case "$out" in *FAILED*|*STOPPED*) echo "CHAIN STOPPED at $t"; break;; esac; done
echo d > /tmp/mi/idchain.done

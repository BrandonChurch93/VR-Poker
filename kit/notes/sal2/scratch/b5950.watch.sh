#!/bin/bash
# waits for the end of the own rows, a stop, or a red file that was not red on 45814ad0
EXP="keys-part|body-wholestep|idle-sipcut|lip-rim|rough-lid-dots-and-crease|b2701-iris-lower-arc.browser|lid-rim.browser|lower-lip-step.browser|world.sal.bodymask"
until grep -q "STOP\|OWN DONE" /tmp/k/b5950/lay.state || grep -v " exit 0 " /tmp/k/b5950/l.own.txt | grep -qvE "$EXP"; do sleep 20; done
TZ=America/Boise date '+%-I:%M:%S %p'; df -m / | tail -1 | awk '{print $4}'; wc -l < /tmp/k/b5950/l.own.txt; grep -v " exit 0 " /tmp/k/b5950/l.own.txt | cut -c1-220; tail -3 /tmp/k/b5950/lay.state

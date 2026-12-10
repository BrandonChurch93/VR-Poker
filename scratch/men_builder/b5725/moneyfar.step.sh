#!/bin/bash
# one step of the read: Vince, rough, yaw 0 of tests/men.moneyfar on the tree that is checked out; 0 = 369 (as the header), 1 = other than 369, 125 = no number.
cd /home/user/workspace/VR-Poker
H=out/work/men/holds
c=$(git rev-parse --short=8 HEAD)
out=$(NO_COLOR=1 npx vitest run --project unit tests/men.moneyfar.test.ts -t "Vince, rough, yaw 0" 2>&1)
line=$(echo "$out" | grep -o "MEASURED Vince rough, the shoulders' yaw at rest 0.0, every sip.*" | head -1)
n=$(echo "$line" | grep -o "over the bar [0-9]*" | head -1 | grep -o "[0-9]*$")
echo "$c $(git log -1 --format=%s | cut -c1-90) :: over the bar ${n:-NONE} :: $(echo "$line" | grep -o "in the going-over [^;]*" | cut -c1-110) :: $(echo "$line" | grep -o "in the clip itself [0-9]* of [0-9]* steps over, the longest [0-9.]* mm") :: $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $H/b5725.moneyfar.bisect.raw.txt
[ -z "$n" ] && exit 125
[ "$n" = 369 ] && exit 0
exit 1

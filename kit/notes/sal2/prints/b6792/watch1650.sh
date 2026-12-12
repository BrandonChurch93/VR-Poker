#!/bin/bash
# B6795 (2): start none if root reads under 1,650 MB. The runner b6792.t.sh was started at 10:27:25 PM with 1,640 before the ruling came; it is not
# edited while it runs. This reads root every second and, at the first read under 1,650, lays the runner's own stop mark (STOPPED) in A and in C, so no
# further file starts; it writes the read and the time to the state. Stricter than ruled: a read under 1,650 at any second, not only before a start.
S=/tmp/k/b6013/state; said=0
while ! grep -q "B6792 checks DONE" $S; do
  x=$(df -m / | tail -1 | awk '{print $4}')
  if [ "$x" -lt 1650 ]; then touch /dev/shm/b6792/A/STOPPED /dev/shm/b6792/C/STOPPED
    [ $said = 0 ] && { echo "B6792-w ROOT $x UNDER 1,650 (B6795 (2)): the stop mark laid, no further file starts $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $S; said=1; }
  fi; sleep 1
done

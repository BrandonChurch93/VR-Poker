#!/bin/bash
# draw.sh: B4829 (1) (r3): film, the laugh (F1.03 f124) and the widest spoken shape, at 13.3 and 26.3 degrees, the ONE fit (c48b27190's film) against
# the same fit without the turn (ctl.film.glb). One draw at a time; lit still and parts still beside it.
cd /home/user/workspace/VR-Poker; rm -f /tmp/salB/onefit/draw.done
for l in of_ctl:ctlpair of_fit:fitpair; do n=${l%%:*}; d=/tmp/salB/onefit/${l##*:}
  read L _ < /proc/loadavg; M=$(free -m | awk 'NR==2{print $7}'); echo "$n load $L mem $M"
  /tmp/mi/slot.sh bash /tmp/mi/partsdraw.sh take film $n $d seat6,seat mend
  /tmp/mi/slot.sh bash /tmp/mi/partsdraw.sh speech film $n $d seat6,seat mend
done
echo done > /tmp/salB/onefit/draw.done

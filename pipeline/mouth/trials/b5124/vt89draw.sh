#!/bin/bash
# vt89draw.sh <film|rough>: B5124 (3): ONE draw: that tier, the laugh at 13.3 and 26.3 degrees from the seat. Stops under 900 MB free.
t=$1; cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt89draw.$t.done
F=$(df -m /tmp | tail -1 | awk '{print $4}'); echo "before $t draw: $F MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB"
if [ "$F" -lt 900 ]; then echo "under 900 MB: no draw"; echo stopped > /tmp/vinB/vt89draw.$t.done; exit 1; fi
bash pipeline/mouth/trials/b4213/vparts.sh vt89 /tmp/vinB/VT89/vince-head.$t.glb $t seat6,seat
echo "after: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; echo done > /tmp/vinB/vt89draw.$t.done

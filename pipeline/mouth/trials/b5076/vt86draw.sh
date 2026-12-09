#!/bin/bash
# vt86draw.sh: B5076 (d): ONE draw at a time, film first (laugh, 13.3 and 26.3 degrees from the seat), then rough (the same). Run after the disk is
# cleared to 900 MB or more; stops if it is not.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt86draw.done
F=$(df -m /tmp | tail -1 | awk '{print $4}'); echo "before film draw: $F MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB"
if [ "$F" -lt 900 ]; then echo "under 900 MB: no draw"; echo stopped > /tmp/vinB/vt86draw.done; exit 1; fi
bash pipeline/mouth/trials/b4213/vparts.sh vt86 /tmp/vinB/VT86/vince-head.film.glb film seat6,seat
echo "before rough draw: $(df -m /tmp | tail -1 | awk '{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg)"
bash pipeline/mouth/trials/b4213/vparts.sh vt86 /tmp/vinB/VT86/vince-head.rough.glb rough seat6,seat
echo "after: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; echo done > /tmp/vinB/vt86draw.done

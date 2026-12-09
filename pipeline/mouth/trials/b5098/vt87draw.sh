#!/bin/bash
# vt87draw.sh: B5098: ONE draw: film, the laugh at 13.3 and 26.3 degrees from the seat. (Rough is drawn only if its file is not the refit's: by hand, after.)
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt87draw.done
F=$(df -m /tmp | tail -1 | awk '{print $4}'); echo "before film draw: $F MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB"
if [ "$F" -lt 900 ]; then echo "under 900 MB: no draw"; echo stopped > /tmp/vinB/vt87draw.done; exit 1; fi
bash pipeline/mouth/trials/b4213/vparts.sh vt87 /tmp/vinB/VT87/vince-head.film.glb film seat6,seat
echo "after: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; echo done > /tmp/vinB/vt87draw.done

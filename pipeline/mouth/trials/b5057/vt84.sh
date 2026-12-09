#!/bin/bash
# vt84.sh: B5057 (2): VT84 (vince.VT84.json: VT82's recipe, --lowerEdgeY first number -0.1 to 0.3) fitted over pair n (5c7a3ad2, /tmp/vinB/inn), rough and
# film; then ONE draw at a time, film first (laugh, 13.3 and 26.3 from the seat), then rough (the same). One job at a time. Scratch only.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt84.done
echo "before fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB"
VTOOL=/tmp/vtool bash pipeline/mouth/trials/b4213/fitvin5.sh /tmp/vinB/VT84 /home/user/workspace/VR-Poker/pipeline/mouth/trials/vince.VT84.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b rough film
echo "before film draw: $(df -m /tmp | tail -1 | awk '{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg)"
bash pipeline/mouth/trials/b4213/vparts.sh vt84 /tmp/vinB/VT84/vince-head.film.glb film seat6,seat
echo "before rough draw: $(df -m /tmp | tail -1 | awk '{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg)"
bash pipeline/mouth/trials/b4213/vparts.sh vt84 /tmp/vinB/VT84/vince-head.rough.glb rough seat6,seat
echo "after: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; echo done > /tmp/vinB/vt84.done

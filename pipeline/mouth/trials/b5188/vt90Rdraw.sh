#!/bin/bash
# vt90Rdraw.sh: B5188 (3)(c): ONE draw, film alone, the laugh's peak at 13.3 and 26.3 degrees from the seat, of the refit's film file (VT90R; the fit
# with the closing on is the same file byte for byte). 900 MB or more free before it or it stops.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt90Rdraw.done
F=$(df -m /tmp | tail -1 | awk '{print $4}'); echo "before draw: $F MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB"
if [ "$F" -lt 900 ]; then echo "under 900 MB: no draw"; echo stopped > /tmp/vinB/vt90Rdraw.done; exit 1; fi
bash pipeline/mouth/trials/b4213/vparts.sh vt90R /tmp/vinB/VT90R/vince-head.film.glb film seat6,seat
echo "after: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; echo done > /tmp/vinB/vt90Rdraw.done

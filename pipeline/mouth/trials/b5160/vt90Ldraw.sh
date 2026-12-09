#!/bin/bash
# vt90Ldraw.sh: B5160 (3): three draws, one at a time, film alone, 13.3 and 26.3 degrees from the seat; 900 MB or more free before each or it stops:
# (1) VT90L, the laugh; (2) VT90L, the widest speech shape (the recipe's aaWidest baked into the rest place, as b4482/vbake.sh draws); (3) VT89, the same.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt90Ldraw.done; M=pipeline/mouth/trials/b5160/vince.aaWidest.json
chk(){ F=$(df -m /tmp | tail -1 | awk '{print $4}'); echo "before draw $1: $F MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB"; if [ "$F" -lt 900 ]; then echo "under 900 MB: no draw $1"; echo stopped > /tmp/vinB/vt90Ldraw.done; exit 1; fi; }
chk 1; bash pipeline/mouth/trials/b4213/vparts.sh vt90L /tmp/vinB/VT90L/vince-head.film.glb film seat6,seat
chk 2; bash pipeline/mouth/trials/b4482/vbake.sh vt90Lw /tmp/vinB/VT90L/vince-head.film.glb film seat6,seat $M aaWidest
chk 3; bash pipeline/mouth/trials/b4482/vbake.sh vt89w /tmp/vinB/VT89/vince-head.film.glb film seat6,seat $M aaWidest
echo "after: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; echo done > /tmp/vinB/vt90Ldraw.done

#!/bin/bash
# toothpaint.sh <pair k>: B5098, a PRINT (no recipe, no file changed): the refit's film head (/tmp/vinB/VT82n) at the laugh at 13.3 degrees, drawn once
# with proofP.mjs --parts --loop /tmp/vinB/teeth/pair<k>.json: that pair of lower teeth is painted cyan in the parts picture. Stills to scratch.
k=$1; O=/tmp/mouth-proof/vparts/tooth$k; rm -f /tmp/vinB/tooth$k.done; mkdir -p $O
F=$(df -m /tmp | tail -1 | awk '{print $4}'); echo "before draw: $F MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB"
if [ "$F" -lt 900 ]; then echo "under 900 MB: no draw"; echo stopped > /tmp/vinB/tooth$k.done; exit 1; fi
/tmp/mi/slot.sh bash -c "/tmp/mi/guard.sh && cd /tmp/wt231 && node pipeline/mouth/proofP.mjs --man Vince --tiers film --views seat6 --faces laugh --line C6.21 --preset hand.before-draw --head /tmp/vinB/VT82n/vince-head.film.glb --nocaptions --parts --loop /tmp/vinB/teeth/pair$k.json --out $O > $O/log.film.txt 2>&1"
echo "after: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; ls $O | tr '\n' ' '; echo done > /tmp/vinB/tooth$k.done

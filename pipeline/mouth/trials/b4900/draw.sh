#!/bin/bash
# draw.sh: B4900 (3), the trace's stills, no mend: Vince's laugh's peak on the two fitted rough files of d0de5025f (b4787/vre/pair), from the seat (seat1)
# and at 26.3 degrees upright (seat), lit and in flat part colours (proofP.mjs --parts). One draw at a time.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/blocks/draw.done
echo "guard load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') disk $(df -m / | tail -1 | awk '{print $4}') $(date +%T)"
bash pipeline/mouth/trials/b4213/vparts.sh vre_t /home/user/workspace/VR-Poker/pipeline/mouth/trials/b4787/vre/pair/vince-head.rough.glb rough seat1,seat
bash pipeline/mouth/trials/b4213/vparts.sh vre_x /home/user/workspace/VR-Poker/pipeline/mouth/trials/b4787/vre/pair/vince-head.rough.over_pair_x.glb rough seat1,seat
echo done > /tmp/vinB/blocks/draw.done

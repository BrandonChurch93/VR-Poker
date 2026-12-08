#!/bin/bash
# held_look_trace.sh TIER: held_px_trace.py over both eyes' boxes of the held look's still (held_look_lid_edge_draws.sh), then
# lid_edge_of_a_trace.py beside lid_edge.py's reading of the same still.
T=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; TIER=${1:-film}; R=/dev/shm/rr3/held; cd $T || exit 1
PX=$(python3 -c "print(';'.join('%d,%d'%(x,y) for (x0,y0,x1,y1) in ((556,298,612,336),(668,296,732,334)) for x in range(x0,x1+1) for y in range(y0,y1+1)))")
python3 -B held_px_trace.py --still $R/n26.$TIER.png --glb $T/donnie-head.$TIER.glb --px "$PX" --out $R/tr.$TIER.json > $R/tr.$TIER.log 2>&1; echo "trace exit $?"
python3 -B lid_edge_of_a_trace.py --trace $R/tr.$TIER.json --step 1.3 --beside $R/edge.$TIER.json --out ${2:-$R/edge_of_trace.$TIER.json}; rm -rf $T/__pycache__
